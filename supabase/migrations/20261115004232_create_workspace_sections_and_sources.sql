/*
# Create workspace sections and sources

1. New Tables
- `sections`: one row per evaluated aspect of the grant application (name, weight label, score 0-5, diagnosis, gap to reach green, draft text, character limit, display order).
- `sources`: documents that feed the evaluation, split into `normativa` (grant rules, immutable reference) and `proyecto` (project evidence, incremental).

2. Seed data
- Six sections and four sources for the "Innovación Empresarial" fund, using fixed text ids so the migration is safe to replay.

3. Security
- Row level security enabled on both tables.
- Single-tenant app with no sign-in, so anon and authenticated roles get full CRUD on both tables.

4. Important notes
- Scores are stored as numeric(2,1) and constrained between 0 and 5.
- Inserts use ON CONFLICT DO NOTHING so re-running the migration never overwrites user edits.
*/

CREATE TABLE IF NOT EXISTS sections (
  id text PRIMARY KEY,
  name text NOT NULL,
  weight_label text NOT NULL,
  score numeric(2,1) NOT NULL CHECK (score >= 0 AND score <= 5),
  diagnosis text NOT NULL DEFAULT '',
  gap text NOT NULL DEFAULT '',
  draft text NOT NULL DEFAULT '',
  max_chars integer NOT NULL DEFAULT 1500 CHECK (max_chars > 0),
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('normativa', 'proyecto')),
  name text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sources_kind_created_idx ON sources (kind, created_at);

ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON sections TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON sources TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_sections" ON sections;
CREATE POLICY "anon_select_sections" ON sections FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_sections" ON sections;
CREATE POLICY "anon_insert_sections" ON sections FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sections" ON sections;
CREATE POLICY "anon_update_sections" ON sections FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_sections" ON sections;
CREATE POLICY "anon_delete_sections" ON sections FOR DELETE
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_sources" ON sources;
CREATE POLICY "anon_select_sources" ON sources FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_sources" ON sources;
CREATE POLICY "anon_insert_sources" ON sources FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sources" ON sources;
CREATE POLICY "anon_update_sources" ON sources FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_sources" ON sources;
CREATE POLICY "anon_delete_sources" ON sources FOR DELETE
  TO anon, authenticated USING (true);

INSERT INTO sections (id, name, weight_label, score, diagnosis, gap, draft, max_chars, sort_order) VALUES
  ('merito-innovador', 'Mérito Innovador', 'Peso 40%', 2.5, 'Falta evidencia de madurez tecnológica (TRL)', 'Para subir de 2.5 a 4.0, indica los resultados numéricos de tus pruebas piloto.', '', 1500, 1),
  ('presupuesto-coherencia', 'Presupuesto y Coherencia', 'Transversal', 3.4, 'IGV detectado en consultoría; equipos al 32% del total', 'Ajusta la partida de equipos al tope del 25% y descuenta el IGV.', '', 1200, 2),
  ('mercado-traccion', 'Mercado y Tracción', 'Peso 20%', 3.2, 'Faltan métricas de mercado (TAM, SAM, SOM)', 'Incluye el tamaño del mercado objetivo y tus primeros clientes o pedidos.', '', 1500, 3),
  ('equipo-tecnico', 'Equipo Técnico', 'Peso 10%', 4.2, 'Roles y dedicación validados', 'Sin brecha abierta. Mantén la descripción de roles actualizada.', '', 1000, 4),
  ('evidencia-problema', 'Evidencia del Problema', 'Transversal', 4.0, 'Línea base sólida con datos de la operación', 'Sin brecha abierta. Revisa que las cifras citen su fuente.', '', 1200, 5),
  ('guion-video', 'Guion Video Pitch', 'Comité', 3.4, 'Guion de 3 minutos pendiente de ajuste', 'Estructura el guion en problema, solución, tracción y pedido en 3 minutos.', '', 900, 6)
ON CONFLICT (id) DO NOTHING;

INSERT INTO sources (id, kind, name, note) VALUES
  ('3f1c2a10-6b1e-4f5a-9a3e-1d2c3b4a5f01', 'normativa', 'Bases integradas - Innovación Empresarial', 'Reglas del concurso y criterios de evaluación'),
  ('3f1c2a10-6b1e-4f5a-9a3e-1d2c3b4a5f02', 'normativa', 'Anexo 3 - Tope de equipamiento', 'Límite de 25% para equipos'),
  ('3f1c2a10-6b1e-4f5a-9a3e-1d2c3b4a5f03', 'proyecto', 'Brief del proyecto', 'Descripción inicial de la solución'),
  ('3f1c2a10-6b1e-4f5a-9a3e-1d2c3b4a5f04', 'proyecto', 'Excel de presupuesto.xlsx', 'Presupuesto preliminar del proyecto')
ON CONFLICT (id) DO NOTHING;
