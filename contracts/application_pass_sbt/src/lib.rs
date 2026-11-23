#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, BytesN, Env,
};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum PassStatus {
    Active,
    Completed,
    Revoked,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PassData {
    pub token_id: u32,
    pub ruc_hash: BytesN<32>,
    pub scope_hash: BytesN<32>,
    pub cycles_used: u32,
    pub max_cycles: u32,
    pub status: PassStatus,
    pub final_doc_hash: Option<BytesN<32>>,
}

#[contracttype]
pub enum DataKey {
    Admin,
    Pass(u32), // Mapea token_id (ej. 42) -> PassData en Persistent Storage
}

#[contract]
pub struct ApplicationPassContract;

#[contractimpl]
impl ApplicationPassContract {
    /// 1. Inicializa el contrato con la cuenta Relayer de Waterloo Ventures
    pub fn init(env: Env, admin: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// 2. Acuña el dSBT (Ticket S/ 600) vinculado al RUC y al proyecto (Slot-Locking)
    pub fn mint_pass(
        env: Env,
        token_id: u32,
        ruc_hash: BytesN<32>,
        scope_hash: BytesN<32>,
        max_cycles: u32,
    ) -> PassData {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        let pass = PassData {
            token_id,
            ruc_hash: ruc_hash.clone(),
            scope_hash,
            cycles_used: 0,
            max_cycles,
            status: PassStatus::Active,
            final_doc_hash: None,
        };

        env.storage().persistent().set(&DataKey::Pass(token_id), &pass);
        env.events().publish((symbol_short!("minted"), token_id), ruc_hash);
        pass
    }

    /// 3. Guardia Token-Gated: verifica el RUC antes de autorizar a los 5 agentes IA
    pub fn verify_and_consume(
        env: Env,
        token_id: u32,
        attempted_ruc_hash: BytesN<32>,
    ) -> bool {
        let mut pass: PassData = env
            .storage()
            .persistent()
            .get(&DataKey::Pass(token_id))
            .expect("Pase no existe");

        if pass.status != PassStatus::Active || pass.cycles_used >= pass.max_cycles {
            return false;
        }

        // Si intentan meter el PDF de Agroindustrias del Valle o Metalmecánica Andina:
        if pass.ruc_hash != attempted_ruc_hash {
            env.events().publish(
                (symbol_short!("violation"), token_id),
                attempted_ruc_hash,
            );
            return false;
        }

        pass.cycles_used += 1;
        env.storage().persistent().set(&DataKey::Pass(token_id), &pass);
        true
    }

    /// 4. Función para el botón "+50 Ciclos" en /admin
    pub fn add_cycles(env: Env, token_id: u32, extra_cycles: u32) -> PassData {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        let mut pass: PassData = env
            .storage()
            .persistent()
            .get(&DataKey::Pass(token_id))
            .unwrap();
        pass.max_cycles += extra_cycles;
        env.storage().persistent().set(&DataKey::Pass(token_id), &pass);
        pass
    }

    /// 5. Cierre del expediente cuando Score >= 4.0 (Muta a COMPLETED)
    pub fn complete_pass(
        env: Env,
        token_id: u32,
        final_expediente_hash: BytesN<32>,
    ) -> PassData {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).unwrap();
        admin.require_auth();

        let mut pass: PassData = env
            .storage()
            .persistent()
            .get(&DataKey::Pass(token_id))
            .unwrap();
        pass.status = PassStatus::Completed;
        pass.final_doc_hash = Some(final_expediente_hash.clone());
        env.storage().persistent().set(&DataKey::Pass(token_id), &pass);

        env.events().publish(
            (symbol_short!("completed"), token_id),
            final_expediente_hash,
        );
        pass
    }

    /// 6. Lectura de estado para la UI (Lectura gratuita sin firma)
    pub fn get_pass(env: Env, token_id: u32) -> Option<PassData> {
        env.storage().persistent().get(&DataKey::Pass(token_id))
    }
}

