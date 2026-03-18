import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readdirSync, statSync } from 'fs';
import { homedir } from 'os';
import { SessionManager } from './sessions.js';
import { TemplateManager } from './templates.js';
import { createSessionRoutes } from './routes/sessions.js';
import { createTemplateRoutes } from './routes/templates.js';
import type { WSMessageToServer, WSMessageToClient } from './types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3001', 10);

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server });

// Track connected clients
const clients = new Set<WebSocket>();

function broadcast(message: WSMessageToClient) {
  const data = JSON.stringify(message);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  }
}

// Initialize managers
const sessionManager = new SessionManager(
  (session) => {
    broadcast({ type: 'session:updated', session: { id: session.id, state: session.state, completedAt: session.completedAt } });
  },
  (id, data) => {
    broadcast({ type: 'session:output', id, data });
  },
);

const builtinTemplatesDir = join(__dirname, '..', 'templates');
const userTemplatesDir = join(process.env.HOME || '~', '.agentopia', 'templates');
const templateManager = new TemplateManager(builtinTemplatesDir, userTemplatesDir);

// REST routes
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/sessions', createSessionRoutes(sessionManager));
app.use('/api/templates', createTemplateRoutes(templateManager));

// Directory browser endpoint
app.get('/api/browse', (req, res) => {
  const requestedPath = (req.query.path as string) || homedir();
  try {
    const entries = readdirSync(requestedPath, { withFileTypes: true });
    const dirs = entries
      .filter((e) => {
        if (!e.isDirectory()) return false;
        if (e.name.startsWith('.')) return false;
        // Check accessible
        try {
          statSync(join(requestedPath, e.name));
          return true;
        } catch {
          return false;
        }
      })
      .map((e) => ({
        name: e.name,
        path: join(requestedPath, e.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    res.json({ current: requestedPath, parent: dirname(requestedPath), dirs });
  } catch {
    res.status(400).json({ error: 'Cannot read directory', current: requestedPath, parent: dirname(requestedPath), dirs: [] });
  }
});

// WebSocket handling
wss.on('connection', (ws) => {
  clients.add(ws);

  // Send current state + replay output buffers so reconnecting clients see history
  const sessions = sessionManager.getAll();
  ws.send(JSON.stringify({ type: 'sessions', sessions } satisfies WSMessageToClient));

  for (const session of sessions) {
    const buffer = sessionManager.getOutputBuffer(session.id);
    if (buffer.length > 0) {
      ws.send(JSON.stringify({ type: 'session:output:replay', id: session.id, data: buffer } satisfies WSMessageToClient));
    }
  }

  ws.on('message', (raw) => {
    try {
      const msg: WSMessageToServer = JSON.parse(raw.toString());

      switch (msg.type) {
        case 'session:create': {
          try {
            const session = sessionManager.create(
              msg.prompt,
              msg.title,
              msg.workloadType || 'general',
              msg.templateId,
              msg.cwd,
            );
            broadcast({ type: 'session:created', session });
          } catch (spawnErr) {
            console.error('Failed to spawn agent:', spawnErr);
            ws.send(JSON.stringify({ type: 'error', message: `Failed to spawn agent: ${spawnErr}` }));
          }
          break;
        }
        case 'session:input': {
          sessionManager.sendInput(msg.id, msg.data);
          break;
        }
        case 'session:kill': {
          sessionManager.kill(msg.id);
          break;
        }
        case 'session:rename': {
          sessionManager.rename(msg.id, msg.title);
          break;
        }
        case 'session:action': {
          sessionManager.sendAction(msg.id, msg.action, msg.payload);
          break;
        }
      }
    } catch (err) {
      console.error('Invalid WS message:', err);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
  });
});

server.listen(PORT, () => {
  console.log(`Agentopia server running on http://localhost:${PORT}`);
  console.log(`WebSocket available on ws://localhost:${PORT}`);
});
