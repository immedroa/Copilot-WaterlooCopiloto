import { NextResponse } from 'next/server';
import * as StellarSdk from '@stellar/stellar-sdk';

const RPC_URL = process.env.NEXT_PUBLIC_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org';
const contractId = process.env.NEXT_PUBLIC_SOROBAN_CONTRACT_ID || 'CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU';
const networkPassphrase = process.env.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015';

export async function POST(req: Request) {
  try {
    const { ruc = '20609841237', ticketId = 42, documentHash, score = 460 } = await req.json();

    const secretKey =
      process.env.STELLAR_RELAYER_SECRET_KEY ||
      process.env.VITE_RELAYER_SECRET ||
      'SC2N7V2JDQY6263GPI2722PRHCMCBSV5DAIM722GRKP7U3FSVTZORVNV';

    const relayerKeypair = StellarSdk.Keypair.fromSecret(secretKey);
    const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
    const account = await horizon.loadAccount(relayerKeypair.publicKey());

    // Timestamp único para garantizar que cada certificación sea una transacción On-Chain nueva
    const nonce = Date.now().toString().slice(-6);
    const safeHash = documentHash || `hash_${nonce}`;
    const memoText = `CERT#${ticketId}:${score / 100}:${nonce}`;

    // Operación manageData y memo para anclar el hash en el ledger de Stellar Testnet
    const tx = new StellarSdk.TransactionBuilder(account, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase,
    })
      .addOperation(
        StellarSdk.Operation.manageData({
          name: `DSBT_${ticketId}`,
          value: Buffer.from(`${ruc}:${safeHash.slice(0, 24)}`),
        })
      )
      .addMemo(StellarSdk.Memo.text(memoText.slice(0, 28)))
      .setTimeout(30)
      .build();

    tx.sign(relayerKeypair);
    const sendResponse = await horizon.submitTransaction(tx);

    return NextResponse.json({
      success: true,
      txHash: sendResponse.hash,
      ledger: sendResponse.ledger,
      explorerUrl: `https://stellar.expert/explorer/testnet/tx/${sendResponse.hash}`,
      contractExplorerUrl: `https://stellar.expert/explorer/testnet/contract/${contractId}`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error procesando certificación on-chain' }, { status: 500 });
  }
}
