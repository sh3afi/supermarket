import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { ShiftController } from './shift.controller';
import { createShiftSchema, assignShiftSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

router.get('/', authorize('shifts.read'), ShiftController.listShifts);
router.post('/', authorize('shifts.create'), validate(createShiftSchema), ShiftController.createShift);
router.get('/assignments', authorize('shifts.read'), ShiftController.getAssignments);
router.post('/assignments', authorize('shifts.assign'), validate(assignShiftSchema), ShiftController.assign);
router.delete('/assignments/:id', authorize('shifts.assign'), ShiftController.removeAssignment);

export default router;
