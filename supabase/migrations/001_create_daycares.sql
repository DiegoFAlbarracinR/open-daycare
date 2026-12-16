-- Create daycares table
CREATE TABLE daycares (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE daycares ENABLE ROW LEVEL SECURITY;

-- RLS policy: full access for authenticated users
CREATE POLICY "authenticated_full_access_daycares"
  ON daycares
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Trigger function to update updated_at on every UPDATE
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER set_daycares_updated_at
  BEFORE UPDATE ON daycares
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Seed data: 5 example daycares with fixed UUIDs
INSERT INTO daycares (id, name, created_at, updated_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Guardería Sala Soles', now(), now()),
  ('00000000-0000-0000-0000-000000000002', 'Guardería Lunas', now(), now()),
  ('00000000-0000-0000-0000-000000000003', 'Guardería Estrellitas', now(), now()),
  ('00000000-0000-0000-0000-000000000004', 'Guardería Arcoíris', now(), now()),
  ('00000000-0000-0000-0000-000000000005', 'Guardería Semillitas', now(), now());
