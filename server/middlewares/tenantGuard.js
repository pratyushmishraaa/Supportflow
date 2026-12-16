import Membership from '../models/Membership.js';
import ApiError from '../utils/ApiError.js';
import { MEMBERSHIP_STATUS } from '../config/constants.js';

/**
 * Verifies the requesting user is an active member of the organization
 * identified by req.params.orgId. Attaches membership to req.membership.
 * Must be used after authenticate middleware.
 */
const tenantGuard = async (req, res, next) => {
  try {
    const organizationId =
      req.params.orgId ??
      req.body.organizationId ??
      req.query.organizationId;
    if (!organizationId) return next(new ApiError(400, 'Organization context missing'));

    const membership = await Membership.findOne({
      organizationId,
      userId: req.user._id,
      status: MEMBERSHIP_STATUS.ACTIVE,
    });

    if (!membership) {
      return next(new ApiError(403, 'You are not a member of this organization'));
    }

    req.membership = membership;
    req.organizationId = organizationId;
    next();
  } catch (err) {
    next(err);
  }
};

export default tenantGuard;
