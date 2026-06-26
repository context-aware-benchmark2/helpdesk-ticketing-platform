const ROLE_PERMISSIONS = {
  agent: ['tickets:read', 'tickets:comment'],
  supervisor: ['tickets:read', 'tickets:comment', 'tickets:force-close', 'tickets:escalate', 'reports:read'],
  admin: [
    'tickets:read', 'tickets:comment', 'tickets:force-close', 'tickets:escalate',
    'reports:read', 'tickets:export', 'agents:create', 'agents:suspend',
    'teams:manage', 'settings:manage'
  ]
};

function permissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.agent;
}

module.exports = { ROLE_PERMISSIONS, permissionsForRole };
