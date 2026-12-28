import { Router } from 'express';
import authenticate from '../../middlewares/authenticate.js';
import tenantGuard from '../../middlewares/tenantGuard.js';
import authorize from '../../middlewares/authorize.js';
import { ROLES } from '../../config/constants.js';
import { getOverview, getTicketMetrics, getAgentMetrics, getSlaStats } from './analytics.controller.js';

const router = Router();

const staffOnly = [authenticate, tenantGuard, authorize(ROLES.ORG_ADMIN, ROLES.AGENT, ROLES.SUPER_ADMIN)];

router.get('/overview', ...staffOnly, getOverview);
router.get('/tickets', ...staffOnly, getTicketMetrics);
router.get('/agents', ...staffOnly, getAgentMetrics);
router.get('/sla', ...staffOnly, getSlaStats);

export default router;
