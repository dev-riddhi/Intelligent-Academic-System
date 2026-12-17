-- For databases with the legacy class-based timetable and newer batch tables.
-- Keep the old columns so existing class references are preserved.
BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.timetables
  ADD COLUMN IF NOT EXISTS batch_id uuid
    CONSTRAINT timetables_batch_id_batches_id_fk REFERENCES public.batches(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS semester_id uuid
    CONSTRAINT timetables_semester_id_semesters_id_fk REFERENCES public.semesters(id) ON DELETE CASCADE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.timetables WHERE batch_id IS NULL OR semester_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Map existing timetable sessions to batches and semesters before applying this repair.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'timetables' AND column_name = 'class_id'
  ) THEN
    ALTER TABLE public.timetables ALTER COLUMN class_id DROP NOT NULL;
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'timetables' AND column_name = 'academic_year_id'
  ) THEN
    ALTER TABLE public.timetables ALTER COLUMN academic_year_id DROP NOT NULL;
  END IF;
END $$;

ALTER TABLE public.timetables
  ALTER COLUMN batch_id SET NOT NULL,
  ALTER COLUMN semester_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS timetables_batch_semester_day_idx
  ON public.timetables (batch_id, semester_id, day_of_week);
CREATE INDEX IF NOT EXISTS timetables_semester_id_idx ON public.timetables (semester_id);
COMMIT;
