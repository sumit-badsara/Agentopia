import { GitCommit, Upload, MessageSquare, CheckCircle } from 'lucide-react';
import { EditableTitle } from './EditableTitle';
import type { AgentSession } from '../types';

interface CompletedCardProps {
  session: AgentSession;
  onAction: (id: string, action: string) => void;
  onRename: (id: string, title: string) => void;
}

function formatDuration(start: number, end?: number): string {
  const ms = (end || Date.now()) - start;
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

export function CompletedCard({ session, onAction, onRename }: CompletedCardProps) {
  const duration = formatDuration(session.createdAt, session.completedAt);

  const generalActions = [
    { key: 'commit', icon: GitCommit, label: 'Commit' },
  ];

  const prActions = [
    { key: 'commit', icon: GitCommit, label: 'Commit' },
    { key: 'push', icon: Upload, label: 'Push' },
    { key: 'fetch-comments', icon: MessageSquare, label: 'Fetch Comments' },
    { key: 'resolve', icon: CheckCircle, label: 'Resolve' },
  ];

  const actions = session.workloadType === 'pr' ? prActions : generalActions;

  return (
    <div className="bg-surface border border-border-subtle rounded-lg p-4 hover:border-slate-600 transition-colors duration-200">
      <div className="flex items-start justify-between">
        <EditableTitle
          title={session.title}
          onRename={(t) => onRename(session.id, t)}
          className="text-sm font-medium text-text-primary flex-1"
        />
        <span className="ml-2 px-2 py-0.5 rounded-full bg-muted text-text-muted text-[10px] font-medium shrink-0">
          {duration}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {actions.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => onAction(session.id, key)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-600 text-text-muted text-[11px] font-medium hover:text-text-primary hover:border-slate-500 hover:bg-white/[0.05] transition-all duration-200 cursor-pointer"
          >
            <Icon size={12} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
