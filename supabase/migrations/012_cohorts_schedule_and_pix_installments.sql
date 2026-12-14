-- Migration 012: Multi-Cohorts for School of Missions, Dynamic Schedule & Special Pix Installment Deadline

CREATE TABLE IF NOT EXISTS public.school_cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  enrollment_open_date DATE NOT NULL,
  enrollment_cutoff_date DATE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  pix_installment_deadline DATE NOT NULL DEFAULT '2027-06-10',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.schedule_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id UUID NOT NULL REFERENCES public.school_cohorts(id) ON DELETE CASCADE,
  date_label TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  title TEXT NOT NULL,
  description TEXT NULL,
  highlight BOOLEAN NOT NULL DEFAULT false,
  status_override TEXT NOT NULL DEFAULT 'AUTO' CHECK (status_override IN ('AUTO', 'COMPLETED', 'CURRENT', 'UPCOMING', 'CANCELED')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS school_cohort_id UUID REFERENCES public.school_cohorts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS school_cohort TEXT NULL,
  ADD COLUMN IF NOT EXISTS is_school_waitlist BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pix_installments INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS pix_installment_plan_label TEXT NULL;

-- Seed initial cohorts (no max capacity; controlled by open/cutoff dates)
INSERT INTO public.school_cohorts (
  id, name, slug, enrollment_open_date, enrollment_cutoff_date, start_date, end_date, pix_installment_deadline, is_active, sort_order
)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Turma 1 · 2026/2027',
    'turma-1-2026-2027',
    '2026-11-14',
    '2027-02-07',
    '2026-11-29',
    '2027-08-07',
    '2027-06-10',
    true,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Turma 2 · 2027/2028',
    'turma-2-2027-2028',
    '2027-02-08',
    '2027-11-30',
    '2027-08-15',
    '2028-06-30',
    '2028-06-10',
    true,
    2
  )
ON CONFLICT (slug) DO NOTHING;

-- Seed 12 milestones for Turma 1
INSERT INTO public.schedule_items (
  id, cohort_id, date_label, start_date, end_date, title, description, highlight, status_override, sort_order, is_active
)
VALUES
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', '14/11/2026', '2026-11-14', NULL, 'Lançamento no culto de sábado', 'Inscrições abertas na saída do culto', true, 'AUTO', 1, true),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111101', '29/11/2026', '2026-11-29', NULL, 'Aula inaugural (Encontro 1), das 16h às 19h · Pr. Rafa da Cunha', 'Teórica: Porque você é necessário / Porque você precisa ser um missionário · Prática: DBS (Estudo Bíblico por Descoberta)', true, 'AUTO', 2, true),
  ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111101', '13/12/2026', '2026-12-13', NULL, 'Encontro 2, das 16h às 19h · Pr. Vinícius Caetano', 'Teórica: Sou um missionário porque creio / Fazendo a coisa certa pelos motivos certos · Prática: Como dar estudo bíblico', false, 'AUTO', 3, true),
  ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101', '27/12 a 06/02/2027', '2026-12-27', '2027-02-06', 'Férias / Pausa de fim de ano', 'Recesso entre dezembro e início de fevereiro', false, 'AUTO', 4, true),
  ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101', '07/02/2027', '2027-02-07', NULL, 'Encontro 3, das 16h às 19h · Pr. Alídio e Pr. Patrick Ferreira', 'Pr. Alídio — Teoria: Abrindo a lata · Prática: Arrecadação | Pr. Patrick Ferreira — Teoria: Entendendo o que é a cultura', false, 'AUTO', 5, true),
  ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', '21/02/2027', '2027-02-21', NULL, 'Encontro 4, das 16h às 19h · Pr. Robson Meira e Pr. Rafael Cunha', 'Teórica: Vença seus estereótipos / Modelo encarnacional de contextualização (Pr. Robson Meira) · Prática: Evangelismo (Pr. Rafael Cunha)', false, 'AUTO', 6, true),
  ('22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111101', '07/03/2027', '2027-03-07', NULL, 'Encontro 5, das 16h às 19h · Dr. Pablo Canalis e Dr. Albert', 'Teórica: Saúde mental (Dr. Pablo Canalis) · Teórica: Primeiros socorros (Dr. Albert) · Prática: DBS (debates)', false, 'AUTO', 7, true),
  ('22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111101', '30/04 a 02/05', '2027-04-30', '2027-05-02', 'Retiro de comunhão e consagração', NULL, false, 'AUTO', 8, true),
  ('22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111101', '16/05/2027', '2027-05-16', NULL, 'Visita de choque cultural', 'Mesquita e comunidade árabe', false, 'AUTO', 9, true),
  ('22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111101', '12/06/2027', '2027-06-12', NULL, 'Formatura e culto de envio', NULL, true, 'AUTO', 10, true),
  ('22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111101', '19 a 29/07/2027', '2027-07-19', '2027-07-29', 'Missão Amazonas', '10 dias de serviço de barco pelas comunidades ribeirinhas', true, 'AUTO', 11, true),
  ('22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111101', '07/08/2027', '2027-08-07', NULL, 'Culto de retorno', 'Relatório, fotos e testemunhos', false, 'AUTO', 12, true)
ON CONFLICT (id) DO NOTHING;

-- Backfill existing school enrollments to Turma 1
UPDATE public.registrations
SET
  school_cohort_id = '11111111-1111-4111-8111-111111111101',
  school_cohort = 'Turma 1 · 2026/2027',
  is_school_waitlist = false
WHERE modality IN ('SCHOOL', 'BOTH')
  AND school_cohort IS NULL;

ALTER TABLE public.school_cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active cohorts" ON public.school_cohorts;
CREATE POLICY "Public read active cohorts"
  ON public.school_cohorts FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Public read active schedule items" ON public.schedule_items;
CREATE POLICY "Public read active schedule items"
  ON public.schedule_items FOR SELECT
  USING (is_active = true);
