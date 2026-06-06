import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { AttendanceController } from './attendance.controller';
import { clockSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

router.post('/clock', authorize('attendance.clock'), validate(clockSchema), AttendanceController.clock);
router.get('/', authorize('attendance.read'), AttendanceController.list);
router.get('/today', authorize('attendance.read'), AttendanceController.getTodayLog);

export default router;
