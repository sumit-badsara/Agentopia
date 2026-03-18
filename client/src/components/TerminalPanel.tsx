import { useEffect, useCallback } from 'react';
import { ArrowLeft, X, Circle } from 'lucide-react';
import { StatusDot } from './StatusDot';
import { Terminal } from './Terminal';
import type { AgentSession } from '../types';

interface TerminalPanelProps {
  session: AgentSession;
  output: string[];
  onClose: () => void;
  onInput: (data: string) => void;
}

export function TerminalPanel({ session, output, onClose, onInput }: TerminalPanelProps) {
  const handleClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [handleClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={handleClose}
      />

      {/* Panel — 75vw wide */}
      <div className="fixed right-0 top-0 bottom-0 w-[75vw] min-w-[600px] bg-[#0a0f1a] border-l border-slate-700/50 z-50 flex flex-col terminal-panel-active">
        {/* Top bar with session info */}
        <div className="h-11 flex items-center gap-3 px-4 border-b border-slate-700/50 bg-[#0e1424] shrink-0">
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
            aria-label="Back to dashboard"
          >
            <ArrowLeft size={16} />
          </button>
          <StatusDot status={session.state === 'waiting' ? 'waiting' : 'active'} />
          <span className="text-sm font-medium text-text-primary truncate flex-1">
            {session.title}
          </span>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
            aria-label="Close panel"
          >
            <X size={16} />
          </button>
        </div>

        {/* Terminal window container */}
        <div className="flex-1 min-h-0 p-4">
          <div className="w-full h-full rounded-lg overflow-hidden border border-slate-700/60 shadow-2xl shadow-black/50 flex flex-col">
            {/* Terminal title bar (macOS-style) */}
            <div className="h-8 bg-[#1a1f2e] flex items-center px-3 gap-2 shrink-0 border-b border-slate-700/40">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#ff5f57] border border-[#e0443e]" />
                <span className="w-3 h-3 rounded-full bg-[#febc2e] border border-[#d4a123]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840] border border-[#1aab29]" />
              </div>
              <span className="text-[11px] text-slate-500 font-mono ml-2 truncate">
                claude — {session.title}
              </span>
            </div>

            {/* Actual terminal */}
            <div className="flex-1 min-h-0 bg-[#000000]">
              <Terminal
                output={output}
                onInput={onInput}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
