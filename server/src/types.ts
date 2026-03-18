export type AgentState = 'planning' | 'executing' | 'completed' | 'waiting';

export type WorkloadType = 'general' | 'pr' | 'team';

export interface AgentSession {
  id: string;
  title: string;
  state: AgentState;
  workloadType: WorkloadType;
  prompt: string;
  createdAt: number;
  completedAt?: number;
  outputBuffer: string[];
  templateId?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  type: WorkloadType;
  variables: TemplateVariable[];
  prompt: string;
  builtin?: boolean;
}

export interface TemplateVariable {
  name: string;
  label: string;
  placeholder?: string;
  required: boolean;
  default?: string;
}

// WebSocket message types
export type WSMessageToClient =
  | { type: 'sessions'; sessions: AgentSession[] }
  | { type: 'session:created'; session: AgentSession }
  | { type: 'session:updated'; session: Partial<AgentSession> & { id: string } }
  | { type: 'session:output'; id: string; data: string }
  | { type: 'session:output:replay'; id: string; data: string[] }
  | { type: 'session:removed'; id: string };

export type WSMessageToServer =
  | { type: 'session:create'; prompt: string; title: string; workloadType?: WorkloadType; templateId?: string; cwd?: string }
  | { type: 'session:input'; id: string; data: string }
  | { type: 'session:kill'; id: string }
  | { type: 'session:rename'; id: string; title: string }
  | { type: 'session:action'; id: string; action: 'implement' | 'correct'; payload?: string };
