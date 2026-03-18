import { useState, useCallback } from 'react';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { TerminalPanel } from './components/TerminalPanel';
import { TemplateBrowser } from './components/TemplateBrowser';
import { FolderPicker } from './components/FolderPicker';
import { useWebSocket } from './hooks/useWebSocket';
import { useSessions } from './hooks/useSessions';
import type { WorkloadType } from './types';

type PendingSpawn = {
  prompt: string;
  title: string;
  workloadType: WorkloadType;
  templateId?: string;
};

export default function App() {
  const { sessions, outputBuffers, planningAgents, executingAgents, completedAgents, handleMessage } = useSessions();
  const { send } = useWebSocket(handleMessage);

  const [terminalPanelId, setTerminalPanelId] = useState<string | null>(null);
  const [showTemplateBrowser, setShowTemplateBrowser] = useState(false);
  const [pendingSpawn, setPendingSpawn] = useState<PendingSpawn | null>(null);

  const launchWithFolder = useCallback(
    (folder: string) => {
      if (!pendingSpawn) return;
      send({
        type: 'session:create',
        prompt: pendingSpawn.prompt,
        title: pendingSpawn.title,
        workloadType: pendingSpawn.workloadType,
        templateId: pendingSpawn.templateId,
        cwd: folder,
      });
      setPendingSpawn(null);
    },
    [send, pendingSpawn],
  );

  const startSpawnFlow = useCallback(
    (prompt: string, title: string, workloadType: WorkloadType = 'general', templateId?: string) => {
      setPendingSpawn({ prompt, title, workloadType, templateId });
    },
    [],
  );

  const handleScratch = useCallback(() => {
    startSpawnFlow('You are a helpful coding assistant. Wait for the user to provide instructions.', '');
  }, [startSpawnFlow]);

  const handleAgentTeam = useCallback(() => {
    setShowTemplateBrowser(true);
  }, []);

  const handleCustom = useCallback(() => {
    setShowTemplateBrowser(true);
  }, []);

  const handleImplement = useCallback(
    (id: string) => {
      send({ type: 'session:action', id, action: 'implement' });
    },
    [send],
  );

  const handleCorrect = useCallback(
    (id: string, feedback: string) => {
      send({ type: 'session:action', id, action: 'correct', payload: feedback });
    },
    [send],
  );

  const handleSendInput = useCallback(
    (id: string, data: string) => {
      send({ type: 'session:input', id, data });
    },
    [send],
  );

  const handleRename = useCallback(
    (id: string, title: string) => {
      send({ type: 'session:rename', id, title });
    },
    [send],
  );

  const handleCompletedAction = useCallback(
    (id: string, action: string) => {
      const commands: Record<string, string> = {
        commit: 'git add -A && git commit -m "Agent changes"',
        push: 'git push',
        'fetch-comments': 'gh pr view --comments',
        resolve: 'Please resolve all PR comments',
      };
      const cmd = commands[action];
      if (cmd) {
        send({ type: 'session:input', id, data: cmd + '\n' });
      }
    },
    [send],
  );

  const terminalSession = terminalPanelId
    ? sessions.find((s) => s.id === terminalPanelId)
    : null;

  return (
    <div className="h-screen flex flex-col bg-bg">
      <TopBar
        onScratch={handleScratch}
        onAgentTeam={handleAgentTeam}
        onCustom={handleCustom}
        onTemplates={() => setShowTemplateBrowser(true)}
        onSettings={() => {}}
      />

      <Dashboard
        planningAgents={planningAgents}
        executingAgents={executingAgents}
        completedAgents={completedAgents}
        outputBuffers={outputBuffers}
        onImplement={handleImplement}
        onCorrect={handleCorrect}
        onOpenTerminal={setTerminalPanelId}
        onSendInput={handleSendInput}
        onCompletedAction={handleCompletedAction}
        onRename={handleRename}
      />

      {terminalSession && (
        <TerminalPanel
          session={terminalSession}
          output={outputBuffers[terminalSession.id] || []}
          onClose={() => setTerminalPanelId(null)}
          onInput={(data) => handleSendInput(terminalSession.id, data)}
        />
      )}

      {showTemplateBrowser && (
        <TemplateBrowser
          onClose={() => setShowTemplateBrowser(false)}
          onLaunch={(prompt, title, workloadType, templateId) => {
            setShowTemplateBrowser(false);
            startSpawnFlow(prompt, title, workloadType as WorkloadType, templateId);
          }}
        />
      )}

      {pendingSpawn && (
        <FolderPicker
          onSelect={launchWithFolder}
          onCancel={() => setPendingSpawn(null)}
        />
      )}
    </div>
  );
}
