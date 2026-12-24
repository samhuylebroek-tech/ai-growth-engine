-- Covering indexes for the foreign keys added by 0097 and 0102; no access rule changes.
create index if not exists integration_webhooks_workspace_idx on public.integration_webhooks (workspace_id);
create index if not exists integration_webhooks_org_idx on public.integration_webhooks (org_id);
create index if not exists integration_webhooks_metric_idx on public.integration_webhooks (metric_id, org_id, workspace_id);
create index if not exists privacy_request_events_request_idx on public.privacy_request_events (request_id);