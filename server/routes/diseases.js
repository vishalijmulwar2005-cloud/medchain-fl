import { Router } from 'express';
import { DISEASES, MEASURES } from '../fl/diseases.js';

const router = Router();
router.get('/', (_req, res) => res.json({ diseases: DISEASES, measures: MEASURES }));
export default router;
