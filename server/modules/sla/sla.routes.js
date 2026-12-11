import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import { ROLES } from '../../config/constants.js';
import { listPolicies, upsertPolicy } from './sla.controller.js';

const router = Router();

router.get('/:orgId/policies', authenticate, tenantGuard, listPolicies);
router.put('/:orgId/policies', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), upsertPolicy);

export default router;
