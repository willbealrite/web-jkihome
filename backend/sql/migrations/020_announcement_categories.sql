-- =====================================================
-- Migration: 020_announcement_categories
-- Project: JKI Home Church
-- Description: Consolidate announcement categories
-- =====================================================

BEGIN;

UPDATE public.announcement_categories
SET
    name = 'Services Info',
    slug = 'services-info'
WHERE slug = 'worship-info';

DELETE FROM public.announcement_categories
WHERE slug IN ('community', 'event', 'general');

INSERT INTO public.schema_migrations (migration_name)
VALUES ('020_announcement_categories');

COMMIT;
