import { PlanningCard } from './PlanningCard';
import { ExecutingCard } from './ExecutingCard';
import { CompletedCard } from './CompletedCard';
import type { AgentSession } from '../types';

interface DashboardProps {
  planningAgents: AgentSession[];
  executingAgents: AgentSession[];
  completedAgents: AgentSession[];
  outputBuffers: Record<string, string[]>;
  onImplement: (id: string) => void;
  onCorrect: (id: string, feedback: string) => void;
  onOpenTerminal: (id: string) => void;
  onSendInput: (id: string, data: string) => void;
  onCompletedAction: (id: string, action: string) => void;
  onRename: (id: string, title: string) => void;
}

function ColumnHeader({ label, count }: { label: string; count: number }) {
  return (
    <div className="flex items-center gap-2 pb-3 mb-3 border-b border-border-subtle">
      <span className="text-[11px] font-semibold uppercase tracking-widest text-text-muted">
        {label}
      </span>
      {count > 0 && (
        <span className="px-2 py-0.5 rounded-full bg-muted text-text-muted text-[11px] font-medium">
          {count}
        </span>
      )}
    </div>
  );
}

export function Dashboard({
  planningAgents,
  executingAgents,
  completedAgents,
  outputBuffers,
  onImplement,
  onCorrect,
  onOpenTerminal,
  onSendInput,
  onCompletedAction,
  onRename,
}: DashboardProps) {
  return (
    <div className="flex-1 grid grid-cols-3 min-h-0">
      {/* Planning Column */}
      <div className="p-4 overflow-y-auto border-r border-border-subtle">
        <ColumnHeader label="Planning" count={planningAgents.length} />
        <div className="space-y-3">
          {planningAgents.map((s) => (
            <PlanningCard
              key={s.id}
              session={s}
              output={outputBuffers[s.id] || []}
              onImplement={onImplement}
              onCorrect={onCorrect}
              onRename={onRename}
            />
          ))}
          {planningAgents.length === 0 && (
            <p className="text-xs text-text-muted/50 text-center py-8">
              No agents planning
            </p>
          )}
        </div>
      </div>

      {/* Executing Column */}
      <div className="p-4 overflow-y-auto border-r border-border-subtle">
        <ColumnHeader label="Executing" count={executingAgents.length} />
        <div className="space-y-3">
          {executingAgents.map((s) => (
            <ExecutingCard
              key={s.id}
              session={s}
              output={outputBuffers[s.id] || []}
              onOpenTerminal={onOpenTerminal}
              onSendInput={onSendInput}
              onRename={onRename}
            />
          ))}
          {executingAgents.length === 0 && (
            <p className="text-xs text-text-muted/50 text-center py-8">
              No agents running
            </p>
          )}
        </div>
      </div>

      {/* Completed Column */}
      <div className="p-4 overflow-y-auto">
        <ColumnHeader label="Completed" count={completedAgents.length} />
        <div className="space-y-3">
          {completedAgents.map((s) => (
            <CompletedCard
              key={s.id}
              session={s}
              onAction={onCompletedAction}
              onRename={onRename}
            />
          ))}
          {completedAgents.length === 0 && (
            <p className="text-xs text-text-muted/50 text-center py-8">
              No completed tasks
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
