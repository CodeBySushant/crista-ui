-- Published resource versions, their files and dependency lists are immutable.
CREATE OR REPLACE FUNCTION crista_reject_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION '% is immutable; publish a new version instead', TG_TABLE_NAME
    USING ERRCODE = 'integrity_constraint_violation';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER resource_versions_immutable BEFORE UPDATE OR DELETE ON resource_versions
  FOR EACH ROW EXECUTE FUNCTION crista_reject_mutation();
--> statement-breakpoint
CREATE TRIGGER resource_files_immutable BEFORE UPDATE OR DELETE ON resource_files
  FOR EACH ROW EXECUTE FUNCTION crista_reject_mutation();
--> statement-breakpoint
CREATE TRIGGER dependencies_immutable BEFORE UPDATE OR DELETE ON dependencies
  FOR EACH ROW EXECUTE FUNCTION crista_reject_mutation();
--> statement-breakpoint
-- Default plans. Prices are data, editable without a deploy.
INSERT INTO plans (key, name, monthly_price_cents, annual_price_cents, seat_limit, includes_pro, features) VALUES
  ('free', 'Free', 0, 0, 1, false, '["Public components","Free blocks","CLI access","Documentation"]'),
  ('pro', 'Pro', 1900, 19000, 1, true, '["Premium components","Premium blocks","Premium templates","Commercial license"]'),
  ('team', 'Team', 4900, 49000, 10, true, '["Everything in Pro","Team members","Shared licenses","Centralized billing"]')
ON CONFLICT (key) DO NOTHING;
