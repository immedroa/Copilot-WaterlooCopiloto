#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Compilar el contrato Rust a WebAssembly (.wasm) con Stellar CLI ==="
cd contracts/application_pass_sbt
stellar contract build
cd ../..

echo "=== 2. Crear identidad 'waterloo-relayer' y fondearla gratis en Testnet con Friendbot ==="
stellar keys generate --global waterloo-relayer --network testnet --fund || true

echo "=== 3. Desplegar el contrato compilado a Stellar Soroban Testnet ==="
CONTRACT_ID=$(stellar contract deploy \
  --wasm contracts/application_pass_sbt/target/wasm32v1-none/release/application_pass_sbt.wasm \
  --source waterloo-relayer \
  --network testnet \
  --alias application_pass_sbt)

echo "👉 CONTRACT_ID desplegado en Stellar Testnet: $CONTRACT_ID"

echo "=== 4. Inicializar el admin (waterloo-relayer) ==="
RELAYER_ADDR=$(stellar keys address waterloo-relayer)
stellar contract invoke \
  --id application_pass_sbt \
  --source waterloo-relayer \
  --network testnet \
  -- init --admin "$RELAYER_ADDR"

echo "=== 5. Acuñar el Pase dSBT #042 de CALZASUR (RUC 20609841237) ==="
stellar contract invoke \
  --id application_pass_sbt \
  --source waterloo-relayer \
  --network testnet \
  -- mint_pass \
  --token_id 42 \
  --ruc_hash 9a4b8f12c3e0d9a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5 \
  --scope_hash 7f8e9d0c1b2a3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c9b0a1f2e3d4c5b6a7f8e \
  --max_cycles 150

echo "✅ Despliegue completado. Verifica tu contrato en:"
echo "https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"

