import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { ProductController } from './product.controller';

const router = Router();

router.use(authenticate);

router.get('/', authorize('products.read'), ProductController.list);
router.get('/barcode/:barcode', authorize('products.read'), ProductController.getByBarcode);
router.post('/transactions', authorize('pos.sell'), ProductController.createTransaction);

export default router;
