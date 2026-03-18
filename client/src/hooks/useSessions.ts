import { useState, useCallback } from 'react';
import type { AgentSession, WSMessageToClient } from '../types';

export function useSessions() {
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const [outputBuffers, setOutputBuffers] = useState<Record<string, string[]>>({});

  const handleMessage = useCallback((msg: WSMessageToClient) => {
    switch (msg.type) {
      case 'sessions':
        setSessions(msg.sessions);
        break;

      case 'session:created':
        setSessions((prev) => {
          // Prevent duplicates (can happen on WS reconnect / hot reload)
          if (prev.some((s) => s.id === msg.session.id)) return prev;
          return [...prev, msg.session];
        });
        break;

      case 'session:updated':
        setSessions((prev) =>
          prev.map((s) =>
            s.id === msg.session.id ? { ...s, ...msg.session } : s,
          ),
        );
        break;

      case 'session:output':
        setOutputBuffers((prev) => ({
          ...prev,
          [msg.id]: [...(prev[msg.id] || []), msg.data],
        }));
        break;

      case 'session:output:replay':
        // Replay full output buffer on reconnect
        setOutputBuffers((prev) => ({
          ...prev,
          [msg.id]: msg.data,
        }));
        break;

      case 'session:removed':
        setSessions((prev) => prev.filter((s) => s.id !== msg.id));
        break;
    }
  }, []);

  const planningAgents = sessions.filter((s) => s.state === 'planning');
  const executingAgents = sessions.filter((s) => s.state === 'executing' || s.state === 'waiting');
  const completedAgents = sessions.filter((s) => s.state === 'completed');

  return {
    sessions,
    outputBuffers,
    planningAgents,
    executingAgents,
    completedAgents,
    handleMessage,
  };
}
