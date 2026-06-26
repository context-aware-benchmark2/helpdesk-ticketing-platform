const { verifyToken } = require('../config/auth');

function authenticate(req, res, next) {
  const token = req.cookies && req.cookies.token;
  const wantsJson = req.path.startsWith('/api') || req.headers.accept === 'application/json';
  if (!token) {
    if (wantsJson) return res.status(401).json({ error: 'Unauthorized' });
    return res.redirect('/login');
  }
  try {
    const payload = verifyToken(token);
    req.user = {
      id: Number(payload.sub),
      email: payload.email,
      name: payload.name,
      role: payload.role,
      teamId: payload.teamId,
      permissions: payload.permissions || []
    };
    req.auth = { payload, token };
    return next();
  } catch (err) {
    if (wantsJson) return res.status(401).json({ error: 'Unauthorized' });
    return res.redirect('/login');
  }
}

function requireRole(...roles) {
  return function (req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    return next();
  };
}

function ensureAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  return next();
}

module.exports = { authenticate, requireRole, ensureAdmin };
