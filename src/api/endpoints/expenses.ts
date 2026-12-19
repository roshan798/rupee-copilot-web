import { request, requestData } from "../client";
import type {
    CategorySpendSummary,
    CreateExpenseRequest,
    ExpenseListParams,
    ExpenseResponse,
    Page,
    SummaryRangeParams,
    UpdateExpenseRequest,
} from "../types";

export const expensesApi = {
    list: (params: ExpenseListParams) =>
        requestData<Page<ExpenseResponse>>({
            url: "/api/v1/expenses",
            method: "GET",
            params,
        }),
    getById: (id: number) =>
        requestData<ExpenseResponse>({
            url: `/api/v1/expenses/${id}`,
            method: "GET",
        }),
    create: (body: CreateExpenseRequest) =>
        requestData<ExpenseResponse>({
            url: "/api/v1/expenses",
            method: "POST",
            data: body,
        }),
    update: (id: number, body: UpdateExpenseRequest) =>
        requestData<ExpenseResponse>({
            url: `/api/v1/expenses/${id}`,
            method: "PUT",
            data: body,
        }),
    remove: (id: number) =>
        request<void>({ url: `/api/v1/expenses/${id}`, method: "DELETE" }),

    totalByType: (params: SummaryRangeParams) =>
        requestData<number>({
            url: "/api/v1/expenses/summary/total",
            method: "GET",
            params,
        }),
    categorySummary: (params: SummaryRangeParams) =>
        requestData<CategorySpendSummary[]>({
            url: "/api/v1/expenses/summary/by-category",
            method: "GET",
            params,
        }),
};
