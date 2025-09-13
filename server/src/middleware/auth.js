import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET not set, using default. Please set JWT_SECRET in .env for production.');
}

export function signToken(payload){
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

export function requireAuth(req, res, next){
  const h = req.headers['authorization'] || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

export function requireAdmin(req, res, next){
  const authNext = (err) => {
    if (err) return next(err);
    if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    next();
  };
  requireAuth(req, res, authNext);
}

export function requireLeaderOrAdmin(req, res, next){
  const authNext = (err) => {
    if (err) return next(err);
    if (!['admin', 'leader'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
  requireAuth(req, res, authNext);
}


export function requireTechnicianOrSupervisorOrAdmin(req, res, next){
  const authNext = (err) => {
    if (err) return next(err);
    if (!['admin', 'supervisor', 'teknisi'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
  requireAuth(req, res, authNext);
}

export function requireSupervisorOrAdmin(req, res, next){
  const authNext = (err) => {
    if (err) return next(err);
    if (!['admin', 'supervisor'].includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
  requireAuth(req, res, authNext);
}

