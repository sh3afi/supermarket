import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { TaskController } from './task.controller';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '@supermarket/shared';

const router = Router();

router.use(authenticate);

router.get('/', authorize('tasks.read'), TaskController.list);
router.get('/:id', authorize('tasks.read'), TaskController.getById);
router.post('/', authorize('tasks.create'), validate(createTaskSchema), TaskController.create);
router.put('/:id/status', authorize('tasks.update.status'), validate(updateTaskStatusSchema), TaskController.updateStatus);
router.put('/:id', authorize('tasks.create'), validate(updateTaskSchema), TaskController.update);
router.delete('/:id', authorize('tasks.create'), TaskController.delete);

export default router;
