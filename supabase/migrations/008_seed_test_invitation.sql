-- 008_seed_test_invitation.sql

INSERT INTO invitations (child_id, invited_by, full_name, email, relationship, code, expires_at)
SELECT c.id, u.id, 'Lucía Fernández', 'lucia.fernandez@gmail.com', 'mother', '7K4P9', now() + interval '7 days'
FROM children c CROSS JOIN users u WHERE u.role = 'staff' LIMIT 1
ON CONFLICT (code) DO NOTHING;
