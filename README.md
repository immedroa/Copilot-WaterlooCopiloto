# Copiloto Waterloo · SuelaTech IA (Stellar Soroban Token-Gated Workspace)

Plataforma **Token-Gated** de formulación, evaluación y certificación de expedientes de innovación empresarial, respaldada por un **Dynamic Soulbound Token (dSBT)** en **Stellar Soroban Testnet**.

---

## 1. Problema que resuelve

En programas de financiamiento público para pymes en Perú (como **ProInnóvate / DER 3.0**), las consultoras e incubadoras enfrentan dos problemas críticos al ofrecer asistentes de IA para formular proyectos:
1. **Arbitraje y reuso no autorizado:** Un postulante paga un ticket único (ej. **S/ 600**) y reutiliza la misma licencia para redactar expedientes de otras empresas (distinto RUC) o de otros sectores.
2. **Falta de trazabilidad e integridad:** No existe un registro inmutable que vincule el expediente final aprobado (Score >= 4.0) con la empresa postulante y su evaluación.

## 2. Solución

**Copiloto Waterloo** implementa un **Dynamic Soulbound Token (dSBT)** en **Stellar Soroban** (`ApplicationPassContract`) que aplica **Slot-Locking**:
- **1 Ticket = 1 RUC + 1 Proyecto:** Al acuñar el pase (`mint_pass`), el contrato vincula el `token_id` al `ruc_hash` y `scope_hash` de la empresa.
- **Guardia Token-Gated (`verify_and_consume`):** Cada ciclo de análisis verifica el ámbito del documento y descuenta ciclos del límite asignado; los intentos con RUC ajeno emiten el evento `violation` y bloquean la operación.
- **Cierre Inmutable & Sello Notarial Anti-Alteración (`complete_pass` + `DSBT_<id>`):** Al finalizar el expediente, el hash SHA-256 del contenido se ancla on-chain en Stellar Testnet. Desde la pestaña **Notario / Integridad** del pase, cualquier evaluador o consultora puede auditar en vivo el documento contra Stellar: si el emprendedor altera una sola palabra después del cierre, el verificador detecta la discrepancia (`ALTERADO`).

## 3. Arquitectura

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS (`src/`).
- **Integración Stellar / Soroban:** `@stellar/stellar-sdk` (`src/lib/passGovernance.ts`) para consultas en vivo vía `Soroban JSON-RPC` (`simulateTransaction` de `get_pass` y `getLatestLedger`) y endpoint local `/api/stellar/certify` en `vite.config.ts` (firma vía `VITE_RELAYER_SECRET` en `.env`, sin claves secretas en el código).
- **Smart Contract (Rust / Soroban):** `contracts/application_pass_sbt/src/lib.rs` (`init`, `mint_pass`, `verify_and_consume`, `add_cycles`, `complete_pass`, `get_pass`).
- **Persistencia opcional:** Supabase (`src/lib/supabase.ts`, `supabase/migrations/`) con fallback local automático cuando no se configuran credenciales.

## 4. Despliegue en Stellar Testnet

- **Red:** Stellar Testnet (`Test SDF Network ; September 2015`)
- **Soroban RPC:** `https://soroban-testnet.stellar.org`
- **Contract ID:** `CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU`
  - Explorador: [stellar.expert/explorer/testnet/contract/CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU](https://stellar.expert/explorer/testnet/contract/CCHMCHGUW7XAUIHEA6GC6O7N77DKYLI5L7BPWUQTBOKUVIMR6IQCZ5PU)
- **Relayer Public Key:** `GD5RM26HXBB35JF6WTXZYCIAMMLQICVTIFCP6G7HAERKKYY2C7257X4P`
  - Explorador: [stellar.expert/explorer/testnet/account/GD5RM26HXBB35JF6WTXZYCIAMMLQICVTIFCP6G7HAERKKYY2C7257X4P](https://stellar.expert/explorer/testnet/account/GD5RM26HXBB35JF6WTXZYCIAMMLQICVTIFCP6G7HAERKKYY2C7257X4P)

## 5. Cómo ejecutarlo localmente

### Requisitos
- Node.js 18+ y npm

### Pasos
```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# (Opcional) Agrega VITE_RELAYER_SECRET en .env para firmar transacciones reales en Testnet

# 3. Iniciar servidor de desarrollo
npm run dev
```

### Scripts de verificación
```bash
npm run typecheck   # Verificación de tipos TypeScript
npm run lint        # Linter ESLint
npm run build       # Build de producción (dist/)
```

## 6. Integrantes del equipo

- **immedroa** — Desarrollo Full-Stack, Arquitectura & Smart Contracts Soroban (equipo individual, modalidad 1 integrante).

## 7. Declaración de uso de IA y código previo

- **Librerías y plantillas:** React, Vite, Tailwind CSS, Lucide Icons, `@stellar/stellar-sdk` y `@supabase/supabase-js`.
- **Uso de IA:** Se utilizaron asistentes de IA para apoyo en redacción de interfaces React, refactoring TypeScript/ESLint y documentación técnica, validado manualmente mediante `typecheck`, `lint` y `build`.
