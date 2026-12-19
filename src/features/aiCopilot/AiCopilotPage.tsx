import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/api/errors';
import { ChatPanel, type ChatMessage } from './ChatPanel';
import { useAskCopilot } from './hooks';
import { TracePanel } from './TracePanel';

export function AiCopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [resetVersion, setResetVersion] = useState(0);
  const askCopilot = useAskCopilot();

  const handleSubmit = async (prompt: string) => {
    const requestId = `${Date.now()}-${Math.random()}`;
    const assistantId = `${requestId}-assistant`;
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: `${requestId}-user`, role: 'user', content: prompt },
      { id: assistantId, role: 'assistant' },
    ]);

    try {
      const response = await askCopilot.mutateAsync({ question: prompt });
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantId
            ? { ...message, content: response.answer, kind: 'answer' }
            : message,
        ),
      );
    } catch (error: unknown) {
      let errorMessage = 'I couldn’t complete that request. Please try again.';
      if (error instanceof ApiError) {
        if (error.status === 401) {
          errorMessage = 'Your session has expired. Please sign in again.';
        } else if (error.status !== undefined && error.status >= 500) {
          errorMessage = 'The Copilot service is temporarily unavailable. Please try again shortly.';
        } else if (error.message) {
          errorMessage = error.message;
        }
      }
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          message.id === assistantId
            ? { ...message, content: errorMessage, kind: 'error' }
            : message,
        ),
      );
    }
  };

  const handleReset = () => {
    setMessages([]);
    askCopilot.reset();
    setResetVersion((version) => version + 1);
  };

  return (
    <>
      <PageHeader
        title="AI Copilot"
        description="Ask grounded questions about your finances using your authenticated account context."
        actions={
          <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={messages.length === 0 && !askCopilot.isPending}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            Reset chat
          </Button>
        }
      />

      <div className="grid gap-4 xl:h-[min(78vh,900px)] xl:min-h-[650px] xl:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)]">
        <ChatPanel
          messages={messages}
          isRunning={askCopilot.isPending}
          resetVersion={resetVersion}
          onSubmit={handleSubmit}
        />
        <TracePanel
          isRunning={askCopilot.isPending}
          hasResponse={askCopilot.isSuccess}
          error={askCopilot.error}
        />
      </div>
    </>
  );
}
