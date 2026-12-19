import { requestData } from '../client';
import type { CopilotAskRequest, CopilotAskResponse } from '../types';

export const copilotApi = {
  ask: (body: CopilotAskRequest) =>
    requestData<CopilotAskResponse>({
      url: '/api/v1/copilot/ask',
      method: 'POST',
      data: body,
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
    }),
};
