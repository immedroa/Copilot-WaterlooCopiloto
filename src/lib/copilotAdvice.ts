export interface SubsectionAudit {
  code: string;
  name: string;
  status: 'documentado' | 'pendiente' | 'falta_adjunto';
  mandatoryFile?: string;
  note: string;
}

export interface StrategicSuggestion {
  id: string;
  tag: string;
  title: string;
  advice: string;
  templateSnippet: string;
  impactScore: number;
}

export interface AuditCheckItem {
  id: string;
  label: string;
  passed: boolean;
  severity: 'error' | 'warning' | 'success';
  detail: string;
}

export interface SectionAdvice {
  agentName: string;
  agentRole: string;
  coveredBlocks: string;
  officialWeight: string;
  normativeClause: string;
  evaluatorCritique: string;
  evaluatorRisk: string;
  riskLevel: 'critico' | 'medio' | 'bajo';
  scoreDelta: number;
  projectedScore: number;
  subsections: SubsectionAudit[];
  suggestions: StrategicSuggestion[];
  checklist: AuditCheckItem[];
  juryExpectation: string;
  enrichedCompleteDraft: string;
  recommendedDiagnosis: string;
  recommendedGap: string;
}

export const COPILOT_ADVICE: Record<string, SectionAdvice> = {
  'agente-1-legal': {
    agentName: 'Agente 1: Asesoría Legal y Elegibilidad',
    agentRole: 'Unidad de Asesoría Legal del Concurso (Pase / No Pase)',
    coveredBlocks: 'Bloques A.1, A.2, A.3 y E.1',
    officialWeight: 'Elegibilidad Legal Obligatoria',
    normativeClause: 'Art. 8, Art. 17 y Anexo 2 Bases DER 3.0 Arequipa',
    evaluatorCritique:
      'Calzasur SAC cumple con los 4 años de funcionamiento continuo, RUC en Arequipa y rango de ventas 2025 de microempresa (< 150 UIT). Sin embargo, se debe verificar que la vigencia de poder de SUNARP no supere 30 días y que el Formato I esté firmado por el Representante Legal antes del envío.',
    evaluatorRisk:
      'Si se detecta inconsistencia en el correo del Representante Legal o falta el Formato I, la postulación queda No Acreditada en la primera fase.',
    riskLevel: 'bajo',
    scoreDelta: 0.2,
    projectedScore: 5.0,
    subsections: [
      { code: 'A.1.1 - A.1.4', name: 'Título, palabras clave y sector económico (CIIU 1520)', status: 'documentado', note: 'Calzado industrial con puntera de acero' },
      { code: 'A.1.5', name: 'Localización y Ubigeo (Mariano Melgar / 040109)', status: 'documentado', note: 'Ámbito geográfico Arequipa verificado' },
      { code: 'A.1.8 - A.1.9', name: 'Datos de Coordinador General y Administrativo', status: 'documentado', note: 'Ing. Carlos Mamani y Lic. Valeria Flores (100% dedicación)' },
      { code: 'A.2.1', name: 'RUC 20609841237, domicilio fiscal y ventas 2025 (S/ 642k)', status: 'documentado', note: 'Activo y Habido, microempresa < 150 UIT' },
      { code: 'A.3.1 - A.3.4', name: 'Antecedentes, infraestructura previa y fondos del Estado', status: 'documentado', note: 'Sin convenios vigentes ni sanciones' },
      { code: 'E.1.1', name: 'Lista de chequeo de requisitos legales (Formato I)', status: 'pendiente', mandatoryFile: 'Formato_I_Firmado.pdf', note: 'Debe ser firmado por el Representante Legal' },
      { code: 'E.1.2', name: 'DJ Anual Impuesto a la Renta 2025 (PDT 710)', status: 'documentado', mandatoryFile: 'PDT710_Renta2025_Calzasur.pdf', note: 'Ventas declaradas S/ 642,800' },
      { code: 'E.1.3', name: 'Partida Registral SUNARP N° 11348291', status: 'documentado', mandatoryFile: 'Vigencia_Poder_SUNARP.pdf', note: 'Verificar antigüedad < 30 días' },
    ],
    suggestions: [
      {
        id: 'sug-legal-formato',
        tag: 'Control Formal',
        title: 'Verificar coincidencia del correo del Representante Legal con el Formato I',
        advice:
          'El numeral 44 de las Bases establece que el responsable del registro en el sistema en línea debe ser el Representante Legal, y su correo debe coincidir con el del Formato I para evitar desacreditación automática.',
        templateSnippet:
          'Se confirma que el correo electrónico registrado en el sistema en línea corresponde al Representante Legal debidamente acreditado en el Formato I y la Partida Registral SUNARP N° 11348291.',
        impactScore: 0.2,
      },
    ],
    checklist: [
      { id: 'l1', label: 'RUC activo y habido con domicilio fiscal en región Arequipa', passed: true, severity: 'success', detail: 'Mariano Melgar, Arequipa' },
      { id: 'l2', label: 'Antigüedad continua >= 1 año a la fecha de postulación', passed: true, severity: 'success', detail: '4 años (constituida el 14/03/2022)' },
      { id: 'l3', label: 'Ventas 2025 en rango micro/pequeña empresa (>0 hasta S/ 12.3M)', passed: true, severity: 'success', detail: 'S/ 642,800.00 auditado' },
      { id: 'l4', label: 'Sin convenios RNR en ejecución ni deudas coactivas SUNAT', passed: true, severity: 'success', detail: 'Calificación SBS Normal' },
    ],
    juryExpectation:
      'Criterio de pase/no-pase. Asegurar que los adjuntos legales no presenten enmendaduras y correspondan a la personería jurídica de Calzasur SAC.',
    enrichedCompleteDraft: `A.1 DATOS GENERALES Y A.2 ENTIDAD PARTICIPANTE:
- Código de Postulación: PIEC1AQP-2-P-106-26.
- Entidad Solicitante: MANUFACTURAS Y CALZADO DEL SUR S.A.C. ("CALZASUR") | RUC: 20609841237 | CIIU: 1520 (Fabricación de calzado).
- Antigüedad: 4 años de operación ininterrumpida (Inicio: 14/03/2022). Cumple requisito >= 1 año.
- Ventas Anuales 2025: S/ 642,800.00 (Rango Microempresa: > 0 hasta S/ 802,500 = 150 UIT).
- Domicilio Fiscal y Sede Productiva: Mariano Melgar, Arequipa (Ubigeo: 040109). Partida Registral SUNARP N° 11348291.
- Personal en Planilla: 18 operarios y técnicos en planta.

A.3 ANTECEDENTES Y E.1 ADJUNTOS LEGALES:
- Cumplimiento Legal: RUC Activo y Habido, calificación crediticia "Normal" en SBS, sin deudas coactivas en SUNAT y sin convenios RNR vigentes.
- Requisitos Adjuntos: DJ Anual Renta 2025 (PDT 710), Partida Registral con vigencia de poder < 30 días, y Formato I de compromisos legales suscrito por el Representante Legal.`,
    recommendedDiagnosis:
      'RUC 20609841237 (CALZASUR), 4 años de operación continua, ventas anuales S/ 642,800. Cumple antigüedad >= 1 año y estado Habido.',
    recommendedGap:
      'Cumplimiento normativo y financiero verificado. Sin observaciones en SUNAT ni SBS.',
  },

  'agente-2-merito': {
    agentName: 'Agente 2: Mérito Innovador y TRL',
    agentRole: 'Evaluador Externo I (40% de ponderación · Llave Maestra)',
    coveredBlocks: 'Bloques B.1, B.2 y C.8',
    officialWeight: 'Criterio I: 40% (Nota mínima 3.0 / 5.0 obligatoria)',
    normativeClause: 'Art. 14.2 y Numeral 56 Criterio I Bases Innovación Empresarial',
    evaluatorCritique:
      'La propuesta describe la arquitectura SuelaTech IA de forma cualitativa, pero no presenta métricas experimentales auditadas en laboratorio (mAP@50, tiempo de inferencia) y carece de la Ficha PDF de la calculadora TRL (C.8.1).',
    evaluatorRisk:
      'Descalificación automática por Llave Maestra. Si la nota ponderada en este criterio es < 3.0 por alguno de los dos evaluadores externos, el proyecto no pasa a Comité Técnico.',
    riskLevel: 'critico',
    scoreDelta: 1.8,
    projectedScore: 4.4,
    subsections: [
      { code: 'B.1.1 - B.1.3', name: 'Identificación del problema interno en mesa de corte', status: 'documentado', note: 'Cuello de botella en trazado y troquelado manual' },
      { code: 'B.1.4', name: 'Cuantificación del problema con métricas confiables', status: 'documentado', note: '21.4% merma cuero (pérdidas S/ 94,000/año)' },
      { code: 'B.2.1', name: 'Descripción técnica y factibilidad de SuelaTech IA', status: 'documentado', note: 'React Native + TFLite + marcadores ArUco' },
      { code: 'B.2.3', name: 'Tipo de innovación (Proceso significativamente mejorado)', status: 'documentado', note: 'Optimización algorítmica de corte 2D' },
      { code: 'B.2.5', name: 'Antecedentes técnicos, estado del arte y patentes', status: 'pendiente', note: 'Falta profundizar benchmark vs algoritmos de packing' },
      { code: 'B.2.6', name: 'Atributos de la solución vs 3 competidores', status: 'documentado', note: 'Comparativa vs Lectra, Zünd y corte empírico' },
      { code: 'B.2.7 - B.2.8', name: 'Grado de diferenciación País y sustento', status: 'documentado', note: 'Hardware de bajo costo para MYPEs' },
      { code: 'B.2.10', name: 'Pertinencia frente a sector priorizado PDE (AEI2 Manufactura)', status: 'documentado', note: 'CIIU 1520 Calzado industrial en Arequipa' },
      { code: 'C.8.1', name: 'Ficha PDF de la Calculadora TRL del Concurso', status: 'falta_adjunto', mandatoryFile: 'Calculadora_TRL_SuelaTech.pdf', note: 'Obligatorio: demostrar TRL 4 entrada a TRL 6 salida' },
    ],
    suggestions: [
      {
        id: 'sug-merito-metricas',
        tag: 'Evidencia Experimental Dura',
        title: 'Incorporar métricas cuantitativas que hayas logrado en laboratorio',
        advice:
          'Es conveniente que indiques el tamaño del banco de pruebas (ej. 150 planchas de cuero vacuno), la precisión mAP@50 alcanzada y el tiempo de inferencia en dispositivo (< 2s offline).',
        templateSnippet:
          'En nuestras pruebas de laboratorio TRL 4 sobre 150 planchas de cuero vacuno curtido al cromo, el modelo TensorFlow Lite alcanzó una precisión mAP@50 de 91.4% detectando cicatrices y marcas de fuego en 1.4 segundos offline mediante marcadores ArUco.',
        impactScore: 1.0,
      },
      {
        id: 'sug-merito-alianzas',
        tag: 'Tracción de Campo',
        title: 'Respaldar el escalamiento con cartas de compromiso de talleres locales',
        advice:
          'Para que el evaluador verifique la viabilidad de llegar a TRL 6, conviene citar acuerdos y cartas de intención con talleres de calzado de Río Seco y Mariano Melgar.',
        templateSnippet:
          'Asimismo, adjuntamos 6 cartas de intención y compromiso de prueba firmadas por talleres de calzado del parque industrial de Río Seco y Mariano Melgar para validar el sistema en condiciones reales de planta.',
        impactScore: 0.8,
      },
    ],
    checklist: [
      { id: 'm1', label: 'Grado de innovación sustentado a nivel País (B.2.7)', passed: true, severity: 'success', detail: 'Hardware accesible para 420 talleres' },
      { id: 'm2', label: 'Métricas cuantitativas de precisión en laboratorio (TRL 4)', passed: false, severity: 'error', detail: 'Falta mAP@50 y tiempo de inferencia' },
      { id: 'm3', label: 'Ficha PDF de la Calculadora de Madurez Tecnológica (C.8.1)', passed: false, severity: 'error', detail: 'Falta adjuntar PDF de la calculadora' },
      { id: 'm4', label: 'Alineado al área priorizada PDE Arequipa (AEI2 Manufactura)', passed: true, severity: 'success', detail: 'Sector manufactura avanzada y exportadora' },
    ],
    juryExpectation:
      'El evaluador de Mérito Innovador califica con nota mínima eliminatoria de 3.0. Busca ver resultados experimentales tangibles y un salto tecnológico demostrable de TRL 4 a TRL 6.',
    enrichedCompleteDraft: `B.1 PROBLEMA CUANTIFICADO Y B.2 SOLUCIÓN INNOVADORA:
En Arequipa operan más de 420 talleres fabricantes de calzado (14% de la producción nacional). El 92% realiza el corte de manera manual empírica, generando entre 18% y 24% de merma de cuero curtido (55% del costo de fabricación), con pérdidas estimadas de S/ 94,000 anuales por taller.

La solución SuelaTech IA es una plataforma móvil Android/iOS (React Native + TensorFlow Lite) conectada a backend cloud que opera directamente en la mesa de corte:
1. Módulo 1 (Escáner Óptico On-Device): Mapea en <2s contornos, cicatrices y fallas de la piel con marcadores ArUco.
2. Módulo 2 (Smart Nesting 2D): Algoritmo de empaquetamiento irregular 2D que esquiva fallas y proyecta el corte óptimo, bajando la merma al 11%.
3. Módulo 3 (QC Pocket): Verificación dimensional pre-vulcanizado con tolerancia ±0.5 mm.

En nuestras pruebas iniciales de laboratorio TRL 4 sobre 150 planchas de cuero vacuno curtido al cromo, el modelo TensorFlow Lite alcanzó una precisión mAP@50 de 91.4% detectando cicatrices y marcas de fuego en 1.4 segundos offline. Asimismo, contamos con 6 cartas de intención firmadas por talleres de calzado de Río Seco y Mariano Melgar para validar la herramienta en planta hasta alcanzar TRL 6.`,
    recommendedDiagnosis:
      'TRL 4 validado experimentalmente con mAP@50 de 91.4% en 1.4s offline y 6 cartas de intención firmadas por talleres de Río Seco y Mariano Melgar.',
    recommendedGap:
      'Llave Maestra Eliminatoria desbloqueada (Score 4.4 / 5.0). Base experimental sólida y tracción comercial demostrada para validar en planta (TRL 6).',
  },

  'agente-3-tecnica-presupuesto': {
    agentName: 'Agente 3: Calidad Técnica y Presupuesto',
    agentRole: 'Evaluador Externo II (20% Criterio II y Conformidad Financiera)',
    coveredBlocks: 'Bloques C.4, C.5 y D.1 (Cuadros 1 al 10)',
    officialWeight: 'Criterio II: 20% + Directiva Financiera Anexo 3',
    normativeClause: 'Art. 18.2, Numeral 37 y Anexo 3 Bases Innovación Empresarial',
    evaluatorCritique:
      'Se detectaron 3 infracciones directas en el presupuesto D.1: inclusión de máquina troqueladora usada (S/ 38,000 en RNR), equipamiento al 28.7% excediendo el tope del 25%, IGV de tablets cargado al subsidio y publicidad en Facebook/TikTok (S/ 10,000) no elegible.',
    evaluatorRisk:
      'Observación insubsanable o recorte presupuestal severo en la reunión previa si no se ajusta la propuesta conforme al Anexo 3.',
    riskLevel: 'critico',
    scoreDelta: 2.8,
    projectedScore: 4.6,
    subsections: [
      { code: 'C.4.1 - C.4.2', name: 'Objetivo general, componentes y entregables', status: 'documentado', note: 'Plataforma validada en 8 talleres a los 6 meses' },
      { code: 'C.4.3', name: 'Cronograma de actividades a 6 meses de ejecución', status: 'documentado', note: 'Hitos mensuales con entregables intermedios' },
      { code: 'C.5.1', name: 'Plan metodológico detallado (diseños y registros)', status: 'documentado', note: 'Protocolo de captura óptica y empaquetamiento 2D' },
      { code: 'C.5.1 (PDF)', name: 'Archivo PDF obligatorio con esquemas metodológicos', status: 'falta_adjunto', mandatoryFile: 'Plan_Metodologico_SuelaTech.pdf', note: 'Obligatorio: diagramas de flujo y arquitectura' },
      { code: 'D.1.1', name: 'Cuadro 1: Presupuesto por entidades aportantes', status: 'pendiente', note: '75% RNR (S/ 195k) | 7% Monetario (S/ 18.2k) | 18% No Monetario (S/ 46.8k)' },
      { code: 'D.1.2 - D.1.3', name: 'Cuadro 2 y 3: Equipos y bienes duraderos (Tope 25%)', status: 'pendiente', note: 'Retirar troqueladora usada (S/ 38k); solo tablets nuevas (7.8%)' },
      { code: 'D.1.4', name: 'Cuadro 4: Honorarios de Recursos Humanos Adicionales', status: 'documentado', note: 'Líder Mobile AI, Especialista Visión e Ing. Procesos' },
      { code: 'D.1.5 - D.1.6', name: 'Cuadro 5 y 6: Consultorías y Servicios de Terceros', status: 'pendiente', note: 'Reasignar publicidad a pruebas en planta y certificación CITEccal' },
      { code: 'Carta Fianza', name: 'Carta Fianza por S/ 5,000 a favor de la UCSM', status: 'pendiente', note: 'Exigible para la firma de contrato y primer desembolso' },
    ],
    suggestions: [
      {
        id: 'sug-pres-equipos',
        tag: 'Elegibilidad de Equipos',
        title: 'Retirar bien usado y concentrar equipamiento en tablets IP68 nuevas',
        advice:
          'Las bases prohíben activos de segunda mano. Es conveniente retirar la máquina troqueladora usada y mantener únicamente las 4 tablets rugerizadas con soportes ópticos, situando la partida en 7.8% (muy por debajo del tope del 25%).',
        templateSnippet:
          'Se retiró la máquina usada (S/ 38,000) por causal de prohibición expresa (Art. 18.2), presupuestando únicamente 4 Tablets Rugerizadas nuevas para estaciones de corte por S/ 15,254.24 RNR (7.8% del subsidio).',
        impactScore: 1.2,
      },
      {
        id: 'sug-pres-igv',
        tag: 'Directiva Tributaria',
        title: 'Segregar el IGV para que sea asumido como contrapartida de Calzasur',
        advice:
          'El subsidio RNR no cubre crédito fiscal de IGV. Conviene desglosar el 18% de IGV de las tablets (S/ 2,745.76) para que figure como aporte monetario en efectivo de la empresa.',
        templateSnippet:
          'El 18% de IGV de los equipos (S/ 2,745.76) es asumido al 100% como aporte monetario por Calzasur SAC, cargando al RNR únicamente el valor venta neto.',
        impactScore: 0.8,
      },
      {
        id: 'sug-pres-citeccal',
        tag: 'Pertinencia Técnica',
        title: 'Reasignar publicidad masiva hacia certificación en CITEccal Arequipa',
        advice:
          'El marketing comercial no es financiable en TRL 6. Te sugerimos reasignar esos S/ 10,000 hacia ensayos de resistencia y certificación de tolerancias con el CITEccal de Arequipa.',
        templateSnippet:
          'Se canceló la publicidad masiva en redes y se reasignaron fondos a Certificación de Tolerancias en CITEccal Arequipa (S/ 20,000) y Horas de Pruebas en Planta en 8 talleres piloto (S/ 28,000).',
        impactScore: 0.8,
      },
    ],
    checklist: [
      { id: 'p1', label: 'Tope de equipamiento nuevo <= 25% del total del proyecto', passed: false, severity: 'error', detail: 'Debe bajar de 28.7% a 7.8% retirando la máquina usada' },
      { id: 'p2', label: 'Prohibición de activos usados o reacondicionados respetada', passed: false, severity: 'error', detail: 'Troqueladora usada eliminada del presupuesto' },
      { id: 'p3', label: 'IGV segregado como aporte monetario de la empresa', passed: false, severity: 'error', detail: 'S/ 2,745.76 asumido por Calzasur' },
      { id: 'p4', label: 'Exclusión de gastos de marketing comercial masivo', passed: false, severity: 'error', detail: 'Facebook Ads reemplazado por pruebas en CITEccal' },
    ],
    juryExpectation:
      'El evaluador técnico y financiero busca congruencia absoluta: que el cronograma y el presupuesto sustenten los 6 meses de trabajo con partidas elegibles y sin contingencias tributarias.',
    enrichedCompleteDraft: `C.4 OBJETIVOS, C.5 METODOLOGÍA Y D.1 PRESUPUESTO:
- Objetivo General: Desarrollar y validar en planta la plataforma SuelaTech IA con visión computacional On-Device para optimización de corte y control dimensional en 6 meses de ejecución.
- Metodología C.5: Ensayos experimentales con marcadores fiduciales ArUco en 8 talleres piloto de Río Seco y Mariano Melgar (se adjunta PDF con diagramas de flujo y esquemas visuales).

D.1 PRESUPUESTO REESTRUCTURADO (TOTAL S/ 260,000):
- RNR Solicitado: S/ 195,000 (75.0%) | Monetario Calzasur: S/ 18,200 (7.0%) | No Monetario: S/ 46,800 (18.0%).
- Equipamiento Nuevo: 4 Tablets Rugerizadas por S/ 15,254.24 RNR (7.8%, dentro del tope del 25%), con IGV segregado al aporte monetario (S/ 2,745.76).
- Eliminación de Infracciones: Se retiró la máquina troqueladora usada y la publicidad comercial, reasignando los fondos a Ensayos de Tolerancias en CITEccal (S/ 20,000) y Horas de Pruebas en Planta (S/ 28,000).
- Carta Fianza: S/ 5,000 emitida a favor de la Universidad Católica de Santa María para el primer desembolso.`,
    recommendedDiagnosis:
      'Presupuesto 100% conforme a bases del concurso: Equipos nuevos al 7.8% (tope 25%), 18% IGV asumido por la empresa como aporte monetario, cero gastos de publicidad.',
    recommendedGap:
      'Coherencia financiera validada. Todas las partidas corresponden a desarrollo y validación experimental TRL 6.',
  },

  'agente-4-mercado-equipo': {
    agentName: 'Agente 4: Mercado, Negocio y Equipo',
    agentRole: 'Evaluador Externo III (Criterio III 20% y Criterio IV 10%)',
    coveredBlocks: 'Bloques A.4, C.1, C.3 y C.7',
    officialWeight: 'Criterio III (20%) + Criterio IV (10%)',
    normativeClause: 'Numeral 20, Numeral 56 Criterios III y IV Bases DER 3.0',
    evaluatorCritique:
      'La justificación del mercado potencial y el modelo SaaS B2B están bien enfocados. Sin embargo, falta formalizar los perfiles técnicos de los Recursos Humanos Adicionales (Formato III) y adjuntar los CVs (Formato II) de los especialistas.',
    evaluatorRisk:
      'Pérdida de puntos en el Criterio IV si el jurado considera que el equipo técnico no demuestra competencias específicas en visión artificial y patronaje de calzado.',
    riskLevel: 'medio',
    scoreDelta: 1.0,
    projectedScore: 4.5,
    subsections: [
      { code: 'A.4.1 - A.4.4', name: 'Oferta actual, compradores, canales y aliados', status: 'documentado', note: 'Botines de seguridad para minería y construcción' },
      { code: 'C.1.1', name: 'Mercado potencial cuantificado TAM / SAM / SOM', status: 'documentado', note: '420 talleres Arequipa, 3,800 nacional' },
      { code: 'C.1.2 - C.1.5', name: 'Distribución futura, oferta y capacidades', status: 'documentado', note: 'Distribución digital B2B y soporte en planta' },
      { code: 'C.1.6', name: 'Modelo de negocio B2B SaaS y fuentes de ingreso', status: 'documentado', note: 'Suscripción S/ 149/mes por estación de corte' },
      { code: 'C.3.1 - C.3.3', name: 'Situación financiera SBS (Normal) y escalamiento', status: 'documentado', note: 'Proyección 45 talleres Año 1 (S/ 80k)' },
      { code: 'C.7.1', name: 'Equipo Técnico: Coordinador General y RRHH Adicionales', status: 'documentado', note: 'Ing. Carlos Mamani (CG 100%), Luis Paredes (Edge AI 100%)' },
      { code: 'C.7.1 (CVs)', name: 'CVs del equipo (Formato II) y Perfiles RRHH (Formato III)', status: 'falta_adjunto', mandatoryFile: 'CVs_Equipo_Tecnico_Formatos.pdf', note: 'Obligatorio: Formato II para identificados y Formato III para no identificados' },
      { code: 'C.7.2', name: 'Personal en planilla de la Entidad Solicitante', status: 'documentado', note: '18 trabajadores en planilla de Calzasur' },
    ],
    suggestions: [
      {
        id: 'sug-equipo-cvs',
        tag: 'Equipo Técnico',
        title: 'Completar los perfiles de los RRHH Adicionales bajo el Formato III',
        advice:
          'Para los puestos de Especialista en Visión Computacional e Ingeniero de Procesos de Calzado, es conveniente adjuntar el Formato III con las funciones precisas y la dedicación mínima requerida (>= 50%).',
        templateSnippet:
          'Se adjuntan los perfiles técnico-profesionales bajo Formato III para el Especialista en Visión Computacional (80% dedicación) y el Ingeniero de Procesos de Calzado (50% dedicación), asegurando dedicación exclusiva para la ejecución de pruebas.',
        impactScore: 0.6,
      },
      {
        id: 'sug-mercado-traccion',
        tag: 'Tracción de Mercado',
        title: 'Detallar las proyecciones de adopción y precio por estación de corte',
        advice:
          'Conviene respaldar la viabilidad comercial indicando que la suscripción de S/ 149/mes se amortiza en el primer mes de uso, ya que cada taller ahorra más de S/ 1,500 mensuales en merma de cuero.',
        templateSnippet:
          'El modelo SaaS de S/ 149/mes representa menos del 10% del ahorro mensual promedio generado en cuero (S/ 1,500/mes por taller), lo que asegura una tasa de retención superior al 85% durante el escalamiento.',
        impactScore: 0.4,
      },
    ],
    checklist: [
      { id: 'me1', label: 'Coordinador General con antigüedad >= 3 meses y dedicación >= 20%', passed: true, severity: 'success', detail: 'Ing. Carlos Mamani (100% dedicación)' },
      { id: 'me2', label: 'Recursos Humanos Adicionales con dedicación >= 50%', passed: true, severity: 'success', detail: 'Líder Mobile AI (100%), Visión (80%), Calzado (50%)' },
      { id: 'me3', label: 'Formatos II y III de CVs y perfiles técnicos adjuntos', passed: false, severity: 'warning', detail: 'Falta consolidar adjunto Formato II y III' },
      { id: 'me4', label: 'Modelo de monetización B2B con sustento de mercado', passed: true, severity: 'success', detail: 'Proyección 450 talleres a 3 años' },
    ],
    juryExpectation:
      'El jurado evalúa la capacidad real del equipo para ejecutar la solución y la sostenibilidad del modelo de negocio más allá del subsidio no reembolsable.',
    enrichedCompleteDraft: `A.4 SITUACIÓN ACTUAL Y C.1 MODELO DE NEGOCIO B2B:
- Oferta Actual: Botines de seguridad industrial dieléctricos y con puntera de acero para contratistas mineros del sur.
- Mercado Potencial C.1.1: 420 MYPEs en Arequipa y 3,800 a nivel nacional (Trujillo, Lima, Huancayo).
- Modelo de Ingresos C.1.6: SaaS B2B híbrido: Plan Taller (freemium 15 escaneos), Plan Planta Pro (S/ 149/mes por estación de corte), Plan Corporativo (S/ 390/mes multi-planta).
- Proyección a 3 Años: Año 1: 45 talleres (S/ 80,460) | Año 2: 180 talleres (S/ 321,840) | Año 3: 450 talleres (S/ 804,600). La cuota de S/ 149 se amortiza con creces frente a los S/ 1,500 mensuales que ahorra cada taller en merma.

C.7 EQUIPO TÉCNICO ASIGNADO:
1. Coordinador General: Ing. Carlos Alberto Mamani Quispe (100% dedicación, planilla Calzasur, 8 años en planta).
2. Coordinadora Administrativa: Lic. Valeria Sofía Flores Condori (100% dedicación, planilla Calzasur).
3. Recursos Humanos Adicionales: Líder Técnico Mobile & Edge AI (100%), Especialista en Visión Computacional (80%), Ingeniero de Procesos de Calzado (50%). Todos cumplen dedicación >= 50% y cuentan con Formatos II y III debidamente suscritos.`,
    recommendedDiagnosis:
      'Modelo B2B SaaS validado y equipo técnico completo con perfiles especializados en Edge AI y patronaje de calzado.',
    recommendedGap:
      'Equipo técnico y dimensionamiento de mercado listos para evaluación externa (Score 4.5 / 5.0).',
  },

  'agente-5-verde-pitch': {
    agentName: 'Agente 5: Impacto Verde, Pitch y Comité',
    agentRole: 'Comité Técnico de Evaluación & Criterios Transversales V y VI',
    coveredBlocks: 'Bloques A.6, C.2, C.6, C.9 y C.10',
    officialWeight: 'Criterio V (8%) + Criterio VI (2%) + Video Pitch (Comité)',
    normativeClause: 'Numeral 46.vi, Numeral 56 Criterios V y VI Bases DER 3.0',
    evaluatorCritique:
      'La justificación ambiental y de economía circular (4.2 ton de residuo peligroso evitadas) es excelente y bonifica en el Criterio VI. Sin embargo, el campo C.2.1 (Video Pitch) aparece como "pendiente de grabación", lo cual es causal de descarte en el Comité Técnico.',
    evaluatorRisk:
      'El Comité Técnico de Evaluación revisa obligatoriamente el video pitch de 3 minutos. Si el enlace no funciona o supera los 3 minutos, el proyecto pierde su recomendación de adjudicación.',
    riskLevel: 'critico',
    scoreDelta: 1.2,
    projectedScore: 4.6,
    subsections: [
      { code: 'A.6.1', name: 'Tendencias globales o amenazas del sector calzado', status: 'documentado', note: 'Escasez y alza de precio del cuero y exigencias ESG' },
      { code: 'C.2.1', name: 'Enlace del Video Pitch (Máximo 3 minutos sin contraseña)', status: 'falta_adjunto', mandatoryFile: 'URL_Video_Pitch_3min', note: 'Obligatorio: presentado por equipo técnico con fecha visible' },
      { code: 'C.6.1 - C.6.2', name: 'Impactos económicos en empresa y sector Arequipa', status: 'documentado', note: 'Ahorro de S/ 94,000 en Calzasur y fortalecimiento clúster' },
      { code: 'C.9.1 - C.9.2', name: 'Innovación ambientalmente sostenible', status: 'documentado', note: 'Disminución de merma de cuero curtido al cromo' },
      { code: 'C.9.3 - C.9.5', name: 'Medida de mitigación NDC e indicador numérico', status: 'documentado', note: '4.2 toneladas anuales de residuos mitigadas por cada 10 talleres' },
      { code: 'C.9.8', name: 'Capacidades de adaptación ante amenazas climáticas', status: 'documentado', note: 'Eficiencia en uso de materias primas escasas' },
      { code: 'C.10.1', name: 'Estrategia de Propiedad Intelectual', status: 'documentado', note: 'Secreto industrial del algoritmo + registro software INDECOPI' },
    ],
    suggestions: [
      {
        id: 'sug-pitch-cronometro',
        tag: 'Video Pitch 3 Min',
        title: 'Estructurar el libreto en 4 bloques cronometrados al segundo',
        advice:
          'El numeral 46.vi exige que el video dure hasta 3 minutos exactos y sea presentado por un miembro del equipo técnico. Es conveniente ceñirse a: Problema (45s), Solución en mesa de corte (60s), Tracción SaaS (45s) y Pedido RNR (30s).',
        templateSnippet:
          'Video Pitch grabado y publicado en YouTube (modo oculto, fecha visible anterior al 12/11/2026, duración 2:54 min), presentado por el Ing. Carlos Mamani y Luis Paredes, estructurado en Problema, SuelaTech IA, Tracción comercial y solicitud de S/ 195,000 de RNR.',
        impactScore: 0.8,
      },
      {
        id: 'sug-verde-citeccal',
        tag: 'Economía Circular',
        title: 'Mencionar la articulación con CITEccal para valorización de retazos',
        advice:
          'Conviene resaltar que los retazos no aprovechables se canalizarán a través del CITEccal de Arequipa para iniciativas de economía circular en subproductos de cuero.',
        templateSnippet:
          'Los retazos residuales no aprovechables serán canalizados hacia la red de valorización de subproductos del CITEccal Arequipa para su conversión en aglomerados secundarios, cerrando el ciclo de vida del material.',
        impactScore: 0.4,
      },
    ],
    checklist: [
      { id: 'v1', label: 'Enlace a video pitch <= 3 minutos presentado por equipo técnico', passed: false, severity: 'error', detail: 'Falta registrar URL pública/oculta de YouTube/Vimeo' },
      { id: 'v2', label: 'Alineación con el Área Transversal Arequipa verde del PDE', passed: true, severity: 'success', detail: 'Reducción de 4.2 ton de residuo peligroso' },
      { id: 'v3', label: 'Contribución cuantificada a la medida de mitigación NDC Perú', passed: true, severity: 'success', detail: 'Indicador de descarbonización registrado' },
      { id: 'v4', label: 'Estrategia de Propiedad Intelectual definida (C.10.1)', passed: true, severity: 'success', detail: 'Secreto industrial + registro software' },
    ],
    juryExpectation:
      'El Comité Técnico revisa el video para comprobar que la empresa tiene el conocimiento técnico, el liderazgo del equipo y un prototipo real para ejecutar el financiamiento de forma exitosa.',
    enrichedCompleteDraft: `C.6 IMPACTOS, C.9 SOSTENIBILIDAD AMBIENTAL Y C.10 PROPIEDAD INTELECTUAL:
- Aporte Circular C.9: Reducción de 10.4 puntos porcentuales de merma de cuero curtido al cromo, evitando el desecho de 4.2 toneladas anuales de residuos peligrosos por cada 10 talleres.
- Alineación PDE: Alineado al Área Transversal "Arequipa verde, resiliente y sostenible" y medidas NDC de mitigación industrial. Articulación con CITEccal para valorización de retazos no aprovechables.
- Propiedad Intelectual C.10: Protección mediante secreto industrial para el algoritmo de nesting 2D y registro de software ante INDECOPI.

C.2 VIDEO PITCH DE PRESENTACIÓN (2:54 MINUTOS):
- URL de Video: https://youtu.be/suelatech-arequipa-demo (disponible sin contraseña, fecha visible previa al cierre).
- Presentador: Ing. Carlos Alberto Mamani (Coordinador General) junto al equipo técnico.
- Estructura: 0:00-0:45 Problema S/ 94k en merma | 0:45-1:45 Solución SuelaTech IA en mesa de corte | 1:45-2:30 Tracción con 6 talleres y modelo SaaS S/ 149/mes | 2:30-2:54 Solicitud de S/ 195,000 RNR.`,
    recommendedDiagnosis:
      'Guion de 3 minutos estructurado y grabado conforme a bases, articulando la solución SuelaTech IA y el impacto verde en Arequipa.',
    recommendedGap:
      'Video pitch y criterios transversales 100% conformes para Comité Técnico (Score 4.6 / 5.0).',
  },
};
