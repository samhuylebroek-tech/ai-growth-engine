-- PROPOSED migration 0103
-- 0103: verified competitor facts must come from a page snapshot of the same competitor, and their content is
-- immutable afterwards (only review_status may change). Closes hand-entered or edited "verified" facts.
CREATE OR REPLACE FUNCTION public.competitor_observation_integrity()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.kind, NEW.statement, NEW.source_url, NEW.snapshot_id, NEW.competitor_id,
       NEW.observed_at) IS DISTINCT FROM (OLD.kind, OLD.statement, OLD.source_url, OLD.snapshot_id,
       OLD.competitor_id, OLD.observed_at) AND OLD.kind = 'verified_fact' THEN
    RAISE EXCEPTION 'verified competitor facts cannot be edited';
  END IF;
  IF NEW.kind = 'verified_fact' AND NOT EXISTS (
       SELECT 1 FROM public.competitor_snapshots s
       WHERE s.id = NEW.snapshot_id AND s.competitor_id = NEW.competitor_id AND s.workspace_id = NEW.workspace_id) THEN
    RAISE EXCEPTION 'a verified competitor fact needs a page snapshot of the same competitor';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.competitor_observation_integrity() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS competitor_observation_integrity ON public.competitor_observations;
CREATE TRIGGER competitor_observation_integrity BEFORE INSERT OR UPDATE ON public.competitor_observations
  FOR EACH ROW EXECUTE FUNCTION public.competitor_observation_integrity();
