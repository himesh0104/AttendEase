const rbac = (requiredPermission) => {
  return (req, res, next) => {
    // Basic fallback for now if no real permissions exist
    if (req.user && req.user.role === 'ADMIN') {
      return next();
    }
    return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions' });
  };
};

module.exports = { rbac };
