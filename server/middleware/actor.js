// Simple identity for the demo: the UI sends who is acting via headers.
// A production build would replace this with JWT authentication.
const ROLES = ['admin', 'hospital', 'patient', 'auditor'];

export function actor(req, _res, next) {
  const role = String(req.get('x-actor-role') || 'admin').toLowerCase();
  req.actor = {
    name: String(req.get('x-actor-name') || 'Consortium Admin').slice(0, 60),
    role: ROLES.includes(role) ? role : 'admin',
  };
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (roles.includes(req.actor.role)) return next();
    return res.status(403).json({ error: `This action needs one of these roles: ${roles.join(', ')}. You are signed in as ${req.actor.role}.` });
  };
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
