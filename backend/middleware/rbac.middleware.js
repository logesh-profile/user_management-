// Usage: authorizeRoles('admin', 'moderator')
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'No role assigned' });
    }

    const userRole = req.user.role.name;

    if (!roles.includes(userRole)) {
      return res.status(403).json({
        message: `Role '${userRole}' is not authorized to access this route`,
      });
    }

    next();
  };
};

// Usage: authorizePermissions('delete:users')
const authorizePermissions = (...permissions) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: 'No role assigned' });
    }

    const userPermissions = req.user.role.permissions || [];
    const hasPermission = permissions.every((p) => userPermissions.includes(p));

    if (!hasPermission) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

module.exports = { authorizeRoles, authorizePermissions };
