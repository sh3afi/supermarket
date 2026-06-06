import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { POSController } from './pos.controller';
import { openShiftSchema, closeShiftSchema, cashDropSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

// Shift management
router.post('/shift/open', authorize('pos.open'), validate(openShiftSchema), POSController.openShift);
router.put('/shift/:id/close', authorize('pos.close'), validate(closeShiftSchema), POSController.closeShift);
router.get('/shift/current', authorize('pos.open'), POSController.getCurrentShift);
router.get('/shift/history', authorize('pos.open'), POSController.getHistory);

// Reconciliation
router.get('/reconciliation/:shiftId', authorize('pos.close'), POSController.getReconciliation);
router.get('/reconciliation/report/deficit-surplus', authorize('reports.read'), POSController.getDeficitSurplusReport);

// Cash Drop
router.post('/cash-drop', authorize('pos.cashdrop.create'), validate(cashDropSchema), POSController.createCashDrop);
router.get('/cash-drop/:shiftId', authorize('pos.open'), POSController.getCashDrops);

export default router;
