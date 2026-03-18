import { Router } from 'express';
import type { SessionManager } from '../sessions.js';

export function createSessionRoutes(sessionManager: SessionManager): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(sessionManager.getAll());
  });

  router.get('/:id', (req, res) => {
    const session = sessionManager.get(req.params.id);
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    res.json(session);
  });

  router.delete('/:id', (req, res) => {
    sessionManager.remove(req.params.id);
    res.json({ ok: true });
  });

  return router;
}
