
import { Router } from 'express';

const router = Router();

router.get('/status', (req, res) => {
  res.json({
    status: 'operational',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      database: 'healthy',
      sync: 'healthy',
      pos: 'connected'
    }
  });
});

export default router;
