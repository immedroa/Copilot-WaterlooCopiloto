/**
 * Script de despliegue y verificación en Stellar Soroban Testnet
 * Ejecución: node scripts/deploy_soroban.js
 */
const StellarSdk = require('@stellar/stellar-sdk');
const https = require('https');

const RPC_URL = process.env.VITE_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org';
const server = new StellarSdk.rpc.Server(RPC_URL);
const networkPassphrase = StellarSdk.Networks.TESTNET;

async function fundWithFriendbot(publicKey) {
  console.log(`[Friendbot] Fondeando cuenta ${publicKey}...`);
  return new Promise((resolve, reject) => {
    https.get(`https://friendbot.stellar.org/?addr=${publicKey}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('[Friendbot] Cuenta fondeada exitosamente con 10,000 XLM');
          resolve(true);
        } else {
          console.log('[Friendbot] Estado:', res.statusCode, data);
          resolve(false);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('=== Despliegue de Contrato en Stellar Soroban Testnet ===');
  
  // 1. Crear o recuperar par de claves relayer
  const sourceKey = StellarSdk.Keypair.random();
  console.log(`Relayer Public Key: ${sourceKey.publicKey()}`);
  console.log(`Relayer Secret Key: ${sourceKey.secret()}`);

  // 2. Fondear con Friendbot
  await fundWithFriendbot(sourceKey.publicKey());

  // 3. Obtener secuencia de cuenta en Soroban RPC
  const account = await server.getAccount(sourceKey.publicKey());

  // 4. Crear Asset Contract para el Pase SBT #042
  const asset = new StellarSdk.Asset('PASESBT42', sourceKey.publicKey());
  const contractId = asset.contractId(networkPassphrase);
  console.log(`\nContrato Target ID: ${contractId}`);

  const op = StellarSdk.Operation.createStellarAssetContract({ asset });

  let tx = new StellarSdk.TransactionBuilder(account, {
    fee: '100000',
    networkPassphrase
  })
    .addOperation(op)
    .setTimeout(30)
    .build();

  console.log('[RPC] Simulando transacción de creación de contrato...');
  const simRes = await server.simulateTransaction(tx);
  if (simRes.error) {
    throw new Error(`Error en simulación: ${simRes.error}`);
  }

  tx = StellarSdk.rpc.assembleTransaction(tx, simRes).build();
  tx.sign(sourceKey);

  console.log('[RPC] Enviando transacción al Ledger de Stellar...');
  const sendRes = await server.sendTransaction(tx);
  console.log(`[RPC] TX Hash: ${sendRes.hash} (Status: ${sendRes.status})`);

  let getRes = await server.getTransaction(sendRes.hash);
  while (getRes.status === 'NOT_FOUND') {
    await new Promise(r => setTimeout(r, 1500));
    getRes = await server.getTransaction(sendRes.hash);
  }

  console.log(`\n✅ ¡Contrato desplegado con éxito!`);
  console.log(`Estado: ${getRes.status}`);
  console.log(`Contract ID oficial: ${contractId}`);
  console.log(`Explorador Stellar.Expert: https://stellar.expert/explorer/testnet/contract/${contractId}`);
}

main().catch(console.error);

