-- Helpers used by RLS policies live here, outside the schemas the Data API exposes.
create schema if not exists private;
grant usage on schema private to authenticated;
