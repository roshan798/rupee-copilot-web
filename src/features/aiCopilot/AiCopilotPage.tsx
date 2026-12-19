import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { getMockCopilotResponse, type PipelineLayer, type PipelineStep } from '@/data/mockCopilotData';
import { ChatPanel, type ChatMessage } from './ChatPanel';
import { TracePanel } from './TracePanel';

interface CurrentRun {
  response: ReturnType<typeof getMockCopilotResponse>;
  userMessageId: string;
}

const STEP_INTERVAL_MS = 500;

export function AiCopilotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentRun, setCurrentRun] = useState<CurrentRun | null>(null);
  const [completedStepCount, setCompletedStepCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [highlightedLayer, setHighlightedLayer] = useState<PipelineLayer | null>(null);
  const [resetVersion, setResetVersion] = useState(0);

  const trace: PipelineStep[] = currentRun?.response.trace ?? [];

  useEffect(() => {
    if (!isRunning || !currentRun) return undefined;

    const timer = window.setTimeout(() => {
      const nextCount = completedStepCount + 1;
      setCompletedStepCount(nextCount);
      if (nextCount >= currentRun.response.trace.length) {
        setIsRunning(false);
        setMessages((currentMessages) =>
          currentMessages.map((message) =>
            message.id === currentRun.userMessageId
              ? { ...message, content: currentRun.response.assistantMessage, sources: currentRun.response.sources }
              : message,
          ),
        );
      }
    }, STEP_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [completedStepCount, currentRun, isRunning]);

  const handleSubmit = (prompt: string) => {
    const response = getMockCopilotResponse(prompt);
    const userMessageId = `${Date.now()}-${Math.random()}`;
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: `${userMessageId}-user`, role: 'user', content: prompt },
      { id: userMessageId, role: 'assistant' },
    ]);
    setCurrentRun({ response, userMessageId });
    setCompletedStepCount(0);
    setHighlightedLayer(null);
    setIsRunning(true);
  };

  const handleReset = () => {
    setMessages([]);
    setCurrentRun(null);
    setCompletedStepCount(0);
    setHighlightedLayer(null);
    setIsRunning(false);
    setResetVersion((version) => version + 1);
  };

  return (
    <>
      <PageHeader
        title="AI Copilot"
        description="Explore how a grounded finance answer could come together—from secure context to a clear next step."
        actions={
          <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={messages.length === 0 && !isRunning}>
            <RotateCcw className="h-4 w-4" aria-hidden />
            Reset chat
          </Button>
        }
      />

      <div className="grid gap-4 xl:h-[min(78vh,900px)] xl:min-h-[650px] xl:grid-cols-[minmax(0,1.15fr)_minmax(23rem,0.85fr)]">
        <ChatPanel
          messages={messages}
          isRunning={isRunning}
          resetVersion={resetVersion}
          onSubmit={handleSubmit}
          onSourceSelect={setHighlightedLayer}
        />
        <TracePanel
          trace={trace}
          completedStepCount={completedStepCount}
          isRunning={isRunning}
          highlightedLayer={highlightedLayer}
        />
      </div>
    </>
  );
}
