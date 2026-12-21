import type {
  CopilotIntent,
  CopilotMessageRole,
  CopilotStreamStatus,
  ExecutionStep,
  PendingActionDto,
} from '@/api/types';

export interface ChatMessage {
  id: string;
  role: CopilotMessageRole;
  content?: string;
  intent?: CopilotIntent;
  intents?: string[];
  steps?: ExecutionStep[];
  pendingAction?: PendingActionDto | null;
  status?: CopilotStreamStatus;
  streamError?: string;
  stopped?: boolean;
}
