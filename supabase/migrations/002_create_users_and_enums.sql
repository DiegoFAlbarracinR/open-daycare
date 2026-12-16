-- Create enums for user roles and status
CREATE TYPE user_role AS ENUM ('staff', 'parent', 'admin');
CREATE TYPE user_status AS ENUM ('pending', 'active');

-- Create users table
CREATE TABLE users (
  id                      uuid PRIMARY KEY,                    -- FK → auth.users(id) ON DELETE CASCADE
  daycare_id              uuid NOT NULL REFERENCES daycares(id),
  role                    user_role NOT NULL,
  status                  user_status NOT NULL DEFAULT 'active',
  full_name               text NOT NULL,
  avatar_url              text,
  notify_on_post          boolean NOT NULL DEFAULT true,
  daily_summary_enabled   boolean NOT NULL DEFAULT true,
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now()
);

-- FK to auth.users
ALTER TABLE users
  ADD CONSTRAINT users_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS policy: full access for authenticated users
CREATE POLICY "authenticated_full_access_users"
  ON users
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Trigger to auto-update updated_at
CREATE TRIGGER set_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
