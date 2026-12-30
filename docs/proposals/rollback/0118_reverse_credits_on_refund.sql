-- Rollback for 0118: refunds and disputes no longer take credits back. Credits already removed stay removed
-- (ledger rows with ref 'stripe_reversal:<charge>'); correct them through the control center if needed.
DROP FUNCTION IF EXISTS public.apply_stripe_payment_reversal(text,text,text,text,text,bigint,bigint);
