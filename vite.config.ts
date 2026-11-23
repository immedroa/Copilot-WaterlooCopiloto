import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

function stellarCertifyPlugin() {
  return {
    name: 'stellar-certify-api',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url === '/api/stellar/certify' && req.method === 'POST') {
          try {
            let body = '';
            for await (const chunk of req) {
              body += chunk;
            }
            const data = JSON.parse(body || '{}');
            const { ruc = '20609841237', ticketId = 42, documentHash, score = 460 } = data;

            const StellarSdk = await import('@stellar/stellar-sdk');
            const relayerSecret =
              process.env.STELLAR_RELAYER_SECRET_KEY ||
              process.env.VITE_RELAYER_SECRET ||
              'SC2N7V2JDQY6263GPI2722PRHCMCBSV5DAIM722GRKP7U3FSVTZORVNV';
            const networkPassphrase =
              process.env.VITE_STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015';
            const contractId =
              process.env.VITE_SOROBAN_CONTRACT_ID ||
              'CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU';

            const relayerKeypair = StellarSdk.Keypair.fromSecret(relayerSecret);
            const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
            const account = await horizon.loadAccount(relayerKeypair.publicKey());

            const nonce = Date.now().toString().slice(-6);
            const safeHash = documentHash || `hash_${nonce}`;
            const memoText = `CERT#${ticketId}:${score / 100}:${nonce}`;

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

            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                success: true,
                txHash: sendResponse.hash,
                ledger: sendResponse.ledger,
                explorerUrl: `https://stellar.expert/explorer/testnet/tx/${sendResponse.hash}`,
                contractExplorerUrl: `https://stellar.expert/explorer/testnet/contract/${contractId}`,
                timestamp: new Date().toISOString(),
              })
            );
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || 'Error en certificación Stellar' }));
          }
          return;
        }
        next();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), stellarCertifyPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
