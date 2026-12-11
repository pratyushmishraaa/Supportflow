import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import { ROLES } from '../../config/constants.js';
import { getOverview, getTicketMetrics, getAgentMetrics, getSlaStats } from './analytics.controller.js';

const router = Router();

const adminOnly = [authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN, ROLES.SUPER_ADMIN)];

router.get('/overview', ...adminOnly, getOverview);
router.get('/tickets', ...adminOnly, getTicketMetrics);
router.get('/agents', ...adminOnly, getAgentMetrics);
router.get('/sla', ...adminOnly, getSlaStats);

export default router;
