import type { IncomingMessage, ServerResponse } from 'node:http';
import * as StellarSdk from '@stellar/stellar-sdk';

interface CertifyBody {
  ruc?: string;
  ticketId?: number;
  documentHash?: string;
  score?: number;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  try {
    let rawBody = '';
    for await (const chunk of req) {
      rawBody += chunk;
    }
    const data = JSON.parse(rawBody || '{}') as CertifyBody;
    const { ruc = '20609841237', ticketId = 42, documentHash, score = 460 } = data;

    const relayerSecret =
      process.env.STELLAR_RELAYER_SECRET_KEY || process.env.VITE_RELAYER_SECRET;

    if (!relayerSecret) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error:
            'Relayer secret not configured. Set VITE_RELAYER_SECRET or STELLAR_RELAYER_SECRET_KEY.',
        }),
      );
      return;
    }

    const networkPassphrase =
      process.env.VITE_STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015';
    const contractId =
      process.env.VITE_SOROBAN_CONTRACT_ID ||
      'CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU';
    const rpcUrl = process.env.VITE_SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org';

    const relayerKeypair = StellarSdk.Keypair.fromSecret(relayerSecret);
    const nonce = Date.now().toString().slice(-6);
    const safeHash = (documentHash || `hash_${nonce}`).padEnd(64, '0').slice(0, 64);

    try {
      const rpcServer = new StellarSdk.rpc.Server(rpcUrl);
      const account = await rpcServer.getAccount(relayerKeypair.publicKey());
      const contract = new StellarSdk.Contract(contractId);
      const hashBytes = Buffer.from(safeHash, 'hex');

      const sorobanTx = new StellarSdk.TransactionBuilder(account, {
        fee: StellarSdk.BASE_FEE,
        networkPassphrase,
      })
        .addOperation(
          contract.call(
            'complete_pass',
            StellarSdk.nativeToScVal(ticketId, { type: 'u32' }),
            StellarSdk.nativeToScVal(hashBytes, { type: 'bytes' }),
          ),
        )
        .setTimeout(30)
        .build();

      const prepared = await rpcServer.prepareTransaction(sorobanTx);
      prepared.sign(relayerKeypair);
      const sent = await rpcServer.sendTransaction(prepared);

      if (sent.status === 'PENDING' || sent.status === 'SUCCESS') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            success: true,
            onChain: true,
            mode: 'soroban_contract',
            txHash: sent.hash,
            explorerUrl: `https://stellar.expert/explorer/testnet/tx/${sent.hash}`,
            contractExplorerUrl: `https://stellar.expert/explorer/testnet/contract/${contractId}`,
            timestamp: new Date().toISOString(),
          }),
        );
        return;
      }
    } catch {
      // Fallback on-chain via Horizon manageData
    }

    const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
    const account = await horizon.loadAccount(relayerKeypair.publicKey());
    const memoText = `CERT#${ticketId}:${score / 100}:${nonce}`;

    const tx = new StellarSdk.TransactionBuilder(account, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase,
    })
      .addOperation(
        StellarSdk.Operation.manageData({
          name: `DSBT_${ticketId}`,
          value: Buffer.from(`${ruc}:${safeHash.slice(0, 24)}`),
        }),
      )
      .addMemo(StellarSdk.Memo.text(memoText.slice(0, 28)))
      .setTimeout(30)
      .build();

    tx.sign(relayerKeypair);
    const sendResponse = await horizon.submitTransaction(tx);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        success: true,
        onChain: true,
        mode: 'horizon_manage_data',
        txHash: sendResponse.hash,
        ledger: sendResponse.ledger,
        explorerUrl: `https://stellar.expert/explorer/testnet/tx/${sendResponse.hash}`,
        contractExplorerUrl: `https://stellar.expert/explorer/testnet/contract/${contractId}`,
        timestamp: new Date().toISOString(),
      }),
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error en certificación Stellar';
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: message }));
  }
}
