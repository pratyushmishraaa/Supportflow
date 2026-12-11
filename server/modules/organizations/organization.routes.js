import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import { ROLES } from '../../config/constants.js';
import {
  createOrganization,
  getOrganization,
  updateOrganization,
  listMembers,
  inviteMember,
  removeMember,
} from './organization.controller.js';

const router = Router();

router.post('/', authenticate, createOrganization);
router.get('/:orgId', authenticate, tenantGuard, getOrganization);
router.patch('/:orgId', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), updateOrganization);
router.get('/:orgId/members', authenticate, tenantGuard, listMembers);
router.post('/:orgId/invitations', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), inviteMember);
router.delete('/:orgId/members/:userId', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), removeMember);

export default router;
