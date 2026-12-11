import ApiError from '../utils/ApiError.js';

/**
 * Restricts access to users with one of the given roles.
 * Must be used after authenticate middleware.
 * Usage: authorize('org_admin', 'agent')
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Not authenticated'));

    const userRole = req.membership?.role ?? req.user.role;
    if (!allowedRoles.includes(userRole)) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }
    next();
  };
};

export default authorize;
