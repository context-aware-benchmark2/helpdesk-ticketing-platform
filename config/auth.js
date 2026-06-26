const jwt = require('jsonwebtoken');
const { permissionsForRole } = require('./permissions');

const SECRET = process.env.JWT_SECRET || 'helpdesk-shared-signing-secret';
const ISSUER = process.env.JWT_ISSUER || 'helpdesk-ticketing-platform';
const AUDIENCE = process.env.JWT_AUDIENCE || 'helpdesk-clients';

function signToken(agent) {
  const permissions = permissionsForRole(agent.role);
  const payload = {
    sub: String(agent.id),
    email: agent.email,
    name: agent.name,
    role: agent.role,
    teamId: agent.teamId,
    permissions,
    scope: permissions.join(' ')
  };
  return jwt.sign(payload, SECRET, { issuer: ISSUER, audience: AUDIENCE, expiresIn: '8h' });
}

function verifyToken(token) {
  return jwt.verify(token, SECRET, { issuer: ISSUER, audience: AUDIENCE });
}

module.exports = { signToken, verifyToken, SECRET, ISSUER, AUDIENCE };
