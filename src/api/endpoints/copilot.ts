import { requestData } from '../client';
import type {
  CopilotActionResponse,
  CopilotAskRequest,
  CopilotAskResponse,
  CopilotConversation,
  CopilotMessage,
} from '../types';

export const copilotApi = {
  conversations: () =>
    requestData<CopilotConversation[]>({
      url: '/api/v1/copilot/conversations',
      method: 'GET',
      withCredentials: true,
    }),
  deleteConversation: (conversationId: string) =>
    requestData<null>({
      url: `/api/v1/copilot/conversations/${encodeURIComponent(conversationId)}`,
      method: 'DELETE',
      withCredentials: true,
    }),
  ask: (body: CopilotAskRequest) =>
    requestData<CopilotAskResponse>({
      url: '/api/v1/copilot/ask',
      method: 'POST',
      data: body,
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
    }),
  messages: (conversationId: string) =>
    requestData<CopilotMessage[]>({
      url: `/api/v1/copilot/conversations/${encodeURIComponent(conversationId)}/messages`,
      method: 'GET',
      withCredentials: true,
    }),
  confirmAction: (actionId: string) =>
    requestData<CopilotActionResponse>({
      url: `/api/v1/copilot/actions/${encodeURIComponent(actionId)}/confirm`,
      method: 'POST',
      withCredentials: true,
    }),
  cancelAction: (actionId: string) =>
    requestData<CopilotActionResponse>({
      url: `/api/v1/copilot/actions/${encodeURIComponent(actionId)}/cancel`,
      method: 'POST',
      withCredentials: true,
    }),
};
