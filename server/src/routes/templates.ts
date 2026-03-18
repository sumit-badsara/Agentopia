import { Router } from 'express';
import type { TemplateManager } from '../templates.js';

export function createTemplateRoutes(templateManager: TemplateManager): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(templateManager.getAll());
  });

  router.get('/:id', (req, res) => {
    const template = templateManager.get(req.params.id);
    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }
    res.json(template);
  });

  router.post('/', (req, res) => {
    const { name, description, type, variables, prompt } = req.body;
    if (!name || !prompt) {
      res.status(400).json({ error: 'name and prompt are required' });
      return;
    }
    const template = templateManager.create({
      name,
      description: description || '',
      type: type || 'general',
      variables: variables || [],
      prompt,
    });
    res.status(201).json(template);
  });

  return router;
}
