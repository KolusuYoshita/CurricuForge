import { Request, Response, NextFunction } from 'express';
import { ActivityLog } from '../models/ActivityLog';
import { AuthRequest } from '../types';

export const logActivity = (action: string) =>
  async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    if (req.user) {
      ActivityLog.create({
        userId: req.user._id,
        action,
        ip: req.ip,
        timestamp: new Date(),
      }).catch(() => {});
    }
    next();
  };
