import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';
import { getStats } from '../services/appService.js';

// 관리 대시보드 집계 (JWT)
export const statsRouter = Router();

statsRouter.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await getStats());
  })
);
