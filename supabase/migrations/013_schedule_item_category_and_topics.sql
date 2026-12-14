-- Migration 013: Schedule item category (CLASS, BREAK, EVENT) and content topics

ALTER TABLE public.schedule_items
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'CLASS'
    CHECK (category IN ('CLASS', 'BREAK', 'EVENT')),
  ADD COLUMN IF NOT EXISTS topics TEXT[] NOT NULL DEFAULT '{}';

-- Backfill categories for existing seeded items
UPDATE public.schedule_items
SET category = 'BREAK',
    topics = '{}'
WHERE id = '22222222-2222-4222-8222-222222222204'
   OR title ILIKE '%férias%'
   OR title ILIKE '%ferias%'
   OR title ILIKE '%recesso%'
   OR title ILIKE '%folga%';

UPDATE public.schedule_items
SET category = 'EVENT',
    topics = '{}'
WHERE id IN (
  '22222222-2222-4222-8222-222222222201',
  '22222222-2222-4222-8222-222222222208',
  '22222222-2222-4222-8222-222222222209',
  '22222222-2222-4222-8222-222222222210',
  '22222222-2222-4222-8222-222222222211',
  '22222222-2222-4222-8222-222222222212'
);

UPDATE public.schedule_items
SET category = 'CLASS',
    topics = ARRAY[
      'Chamado e propósito missionário',
      'Estudo bíblico por descoberta (DBS)'
    ]
WHERE id = '22222222-2222-4222-8222-222222222202';

UPDATE public.schedule_items
SET category = 'CLASS',
    topics = ARRAY[
      'Identidade e motivação missionária',
      'Como dar estudo bíblico'
    ]
WHERE id = '22222222-2222-4222-8222-222222222203';

UPDATE public.schedule_items
SET category = 'CLASS',
    topics = ARRAY[
      'Arrecadação e preparo prático',
      'Cultura e contextualização'
    ]
WHERE id = '22222222-2222-4222-8222-222222222205';

UPDATE public.schedule_items
SET category = 'CLASS',
    topics = ARRAY[
      'Vencendo estereótipos e modelo encarnacional',
      'Evangelismo'
    ]
WHERE id = '22222222-2222-4222-8222-222222222206';

UPDATE public.schedule_items
SET category = 'CLASS',
    topics = ARRAY[
      'Saúde mental',
      'Primeiros socorros',
      'DBS (debates)'
    ]
WHERE id = '22222222-2222-4222-8222-222222222207';
