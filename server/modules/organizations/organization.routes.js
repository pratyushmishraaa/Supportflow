import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import validate from '../../middlewares/validate.js';
import { ROLES } from '../../config/constants.js';
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  inviteMemberSchema,
} from './organization.validation.js';
import {
  listMyOrganizations,
  createOrganization,
  getOrganization,
  updateOrganization,
  listMembers,
  inviteMember,
  removeMember,
} from './organization.controller.js';

const router = Router();

router.get('/mine', authenticate, listMyOrganizations);
router.post('/', authenticate, validate(createOrganizationSchema), createOrganization);
router.get('/:orgId', authenticate, tenantGuard, getOrganization);
router.patch('/:orgId', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), validate(updateOrganizationSchema), updateOrganization);
router.get('/:orgId/members', authenticate, tenantGuard, listMembers);
router.post('/:orgId/invitations', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), validate(inviteMemberSchema), inviteMember);
router.delete('/:orgId/members/:userId', authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN), removeMember);

export default router;
