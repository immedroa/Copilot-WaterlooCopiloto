import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';

const env = fs.readFileSync('.env', 'utf8');
const url = env.match(/VITE_SUPABASE_URL=(.*)/)[1].trim();
const key = env.match(/VITE_SUPABASE_ANON_KEY=(.*)/)[1].trim();
const supabase = createClient(url, key);

const sections = [
  {
    id: 'adn-formalidad',
    name: 'ADN Común y Formalidad',
    weight_label: 'Elegibilidad',
    score: 4.8,
    max_chars: 3500,
    diagnosis: 'RUC 20609841237 (CALZASUR), 4 años de operación continua, ventas anuales S/ 642,800. Cumple antigüedad >= 1 año y estado Habido.',
    gap: 'Cumplimiento normativo y financiero verificado. Sin observaciones en SUNAT ni SBS.',
    draft: `MANUFACTURAS Y CALZADO DEL SUR S.A.C. ("CALZASUR") es una microempresa arequipeña fundada el 14 de marzo de 2022 en el distrito de Mariano Melgar, dedicada a la fabricación y comercialización de calzado industrial y botines de seguridad con puntera de acero y suela dieléctrica para contratistas mineros y empresas de construcción del sur del país.

Actualmente la empresa cuenta con 18 operarios y técnicos en planilla, registrando en el ejercicio fiscal 2025 ventas netas auditadas por S/ 642,800.00. La empresa mantiene condición tributaria de Activo y Habido ante la SUNAT, calificación crediticia "Normal" en la Superintendencia de Banca y Seguros (SBS), y no registra deudas coactivas ni impedimentos para contratar con el Estado.

La dirección del proyecto estará a cargo del Ing. Carlos Alberto Mamani Quispe como Coordinador General (Ingeniero Industrial con 8 años de experiencia en gestión de plantas de calzado y dedicación al 100%), respaldado por la Lic. Valeria Sofía Flores Condori como Coordinadora Administrativa (100% de dedicación), asegurando un control riguroso de los hitos técnicos y la rendición de cuentas financiera.`
  },
  {
    id: 'impacto-ambiental',
    name: 'Impacto Ambiental y Circularidad',
    weight_label: 'Eje Verde PDE',
    score: 4.5,
    max_chars: 3500,
    diagnosis: 'Reducción proyectada de 4.2 toneladas anuales de merma de cuero curtido al cromo por cada 10 talleres. Alineado al Eje Verde del PDE Arequipa.',
    gap: 'Cumple con el criterio transversal de sostenibilidad y economía circular.',
    draft: `La industria del calzado en Arequipa procesa más de 120,000 planchas de cuero vacuno al año. Debido a los métodos de corte manual tradicional, se genera un descarte promedio de entre 18% y 24% de retazos de cuero curtido con sales de cromo, catalogados como residuos industriales peligrosos por la normativa ambiental peruana por su lento proceso de degradación y riesgo de lixiviación.

El proyecto SuelaTech IA introduce un enfoque de economía circular directamente en la fuente del proceso productivo. Mediante el algoritmo de empaquetamiento irregular 2D y la digitalización de pieles, la plataforma optimiza el aprovechamiento de cada plancha, proyectando reducir la merma de materia prima en más de 10 puntos porcentuales (del 21.4% a menos del 11%).

Este incremento de eficiencia evita el descarte de aproximadamente 4.2 toneladas anuales de retazos de cuero con residuo de cromo por cada grupo de 10 talleres adoptantes en los parques industriales de Río Seco y Mariano Melgar. Esta meta se alinea estrictamente con el Eje Transversal Verde y Sostenible del Plan de Desarrollo Regional Concertado (PDE Arequipa) y las metas nacionales de Contribuciones Determinadas a Nivel Nacional (NDC) en mitigación de pasivos industriales.`
  },
  {
    id: 'merito-innovador',
    name: 'Mérito Innovador y Prototipado',
    weight_label: '40% · Llave Maestra',
    score: 2.6,
    max_chars: 3500,
    diagnosis: 'Se describe la arquitectura técnica en TRL 4, pero no se sustentan métricas experimentales logradas en laboratorio ni se adjunta validación comercial con talleres.',
    gap: 'BLOQUEADO (Llave Maestra Art. 14.2): El evaluador exige sustentar con qué métricas de precisión y tiempos opera el algoritmo, y adjuntar tracción temprana para validar el escalamiento a TRL 6.',
    draft: `El proyecto SuelaTech IA desarrolla una plataforma móvil y embebida diseñada para operar directamente en la mesa de corte de talleres y MYPEs de calzado en Arequipa. La arquitectura del sistema integra una aplicación móvil en React Native con modelos optimizados en TensorFlow Lite, comunicada con un backend cloud en Node.js y PostgreSQL para la trazabilidad y analítica de rendimiento.

La solución se estructura en tres componentes principales: en primer lugar, un Escáner Óptico On-Device que utiliza la cámara de una tablet cenital con marcadores fiduciales ArUco para mapear en tiempo real los contornos, cicatrices y zonas defectuosas de planchas de cuero vacuno; en segundo lugar, un Motor de Nestificación Algorítmica (Smart Nesting) basado en heurísticas de empaquetamiento 2D irregular que calcula la distribución óptima de las piezas del botín (capelladas, taloneras, lengüetas) esquivando las fallas naturales de la piel; y en tercer lugar, un módulo de Auditoría Dimensional (QC Pocket) para verificar tolerancias de simetría antes del vulcanizado.

Actualmente la solución se sitúa en nivel de madurez tecnológica TRL 4. A diferencia de las mesas de corte automatizado láser importadas (sistemas Lectra o Zünd cuyos costos superan los USD 85,000 y resultan inaccesibles para el 92% de los talleres locales), SuelaTech IA democratiza el corte asistido mediante hardware estándar de bajo costo, buscando validar la herramienta en entornos productivos reales hasta alcanzar TRL 6.`
  },
  {
    id: 'presupuesto-coherencia',
    name: 'Coherencia y Presupuesto',
    weight_label: 'Transversal',
    score: 1.8,
    max_chars: 3500,
    diagnosis: '3 infracciones normativas detectadas: bien usado (troqueladora usada S/ 38k), equipos al 28.7% superando el tope del 25%, IGV indebidamente en RNR y gasto de publicidad en redes sociales.',
    gap: 'Presupuesto bloqueado por infracciones a las bases de ProInnóvate. Requiere reasignación hacia partidas de validación técnica y ensayos en planta.',
    draft: `El presupuesto general del proyecto asciende a un valor total de S/ 237,000.00, estructurado en base a las partidas requeridas para el desarrollo tecnológico y la validación en planta durante los 6 meses de ejecución.

En el rubro de Honorarios se contemplan S/ 18,000 para el Coordinador General y S/ 15,000 para la Coordinadora Administrativa (ambos como aporte no monetario en planilla), además de Recursos Humanos adicionales por locación de servicios: Líder Técnico Mobile & Edge AI (S/ 39,000), Especialista en Visión Computacional (S/ 30,000) e Ingeniero de Procesos de Calzado (S/ 14,000), todos con cargo a RNR.

En Equipamiento se presupuestaron 4 tablets industriales con soportes ópticos por S/ 18,000 (precio incluye IGV) y una Máquina Troqueladora Hidráulica Usada de Prueba por S/ 38,000 con cargo al RNR. Asimismo, en consultorías y servicios se presupuestó una Consultoría en Algoritmos de Nestificación (S/ 15,000), Consultoría de Validación en 8 Talleres (S/ 12,000), Infraestructura Cloud y GPUs (S/ 15,000), una Campaña de Publicidad en Facebook Ads y TikTok por S/ 10,000 en RNR, y un lote de cuero vacuno e insumos para pruebas por S/ 13,000.`
  },
  {
    id: 'guion-video',
    name: 'Pitch y Guion Audiovisual',
    weight_label: 'Comité Evaluador',
    score: 3.0,
    max_chars: 3500,
    diagnosis: 'Enlace pendiente de grabación y estructura de 3 minutos incompleta (falta articulación de tracción comercial temprana y desglose de tiempos).',
    gap: 'Estructurar el guion de 3 minutos balanceando problema (45s), tecnología SuelaTech IA (60s), modelo de negocio B2B con validación comercial (45s) y equipo/pedido (30s).',
    draft: `Enlace de pitch: [Pendiente de grabación y carga en plataforma YouTube/Vimeo en modo oculto].

El video pitch para el Comité de Innovación Empresarial debe resumir de forma rigurosa la propuesta de valor del proyecto SuelaTech IA. En la región Arequipa operan más de 420 talleres fabricantes de calzado que enfrentan serias pérdidas por el corte empírico manual.

La empresa Calzasur SAC postula con la intención de desarrollar y transferir esta tecnología móvil, solicitando el cofinanciamiento de ProInnóvate para validar la herramienta en condiciones reales de producción.`
  }
];

async function run() {
  for (const s of sections) {
    const { error } = await supabase.from('sections').update(s).eq('id', s.id);
    if (error) console.error('Error updating', s.id, error);
  }
  console.log('ALL SECTIONS UPDATED WITH RICH MULTI-PARAGRAPH DRAFTS!');
}

run();

