import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { EmployeeController } from './employee.controller';
import { createEmployeeSchema, updateEmployeeSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

router.get('/', authorize('employees.read'), EmployeeController.list);
router.get('/:id', authorize('employees.read'), EmployeeController.getById);
router.post('/', authorize('employees.create'), validate(createEmployeeSchema), EmployeeController.create);
router.put('/:id', authorize('employees.update'), validate(updateEmployeeSchema), EmployeeController.update);
router.delete('/:id', authorize('employees.delete'), EmployeeController.delete);

export default router;
