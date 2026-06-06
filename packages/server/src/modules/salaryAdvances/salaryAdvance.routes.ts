import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { SalaryAdvanceController } from './salaryAdvance.controller';
import { createSalaryAdvanceSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

router.get('/', authorize('payroll.read'), SalaryAdvanceController.list);
router.get('/:id', authorize('payroll.read'), SalaryAdvanceController.getById);
router.get('/employee/:employeeId', authorize('payroll.read'), SalaryAdvanceController.getByEmployee);
router.post('/', authorize('payroll.create'), validate(createSalaryAdvanceSchema), SalaryAdvanceController.create);
router.delete('/:id', authorize('payroll.create'), SalaryAdvanceController.delete);

export default router;
