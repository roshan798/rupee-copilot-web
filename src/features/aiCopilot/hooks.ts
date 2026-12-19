import { useMutation } from '@tanstack/react-query';
import { copilotApi } from '@/api/endpoints/copilot';
import type { CopilotAskRequest } from '@/api/types';

export function useAskCopilot() {
  return useMutation({
    mutationFn: (body: CopilotAskRequest) => copilotApi.ask(body),
  });
}
