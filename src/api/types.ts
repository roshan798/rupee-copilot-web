// Types mirror the OpenAPI 3.1 contract (RupeeCopilot API v1). Keep in sync with the spec.
// Response fields the backend always sends are non-optional; genuinely nullable ones are `| null`.

export const CATEGORY_TYPES = ['EXPENSE', 'INCOME'] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

export const PAYMENT_METHODS = ['UPI', 'CARD', 'CASH', 'NET_BANKING'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const RECURRENCE_FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'] as const;
export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number];

export const BUDGET_STATUSES = ['SAFE', 'WARNING', 'EXCEEDED'] as const;
export type BudgetStatus = (typeof BUDGET_STATUSES)[number];

export const ACCOUNT_STATUSES = ['ACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION', 'DEACTIVATED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const USER_ROLES = ['USER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** ISO LocalDate, yyyy-MM-dd */
export type LocalDate = string;
/** ISO date-time */
export type DateTime = string;

// ---- Envelope --------------------------------------------------------------
export interface ErrorDetails {
  code?: string;
  fieldErrors?: Record<string, string>;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: ErrorDetails;
}

// ---- Paging (Spring Page) --------------------------------------------------
export interface SortObject {
  empty: boolean;
  sorted: boolean;
  unsorted: boolean;
}
export interface PageableObject {
  offset: number;
  paged: boolean;
  pageNumber: number;
  pageSize: number;
  sort: SortObject;
  unpaged: boolean;
}
export interface Page<T> {
  totalPages: number;
  totalElements: number;
  size: number;
  content: T[];
  number: number;
  sort: SortObject;
  pageable: PageableObject;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}
export interface PageParams {
  page?: number;
  size?: number;
  /** "property,(asc|desc)" */
  sort?: string;
}

// ---- Auth / Users ----------------------------------------------------------
export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}
export interface UserResponse {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  dob: LocalDate | null;
  preferredCurrency: string | null;
  monthlyIncome: number | null;
  financialGoalSummary: string | null;
  accountStatus: AccountStatus;
  createdAt: DateTime;
}
export interface UpdateUserProfileRequest {
  fullName?: string;
  dob?: LocalDate;
  preferredCurrency?: string;
  monthlyIncome?: number;
  financialGoalSummary?: string;
}
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ---- Categories ------------------------------------------------------------
export interface CategoryResponse {
  id: number;
  name: string;
  type: CategoryType;
  isSystemDefault: boolean;
  createdAt: DateTime;
}
export interface CreateCategoryRequest {
  name: string;
  type: CategoryType;
}
export interface UpdateCategoryRequest {
  name?: string;
  type?: CategoryType;
}

// ---- Expenses / Income ledger ---------------------------------------------
export interface ExpenseResponse {
  id: number;
  amount: number;
  description: string | null;
  merchant: string | null;
  paymentMethod: PaymentMethod;
  transactionDate: LocalDate;
  categoryId: number;
  categoryName: string;
  categoryType: CategoryType;
  createdAt: DateTime;
  updatedAt: DateTime;
}
export interface CreateExpenseRequest {
  amount: number;
  categoryId: number;
  paymentMethod: PaymentMethod;
  transactionDate: LocalDate;
  description?: string;
  merchant?: string;
}
export type UpdateExpenseRequest = Partial<CreateExpenseRequest>;

export interface ExpenseListParams extends PageParams {
  month?: number;
  year?: number;
  categoryId?: number;
}
export interface SummaryRangeParams {
  type: CategoryType;
  startDate: LocalDate;
  endDate: LocalDate;
}

// ---- Budgets ---------------------------------------------------------------
export interface SetBudgetRequest {
  month: number;
  year: number;
  limitAmount: number;
  /** omit for the overall monthly budget */
  categoryId?: number;
}
export interface BudgetStatusResponse {
  budgetId: number;
  month: number;
  year: number;
  categoryId: number | null;
  categoryName: string | null;
  limitAmount: number;
  spentAmount: number;
  remainingBalance: number;
  percentageUsed: number;
  status: BudgetStatus;
}

// ---- Recurring transactions -----------------------------------------------
export interface CreateRecurringRequest {
  amount: number;
  description?: string;
  merchant?: string;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  nextRunDate: LocalDate;
  categoryId: number;
}
export interface UpdateRecurringRequest {
  amount?: number;
  description?: string;
  merchant?: string;
  paymentMethod?: PaymentMethod;
  frequency?: RecurrenceFrequency;
  nextRunDate?: LocalDate;
  categoryId?: number;
  active?: boolean;
}
export interface RecurringResponse {
  id: number;
  amount: number;
  description: string | null;
  merchant: string | null;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  nextRunDate: LocalDate;
  active: boolean;
  categoryId: number;
  categoryName: string;
  categoryType: CategoryType;
}

// ---- Analytics -------------------------------------------------------------
export interface CategorySpendSummary {
  categoryId: number;
  categoryName: string;
  totalAmount: number;
}
export interface MerchantSpendSummary {
  merchant: string;
  totalAmount: number;
  transactionCount: number;
}
export interface DashboardSummaryResponse {
  month: number;
  year: number;
  totalSpent: number;
  totalIncome: number;
  previousMonthSpent: number;
  monthOverMonthChangeAmount: number;
  monthOverMonthChangePercent: number;
  categoryBreakdown: CategorySpendSummary[];
  topMerchants: MerchantSpendSummary[];
}

// ---- Notifications ---------------------------------------------------------
export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: DateTime;
}

export interface NotificationUnreadCount {
  unreadCount: number;
}

// ---- AI Copilot -----------------------------------------------------------
export type CopilotIntent = 'GENERAL' | 'ANALYTICS' | 'ACTION';
export type CopilotMessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';
export type ExecutionStepType = 'ROUTER' | 'AGENT' | 'TOOL' | 'RAG';

export interface ExecutionStep {
  stepOrder: number;
  stepType: ExecutionStepType;
  label: string;
  detail?: string | null;
}

export interface PendingActionDto {
  actionId: string;
  type: 'EXPENSE' | 'INCOME';
  amount: number;
  categoryId: number;
  categoryName: string;
  date: LocalDate;
  description: string;
  merchant: string | null;
  paymentMethod: string;
}

export interface CopilotAskRequest {
  conversationId: string | null;
  question: string;
}

export interface CopilotAskResponse {
  conversationId: string;
  intent: CopilotIntent;
  answer: string;
  pendingAction: PendingActionDto | null;
}

export interface CopilotStreamMeta {
  conversationId: string;
  intent: CopilotIntent;
  intents: string[];
}

export interface CopilotStreamStatus {
  step: CopilotIntent;
  label: string;
}

export interface CopilotStreamAction {
  conversationId: string;
  intent: 'ACTION';
  answer: string;
  pendingAction: PendingActionDto | null;
}

export interface CopilotStreamDone {
  conversationId: string;
  intent: string;
  intents: string[];
}

export interface CopilotMessage {
  id: number;
  role: CopilotMessageRole;
  content: string;
  createdAt: DateTime;
  steps?: ExecutionStep[];
}

export interface CopilotConversation {
  id: string;
  title: string;
  createdAt: DateTime;
  updatedAt: DateTime;
}

export interface CopilotActionResponse {
  actionId: string;
  status: 'CONFIRMED' | 'CANCELLED';
  message: string;
  record?: unknown;
}

export interface AiUsageBreakdown {
  agentName: string;
  modelName: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AiUsageSummary {
  days: number;
  since: DateTime;
  totalTokens: number;
  breakdown: AiUsageBreakdown[];
}

// ---- Monthly snapshots -----------------------------------------------------
export interface MonthlySnapshot {
  id: number;
  year: number;
  month: number;
  totalIncome: number;
  totalSpent: number;
  savingsRate: number;
  topCategory: string | null;
  topMerchant: string | null;
  createdAt: DateTime;
}
