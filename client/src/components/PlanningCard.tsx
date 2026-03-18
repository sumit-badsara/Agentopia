import { useState } from 'react';
import { Play, Pencil, Send } from 'lucide-react';
import { EditableTitle } from './EditableTitle';
import type { AgentSession } from '../types';

interface PlanningCardProps {
  session: AgentSession;
  output: string[];
  onImplement: (id: string) => void;
  onCorrect: (id: string, feedback: string) => void;
  onRename: (id: string, title: string) => void;
}

export function PlanningCard({ session, output, onImplement, onCorrect, onRename }: PlanningCardProps) {
  const [correcting, setCorrecting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const summary = output.join('').slice(0, 200);

  return (
    <div className="bg-surface border border-border-subtle rounded-lg p-4 hover:border-slate-600 transition-colors duration-200">
      <EditableTitle
        title={session.title}
        onRename={(t) => onRename(session.id, t)}
        className="text-sm font-medium text-text-primary"
      />

      {summary && (
        <p className="mt-2 text-xs text-text-muted line-clamp-3 font-mono leading-relaxed">
          {summary}
        </p>
      )}

      {correcting ? (
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && feedback.trim()) {
                onCorrect(session.id, feedback);
                setCorrecting(false);
                setFeedback('');
              }
              if (e.key === 'Escape') {
                setCorrecting(false);
                setFeedback('');
              }
            }}
            placeholder="Your correction..."
            className="flex-1 bg-muted border border-border-subtle rounded-md px-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted/50 focus:border-blue-500 focus:outline-none"
            autoFocus
          />
          <button
            onClick={() => {
              if (feedback.trim()) {
                onCorrect(session.id, feedback);
                setCorrecting(false);
                setFeedback('');
              }
            }}
            className="p-1.5 rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200 cursor-pointer"
          >
            <Send size={14} />
          </button>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => onImplement(session.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-green-500 text-slate-900 text-xs font-medium hover:bg-green-400 transition-colors duration-200 cursor-pointer"
          >
            <Play size={12} />
            Implement
          </button>
          <button
            onClick={() => setCorrecting(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-600 text-text-muted text-xs font-medium hover:text-text-primary hover:border-slate-500 hover:bg-white/[0.05] transition-all duration-200 cursor-pointer"
          >
            <Pencil size={12} />
            Correct
          </button>
        </div>
      )}
    </div>
  );
}
