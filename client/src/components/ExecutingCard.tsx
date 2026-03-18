import { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react';
import { StatusDot } from './StatusDot';
import { EditableTitle } from './EditableTitle';
import type { AgentSession } from '../types';

interface ExecutingCardProps {
  session: AgentSession;
  output: string[];
  onOpenTerminal: (id: string) => void;
  onSendInput: (id: string, data: string) => void;
  onRename: (id: string, title: string) => void;
}

// Strip ANSI escape codes and terminal control sequences, preserving readable text
function stripAnsi(str: string): string {
  return str
    // OSC sequences (title, hyperlinks, etc.)
    .replace(/\x1b\][^\x07]*(?:\x07|\x1b\\)/g, '')
    // DEC private mode sequences
    .replace(/\x1b\[\?[0-9;]*[a-zA-Z]/g, '')
    // CSI sequences (colors, cursor movement, etc.) — replace with space to avoid word merging
    .replace(/\x1b\[[0-9;]*[a-zA-Z]/g, ' ')
    // Other escape sequences
    .replace(/\x1b[^[\]]\S*/g, '')
    // Remaining bare ESC
    .replace(/\x1b/g, '')
    // Carriage returns
    .replace(/\r/g, '')
    // Control characters (except newline and tab)
    .replace(/[\x00-\x08\x0b-\x1f]/g, '')
    // Collapse multiple spaces into one
    .replace(/ {2,}/g, ' ');
}

export function ExecutingCard({ session, output, onOpenTerminal, onSendInput, onRename }: ExecutingCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  const rawOutput = output.join('');
  const cleanOutput = stripAnsi(rawOutput);
  const lastLines = cleanOutput
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .slice(-20)
    .join('\n');

  useEffect(() => {
    if (expanded && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [expanded, output]);

  return (
    <div className="bg-surface border border-border-subtle rounded-lg hover:border-slate-600 transition-colors duration-200">
      {/* Collapsed header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? (
          <ChevronDown size={14} className="text-text-muted" />
        ) : (
          <ChevronRight size={14} className="text-text-muted" />
        )}
        <StatusDot status={session.state === 'waiting' ? 'waiting' : 'active'} />
        <EditableTitle
          title={session.title}
          onRename={(t) => onRename(session.id, t)}
          className="text-sm font-medium text-text-primary flex-1"
        />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenTerminal(session.id);
          }}
          className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
          aria-label="Open terminal"
        >
          <ArrowUpRight size={14} />
        </button>
      </div>

      {/* Expanded: mini terminal log */}
      {expanded && (
        <div className="border-t border-border-subtle">
          <div
            ref={logRef}
            className="bg-black/40 rounded-b-lg p-3 max-h-52 overflow-y-auto font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap"
          >
            {lastLines || 'Waiting for output...'}
          </div>

          {session.state === 'waiting' && (
            <div className="px-3 pb-3">
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && input.trim()) {
                      onSendInput(session.id, input + '\n');
                      setInput('');
                    }
                  }}
                  placeholder="Type response..."
                  className="flex-1 bg-muted border border-border-subtle rounded-md px-3 py-1.5 text-xs text-text-primary font-mono placeholder:text-text-muted/50 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
