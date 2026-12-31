-- Rollback 0103: restores hand-entered verified facts (reopens the finding).
DROP TRIGGER IF EXISTS competitor_observation_integrity ON public.competitor_observations;
DROP FUNCTION IF EXISTS public.competitor_observation_integrity();
