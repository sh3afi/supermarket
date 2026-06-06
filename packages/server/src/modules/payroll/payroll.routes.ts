import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { PayrollController } from './payroll.controller';

const router = Router();

router.use(authenticate);

router.get('/', authorize('payroll.read'), PayrollController.list);
router.post('/generate', authorize('payroll.create'), PayrollController.generate);
router.post('/:id/approve', authorize('payroll.approve'), PayrollController.approve);

export default router;
