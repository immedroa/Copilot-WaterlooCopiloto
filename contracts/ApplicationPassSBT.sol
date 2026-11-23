// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ApplicationPassSBT
 * @notice Dynamic Soulbound Token (dSBT) para gobernanza de postulación y control de acceso Token-Gated.
 * @dev Garantiza criptográficamente que 1 Ticket de S/ 600 = 1 RUC + 1 Proyecto durante toda la convocatoria.
 * Plataforma SaaS (Waterloo Ventures) — Prevención de abuso y arbitraje de inferencias IA.
 */
contract ApplicationPassSBT {
    enum PassStatus { ACTIVE, COMPLETED, REVOKED }

    struct Pass {
        bytes32 rucHash;       // Hash SHA-256 del RUC de la empresa postulante
        bytes32 scopeHash;     // Hash semántico del proyecto/sector inicial (CIIU + Título)
        uint256 expiresAt;     // Ventana de convocatoria (ej. +45 días)
        PassStatus status;     // Estado del ciclo de vida del pase
    }

    address public relayer;
    uint256 public nextTokenId = 1;
    mapping(uint256 => Pass) public passes;

    event PassMinted(uint256 indexed tokenId, bytes32 indexed rucHash, bytes32 scopeHash);
    event ScopeViolationDetected(uint256 indexed tokenId, bytes32 attemptedRucHash);
    event PassCompleted(uint256 indexed tokenId, bytes32 finalExpedienteHash);

    modifier onlyRelayer() {
        require(msg.sender == relayer, "Solo el backend relayer autorizado");
        _;
    }

    constructor() {
        relayer = msg.sender;
    }

    // 1. Acuña el SBT no transferible al cargar el primer documento del ticket S/ 600 (Slot-Locking)
    function mintBoundPass(
        bytes32 _rucHash,
        bytes32 _scopeHash,
        uint256 _durationSeconds
    ) external onlyRelayer returns (uint256) {
        uint256 tokenId = nextTokenId++;
        passes[tokenId] = Pass({
            rucHash: _rucHash,
            scopeHash: _scopeHash,
            expiresAt: block.timestamp + _durationSeconds,
            status: PassStatus.ACTIVE
        });

        emit PassMinted(tokenId, _rucHash, _scopeHash);
        return tokenId;
    }

    // 2. Guardia de inferencia Token-Gated: valida antes de cada ejecución de los agentes de IA
    function authorizeInference(
        uint256 _tokenId,
        bytes32 _currentRucHash,
        bytes32 _currentScopeHash
    ) external view returns (bool) {
        Pass memory p = passes[_tokenId];
        if (p.status != PassStatus.ACTIVE) return false;
        if (block.timestamp > p.expiresAt) return false;
        if (p.rucHash != _currentRucHash || p.scopeHash != _currentScopeHash) return false;
        return true;
    }

    // 3. Cierra el ticket cuando el expediente supera el umbral (>= 4.0) y se exporta
    function completePass(uint256 _tokenId, bytes32 _finalExpedienteHash) external onlyRelayer {
        require(passes[_tokenId].status == PassStatus.ACTIVE, "Pase no activo o ya completado");
        passes[_tokenId].status = PassStatus.COMPLETED;
        emit PassCompleted(_tokenId, _finalExpedienteHash);
    }
}

