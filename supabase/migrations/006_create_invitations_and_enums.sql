-- 006_create_invitations_and_enums.sql

-- Enums para invitaciones y relaciones
CREATE TYPE relationship_type AS ENUM ('father', 'mother', 'guardian');
CREATE TYPE invitation_status AS ENUM ('pending', 'accepted', 'expired', 'cancelled');

-- Tabla invitations
CREATE TABLE invitations (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id     uuid NOT NULL REFERENCES children(id),
  invited_by   uuid NOT NULL REFERENCES users(id),
  full_name    text NOT NULL,
  email        text NOT NULL,
  relationship relationship_type NOT NULL,
  code         text UNIQUE NOT NULL,
  status       invitation_status NOT NULL DEFAULT 'pending',
  expires_at   timestamptz NOT NULL,
  accepted_at  timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Índice para búsquedas por código
CREATE INDEX idx_invitations_code ON invitations(code);

-- RLS habilitado
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Policies para usuarios autenticados
-- Staff puede INSERT invitaciones
CREATE POLICY "staff can insert invitations"
  ON invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'staff'
    )
  );

-- Staff puede SELECT invitaciones
CREATE POLICY "staff can view invitations"
  ON invitations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'staff'
    )
  );

-- Cualquiera puede SELECT su invitación por código (para la página de activación)
CREATE POLICY "anyone can view invitation by code"
  ON invitations
  FOR SELECT
  TO anon, authenticated
  USING (true);
