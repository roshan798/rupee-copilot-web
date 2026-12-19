export const SUGGESTED_PROMPTS = [
  'How much did I spend on Food & Dining this month, and am I over budget?',
  'Find all my late-night food delivery or snack orders from the last two months.',
  'Compare my November spending with October and suggest where I can cut back.',
  'What recurring subscriptions do I have coming up?',
] as const;

export type PipelineLayer = 'AUTH' | 'RAG' | 'MCP' | 'LLM';
export type PipelineStatus = 'complete';
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export interface MockToolCall {
  toolName: string;
  input: JsonObject;
  output: JsonObject;
}

export interface PipelineStep {
  stepName: string;
  layer: PipelineLayer;
  durationMs: number;
  status: PipelineStatus;
  summary: string;
  details: JsonObject;
  toolCalls?: MockToolCall[];
}

export interface CopilotSource {
  label: string;
  targetStepId: PipelineLayer;
}

export interface MockCopilotResponse {
  assistantMessage: string;
  trace: PipelineStep[];
  sources: CopilotSource[];
}

const authStep: PipelineStep = {
  stepName: 'Auth & tenant context',
  layer: 'AUTH',
  durationMs: 42,
  status: 'complete',
  summary: 'Session context resolved for this demo',
  details: {
    userId: 'usr_demo_2048',
    tenantId: 'personal_workspace',
    session: 'JWT cookie context (simulated)',
    authorization: 'Read-only financial context',
  },
};

const createRagStep = (query: string, matches: JsonValue[]): PipelineStep => ({
  stepName: 'RAG vector search',
  layer: 'RAG',
  durationMs: 126,
  status: 'complete',
  summary: 'pgvector similarity search · threshold 0.78',
  details: {
    engine: 'pgvector (simulated)',
    threshold: 0.78,
    query,
    matchedExpenses: matches,
  },
});

const createMcpStep = (toolCalls: MockToolCall[], summary: string): PipelineStep => ({
  stepName: 'MCP tool calls',
  layer: 'MCP',
  durationMs: 184,
  status: 'complete',
  summary,
  details: {
    server: 'rupeecopilot-finance (simulated)',
    callCount: toolCalls.length,
  },
  toolCalls,
});

const createLlmStep = (summary: string): PipelineStep => ({
  stepName: 'LLM synthesis',
  layer: 'LLM',
  durationMs: 318,
  status: 'complete',
  summary,
  details: {
    grounding: 'Answer synthesized from the mock tool outputs and retrieved snippets',
    model: 'copilot-demo-model (simulated)',
    responseMode: 'Grounded summary',
  },
});

const foodBudgetResponse: MockCopilotResponse = {
  assistantMessage:
    'You’ve spent **₹8,450.00** on Food & Dining in **December 2026** against your **₹10,000.00** budget. You’re **₹1,550.00 under budget** (84.5% used).\n\n- Delivery orders account for **₹5,280.00** across 9 transactions.\n- Your largest meal was **₹1,240.00** at The Table on Dec 14.\n- You have **₹1,550.00** left for the rest of the month.\n\nOne small win: swapping two delivery dinners for home-cooked meals could leave roughly **₹900.00** more in your budget.',
  trace: [
    authStep,
    createRagStep('Food & Dining spending and budget for December 2026', [
      { merchant: 'Swiggy', date: '2026-12-12', amount: 680, similarity: 0.89, note: 'Dinner delivery' },
      { merchant: 'The Table', date: '2026-12-14', amount: 1240, similarity: 0.84, note: 'Restaurant meal' },
      { merchant: 'Blinkit', date: '2026-12-09', amount: 325, similarity: 0.81, note: 'Snacks and pantry' },
    ]),
    createMcpStep(
      [
        {
          toolName: 'get_monthly_summary',
          input: { month: 12, year: 2026, category: 'Food & Dining' },
          output: { totalSpent: 8450, transactionCount: 18, currency: 'INR' },
        },
        {
          toolName: 'get_budget_status',
          input: { month: 12, year: 2026, category: 'Food & Dining' },
          output: { budget: 10000, spent: 8450, remaining: 1550, percentageUsed: 84.5 },
        },
      ],
      '2 tools · monthly summary + budget status',
    ),
    createLlmStep('Budget position, delivery breakdown, and a practical next step'),
  ],
  sources: [
    { label: 'Dec 2026 Budget Status', targetStepId: 'MCP' },
    { label: '3 matched expenses', targetStepId: 'RAG' },
    { label: 'Dec 2026 Spending Summary', targetStepId: 'MCP' },
  ],
};

const lateNightResponse: MockCopilotResponse = {
  assistantMessage:
    'I found **6 late-night food or snack orders** from **Nov 1 to Dec 19, 2026**, totaling **₹2,165.00**. I counted orders placed after 10:00 pm.\n\n- **Swiggy** · Dec 12, 11:18 pm · ₹680.00\n- **Blinkit** · Dec 9, 10:42 pm · ₹325.00\n- **Zomato** · Nov 28, 11:06 pm · ₹540.00\n- **Swiggy** · Nov 19, 10:51 pm · ₹275.00\n- **Blinkit** · Nov 7, 10:24 pm · ₹195.00\n- **Zomato** · Nov 3, 11:32 pm · ₹150.00\n\nThat’s an average of **₹361.00 per order**. If you’re trying to trim this category, setting a 10 pm reminder could help curb the impulse orders.',
  trace: [
    authStep,
    createRagStep('Late-night food delivery or snack orders since 2026-11-01', [
      { merchant: 'Swiggy', date: '2026-12-12 23:18', amount: 680, similarity: 0.92, note: 'Dinner delivery · after 10 pm' },
      { merchant: 'Blinkit', date: '2026-12-09 22:42', amount: 325, similarity: 0.89, note: 'Snack order · after 10 pm' },
      { merchant: 'Zomato', date: '2026-11-28 23:06', amount: 540, similarity: 0.87, note: 'Food delivery · after 10 pm' },
      { merchant: 'Swiggy', date: '2026-11-19 22:51', amount: 275, similarity: 0.85, note: 'Food delivery · after 10 pm' },
      { merchant: 'Blinkit', date: '2026-11-07 22:24', amount: 195, similarity: 0.82, note: 'Snack order · after 10 pm' },
      { merchant: 'Zomato', date: '2026-11-03 23:32', amount: 150, similarity: 0.8, note: 'Food delivery · after 10 pm' },
    ]),
    createMcpStep(
      [
        {
          toolName: 'search_expenses',
          input: { from: '2026-11-01', to: '2026-12-19', merchantTypes: ['food', 'grocery'], afterTime: '22:00' },
          output: { matches: 6, totalAmount: 2165, currency: 'INR' },
        },
      ],
      '1 tool · filtered expense search',
    ),
    createLlmStep('Six matching orders grouped by merchant, time, and total spend'),
  ],
  sources: [
    { label: '6 matched expenses', targetStepId: 'RAG' },
    { label: 'Nov–Dec 2026 Expense Search', targetStepId: 'MCP' },
  ],
};

const spendingComparisonResponse: MockCopilotResponse = {
  assistantMessage:
    'You spent **₹28,650.00** in November, down **₹2,470.00 (7.9%)** from October’s **₹31,120.00**. Nice progress.\n\n- **Food & Dining** fell by **₹1,240.00** (−12.4%).\n- **Shopping** rose by **₹890.00** (+18.6%), mostly across three purchases.\n- **Transport** was nearly flat at **₹3,180.00**.\n\nTo keep the trend going, try a **₹4,500.00 monthly shopping cap** and review it before non-essential purchases. That could save around **₹500.00–₹700.00** next month.',
  trace: [
    authStep,
    createRagStep('Compare spending categories and transactions in November and October 2026', [
      { merchant: 'Food & Dining', date: '2026-11', amount: 8760, similarity: 0.9, note: 'Category total · down ₹1,240 from October' },
      { merchant: 'Shopping', date: '2026-11', amount: 5670, similarity: 0.86, note: 'Category total · up ₹890 from October' },
      { merchant: 'Transport', date: '2026-11', amount: 3180, similarity: 0.82, note: 'Category total · nearly flat' },
    ]),
    createMcpStep(
      [
        {
          toolName: 'get_monthly_summary',
          input: { month: 11, year: 2026 },
          output: { totalSpent: 28650, currency: 'INR' },
        },
        {
          toolName: 'get_monthly_summary',
          input: { month: 10, year: 2026 },
          output: { totalSpent: 31120, currency: 'INR' },
        },
        {
          toolName: 'get_snapshots',
          input: { months: ['2026-11', '2026-10'] },
          output: { snapshotsFound: 2, categoryBreakdownAvailable: true },
        },
      ],
      '3 tools · monthly summaries + snapshots',
    ),
    createLlmStep('Month-over-month totals, category changes, and a grounded spending suggestion'),
  ],
  sources: [
    { label: 'Nov 2026 Snapshot', targetStepId: 'MCP' },
    { label: 'Oct 2026 Snapshot', targetStepId: 'MCP' },
    { label: '3 matched categories', targetStepId: 'RAG' },
  ],
};

const subscriptionsResponse: MockCopilotResponse = {
  assistantMessage:
    'You have **3 recurring subscriptions coming up** in the next 14 days, totaling **₹847.00**.\n\n- **Netflix** · ₹649.00 · due Dec 22\n- **Spotify Premium** · ₹119.00 · due Dec 25\n- **iCloud+** · ₹79.00 · due Dec 28\n\nYour monthly subscription total is **₹847.00**. Netflix is the largest one; if you don’t use it regularly, reviewing the plan could free up **₹649.00** a month.',
  trace: [
    authStep,
    createRagStep('Recurring subscriptions due in the next 14 days', [
      { merchant: 'Netflix', date: '2026-12-22', amount: 649, similarity: 0.91, note: 'Monthly subscription · upcoming' },
      { merchant: 'Spotify Premium', date: '2026-12-25', amount: 119, similarity: 0.88, note: 'Monthly subscription · upcoming' },
      { merchant: 'iCloud+', date: '2026-12-28', amount: 79, similarity: 0.84, note: 'Monthly subscription · upcoming' },
    ]),
    createMcpStep(
      [
        {
          toolName: 'get_recurring_transactions',
          input: { dueBefore: '2027-01-02', status: 'ACTIVE' },
          output: {
            upcomingCount: 3,
            upcomingTotal: 847,
            currency: 'INR',
            subscriptions: ['Netflix', 'Spotify Premium', 'iCloud+'],
          },
        },
      ],
      '1 tool · upcoming recurring transactions',
    ),
    createLlmStep('Upcoming charges, due dates, and recurring monthly total'),
  ],
  sources: [
    { label: '3 upcoming subscriptions', targetStepId: 'MCP' },
    { label: 'Recurring expense matches', targetStepId: 'RAG' },
  ],
};

export const FALLBACK_RESPONSE: MockCopilotResponse = {
  assistantMessage:
    'I can help you explore your spending, budgets, monthly snapshots, and upcoming recurring payments. For this **demo**, I’ve prepared a sample overview: December spending is **₹24,680.00**, and your tracked budgets have **₹5,320.00 remaining**.\n\n- Ask about a spending category or compare two months.\n- Search for purchases by merchant, time, or type.\n- Check which recurring payments are coming up.\n\nThis is illustrative mock data only—not a live account lookup.',
  trace: [
    authStep,
    createRagStep('General personal finance question', [
      { merchant: 'December spending sample', date: '2026-12', amount: 24680, similarity: 0.8, note: 'Illustrative mock summary' },
      { merchant: 'Active budget sample', date: '2026-12', amount: 5320, similarity: 0.78, note: 'Illustrative remaining balance' },
    ]),
    createMcpStep(
      [
        {
          toolName: 'get_monthly_summary',
          input: { month: 12, year: 2026 },
          output: { totalSpent: 24680, currency: 'INR', source: 'mock data' },
        },
        {
          toolName: 'get_budget_status',
          input: { month: 12, year: 2026 },
          output: { totalRemaining: 5320, source: 'mock data' },
        },
      ],
      '2 tools · illustrative summary + budget status',
    ),
    createLlmStep('General guidance grounded in illustrative demo data'),
  ],
  sources: [
    { label: 'Dec 2026 Sample Summary', targetStepId: 'MCP' },
    { label: '2 illustrative matches', targetStepId: 'RAG' },
  ],
};

const responseByPrompt = new Map<string, MockCopilotResponse>([
  [SUGGESTED_PROMPTS[0], foodBudgetResponse],
  [SUGGESTED_PROMPTS[1], lateNightResponse],
  [SUGGESTED_PROMPTS[2], spendingComparisonResponse],
  [SUGGESTED_PROMPTS[3], subscriptionsResponse],
]);

export function getMockCopilotResponse(prompt: string): MockCopilotResponse {
  return responseByPrompt.get(prompt.trim()) ?? FALLBACK_RESPONSE;
}
