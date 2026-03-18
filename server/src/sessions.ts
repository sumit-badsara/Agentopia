import { randomUUID } from 'crypto';
import type { AgentSession, AgentState, WorkloadType } from './types.js';
import { PtyManager } from './pty-manager.js';

const ADJECTIVES = [
  'swift', 'calm', 'bold', 'keen', 'warm', 'cool', 'bright', 'dark',
  'quick', 'slow', 'sharp', 'soft', 'wild', 'tame', 'vast', 'tiny',
  'amber', 'coral', 'crimson', 'golden', 'jade', 'ivory', 'silver', 'azure',
  'cosmic', 'lunar', 'solar', 'stellar', 'misty', 'foggy', 'vivid', 'muted',
  'rustic', 'urban', 'silent', 'sonic', 'frozen', 'molten', 'ancient', 'modern',
];

const NOUNS = [
  'falcon', 'tiger', 'wolf', 'eagle', 'fox', 'bear', 'hawk', 'lynx',
  'river', 'ocean', 'storm', 'flame', 'frost', 'cloud', 'stone', 'ember',
  'cedar', 'maple', 'pine', 'oak', 'sage', 'moss', 'fern', 'reed',
  'comet', 'nebula', 'prism', 'spark', 'forge', 'blade', 'tower', 'vault',
  'atlas', 'nexus', 'pulse', 'drift', 'haven', 'crest', 'summit', 'grove',
];

function generateCodename(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj}-${noun}`;
}

export class SessionManager {
  private sessions = new Map<string, AgentSession>();
  public ptyManager: PtyManager;
  private onUpdate: (session: AgentSession) => void;
  private onOutput: (id: string, data: string) => void;

  constructor(
    onUpdate: (session: AgentSession) => void,
    onOutput: (id: string, data: string) => void,
  ) {
    this.ptyManager = new PtyManager();
    this.onUpdate = onUpdate;
    this.onOutput = onOutput;

    this.ptyManager.on('data', (id: string, data: string) => {
      const session = this.sessions.get(id);
      if (session) {
        session.outputBuffer.push(data);
        if (session.outputBuffer.length > 500) {
          session.outputBuffer = session.outputBuffer.slice(-500);
        }
        this.detectStateChange(session, data);
        this.onOutput(id, data);
      }
    });

    this.ptyManager.on('exit', (id: string) => {
      const session = this.sessions.get(id);
      if (session) {
        session.state = 'completed';
        session.completedAt = Date.now();
        this.onUpdate(session);
      }
    });
  }

  create(
    prompt: string,
    title: string,
    workloadType: WorkloadType = 'general',
    templateId?: string,
    cwd?: string,
  ): AgentSession {
    const id = randomUUID();

    const session: AgentSession = {
      id,
      title: title || generateCodename(),
      state: 'executing',
      workloadType,
      prompt,
      createdAt: Date.now(),
      outputBuffer: [],
      templateId,
    };

    this.sessions.set(id, session);

    // Scratch sessions (no template) — just launch claude interactively
    // Template sessions — launch claude and send the prompt once ready
    const isScratch = !templateId;
    this.ptyManager.spawn(id, prompt, cwd, true);

    if (!isScratch && prompt) {
      const waitForReady = (resolve: () => void) => {
        const handler = (_emitId: string, data: string) => {
          if (data.includes('❯') || data.includes('> ')) {
            this.ptyManager.removeListener('data', handler);
            resolve();
          }
        };
        this.ptyManager.on('data', handler);
        setTimeout(() => {
          this.ptyManager.removeListener('data', handler);
          resolve();
        }, 5000);
      };

      new Promise<void>((resolve) => waitForReady(resolve)).then(() => {
        if (this.ptyManager.has(id)) {
          this.ptyManager.write(id, prompt + '\n');
        }
      });
    }

    this.onUpdate(session);
    return session;
  }

  rename(id: string, title: string): void {
    const session = this.sessions.get(id);
    if (session) {
      session.title = title;
      this.onUpdate(session);
    }
  }

  sendInput(id: string, data: string): void {
    this.ptyManager.write(id, data);
  }

  sendAction(id: string, action: 'implement' | 'correct', payload?: string): void {
    const session = this.sessions.get(id);
    if (!session) return;

    if (action === 'implement') {
      this.ptyManager.write(id, 'Yes, go ahead and implement this plan.\n');
      session.state = 'executing';
      this.onUpdate(session);
    } else if (action === 'correct' && payload) {
      this.ptyManager.write(id, payload + '\n');
    }
  }

  kill(id: string): void {
    this.ptyManager.kill(id);
    const session = this.sessions.get(id);
    if (session) {
      session.state = 'completed';
      session.completedAt = Date.now();
      this.onUpdate(session);
    }
  }

  remove(id: string): void {
    this.ptyManager.kill(id);
    this.sessions.delete(id);
  }

  get(id: string): AgentSession | undefined {
    return this.sessions.get(id);
  }

  getAll(): AgentSession[] {
    return Array.from(this.sessions.values());
  }

  getOutputBuffer(id: string): string[] {
    const session = this.sessions.get(id);
    return session?.outputBuffer || [];
  }

  private detectStateChange(session: AgentSession, data: string): void {
    if (session.state === 'completed') return;

    const lowerData = data.toLowerCase();

    // Detect waiting for input (Claude prompt patterns)
    if (data.includes('❯') || lowerData.includes('would you like')) {
      const prevState = session.state;
      session.state = 'waiting';
      if (prevState !== 'waiting') {
        this.onUpdate(session);
      }
    }
    // Detect executing (Claude is working)
    else if (
      lowerData.includes('reading') ||
      lowerData.includes('writing') ||
      lowerData.includes('editing') ||
      lowerData.includes('running') ||
      lowerData.includes('thinking')
    ) {
      if (session.state === 'waiting') {
        session.state = 'executing';
        this.onUpdate(session);
      }
    }
  }

}
