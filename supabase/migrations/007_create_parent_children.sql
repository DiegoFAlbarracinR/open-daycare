-- 007_create_parent_children.sql

-- Tabla parent_children: vincula padres con sus hijos
CREATE TABLE parent_children (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id    uuid NOT NULL REFERENCES users(id),
  child_id     uuid NOT NULL REFERENCES children(id),
  relationship relationship_type NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent_id, child_id)
);

-- RLS habilitado
ALTER TABLE parent_children ENABLE ROW LEVEL SECURITY;

-- Staff puede INSERT relaciones (al aceptar una invitación, el servidor lo hace en nombre del sistema)
CREATE POLICY "staff can insert parent_children"
  ON parent_children
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'staff'
    )
  );

-- Los padres pueden ver sus propias relaciones
CREATE POLICY "parents can view own parent_children"
  ON parent_children
  FOR SELECT
  TO authenticated
  USING (parent_id = auth.uid());

-- Staff puede ver todas las relaciones
CREATE POLICY "staff can view parent_children"
  ON parent_children
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid() AND users.role = 'staff'
    )
  );
