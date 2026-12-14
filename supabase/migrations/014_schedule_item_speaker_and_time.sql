-- Migration 014: Schedule item speaker and time_label

ALTER TABLE public.schedule_items
  ADD COLUMN IF NOT EXISTS speaker TEXT,
  ADD COLUMN IF NOT EXISTS time_label TEXT;

-- Backfill speaker and time_label for seeded classes
UPDATE public.schedule_items
SET title = 'Aula inaugural (Encontro 1)',
    speaker = 'Pr. Rafa da Cunha',
    time_label = '16h às 19h'
WHERE id = '22222222-2222-4222-8222-222222222202';

UPDATE public.schedule_items
SET title = 'Encontro 2',
    speaker = 'Pr. Vinícius Caetano',
    time_label = '16h às 19h'
WHERE id = '22222222-2222-4222-8222-222222222203';

UPDATE public.schedule_items
SET title = 'Encontro 3',
    speaker = 'Pr. Alídio e Pr. Patrick Ferreira',
    time_label = '16h às 19h'
WHERE id = '22222222-2222-4222-8222-222222222205';

UPDATE public.schedule_items
SET title = 'Encontro 4',
    speaker = 'Pr. Robson Meira e Pr. Rafael Cunha',
    time_label = '16h às 19h'
WHERE id = '22222222-2222-4222-8222-222222222206';

UPDATE public.schedule_items
SET title = 'Encontro 5',
    speaker = 'Dr. Pablo Canalis e Dr. Albert',
    time_label = '16h às 19h'
WHERE id = '22222222-2222-4222-8222-222222222207';
