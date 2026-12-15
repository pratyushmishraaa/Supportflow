import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import { ROLES } from '../../config/constants.js';
import { upsertPolicySchema } from './sla.validation.js';
import { listPolicies, upsertPolicy } from './sla.controller.js';

const router = Router();

router.get('/:orgId/policies', authenticate, tenantGuard, listPolicies);
router.put('/:orgId/policies', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), validate(upsertPolicySchema), upsertPolicy);

export default router;
