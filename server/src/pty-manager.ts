import * as pty from 'node-pty';
import { EventEmitter } from 'events';

export interface PtyProcess {
  id: string;
  ptyProcess: pty.IPty;
  outputBuffer: string[];
}

const MAX_BUFFER_LINES = 500;

export class PtyManager extends EventEmitter {
  private processes = new Map<string, PtyProcess>();

  spawn(id: string, prompt: string, cwd?: string, interactive: boolean = true): PtyProcess {
    const workingDir = cwd || process.cwd();
    const shell = process.env.SHELL || '/bin/zsh';

    // Interactive mode: launch claude without -p so it stays alive
    // One-shot mode: use -p for fire-and-forget tasks
    let claudeCmd: string;
    if (interactive) {
      claudeCmd = 'claude --dangerously-skip-permissions';
    } else {
      const escapedPrompt = prompt.replace(/'/g, "'\\''");
      claudeCmd = `claude --dangerously-skip-permissions -p '${escapedPrompt}'`;
    }

    console.log(`[PTY ${id.slice(0, 8)}] Spawning (${interactive ? 'interactive' : 'one-shot'}): ${claudeCmd.slice(0, 80)}`);
    console.log(`[PTY ${id.slice(0, 8)}] CWD: ${workingDir}`);

    // Spawn through the user's shell so PATH is inherited
    const ptyProcess = pty.spawn(shell, ['-l', '-c', claudeCmd], {
      name: 'xterm-256color',
      cols: 120,
      rows: 30,
      cwd: workingDir,
      env: {
        ...process.env,
        TERM: 'xterm-256color',
      },
    });

    const proc: PtyProcess = {
      id,
      ptyProcess,
      outputBuffer: [],
    };

    ptyProcess.onData((data: string) => {
      proc.outputBuffer.push(data);
      if (proc.outputBuffer.length > MAX_BUFFER_LINES) {
        proc.outputBuffer = proc.outputBuffer.slice(-MAX_BUFFER_LINES);
      }
      this.emit('data', id, data);
    });

    ptyProcess.onExit(({ exitCode }) => {
      console.log(`[PTY ${id.slice(0, 8)}] Exited with code: ${exitCode}`);
      this.emit('exit', id, exitCode);
      this.processes.delete(id);
    });

    this.processes.set(id, proc);
    return proc;
  }

  write(id: string, data: string): void {
    const proc = this.processes.get(id);
    if (proc) {
      proc.ptyProcess.write(data);
    }
  }

  resize(id: string, cols: number, rows: number): void {
    const proc = this.processes.get(id);
    if (proc) {
      proc.ptyProcess.resize(cols, rows);
    }
  }

  kill(id: string): void {
    const proc = this.processes.get(id);
    if (proc) {
      proc.ptyProcess.kill();
      this.processes.delete(id);
    }
  }

  getBuffer(id: string): string[] {
    return this.processes.get(id)?.outputBuffer || [];
  }

  has(id: string): boolean {
    return this.processes.has(id);
  }

  getAll(): string[] {
    return Array.from(this.processes.keys());
  }
}
