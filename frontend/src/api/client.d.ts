import { AxiosInstance } from 'axios';

export interface ApiResponse<T = unknown> {
  code: number;
  message?: string;
  msg?: string;
  data?: T;
  token?: string;
  access_token?: string;
}

export interface ErrorInfo {
  status: number;
  message: string;
  data: unknown;
}

export interface TaskParams {
  [key: string]: unknown;
}

export interface UploadParams {
  file: File;
  type?: string;
}

export interface SystemConfig {
  [key: string]: unknown;
}

export interface NotificationParams {
  [key: string]: unknown;
}

// API Client
export declare const apiClient: AxiosInstance;

// 用户认证相关API
export declare function login(username: string, password: string): Promise<ApiResponse>;
export declare function logout(): Promise<ApiResponse>;

export interface FinancialAnalysisDTO {
  analysisName?: string;
  companyName?: string;
  industry?: string;
  pdfFile?: File;
  reportTime?: string;
  reportYear?: number;
  stockCode?: string;
  userId?: number;
}

export interface FinancialAnalysisVO {
  analysisName?: string;
  companyName?: string;
  createTime?: string;
  endTime?: string;
  financialReportId?: number;
  id?: number;
  status?: number;
}

export interface Company {
  companyName?: string;
  id?: number;
  industry?: string;
  stockCode?: string;
}

export interface FinancialReportVO {
  balanceSheet?: object;
  cashFlow?: object;
  companyName?: string;
  incomeStatement?: object;
  industry?: string;
  reportTime?: string;
  reportYear?: number;
  stockCode?: string;
}

export interface FinancialIndicatorsVO {
  growthEfficiency?: object;
  profitability?: object;
  reportTime?: string;
  reportYear?: number;
  riskWarning?: object;
  valuation?: object;
}

export declare function getAIFinancialAnalysis(companyId: number, companyName: string, reportYear?: number, reportTime?: string): Promise<unknown>;

// 财务分析任务相关接口
export declare function getTaskCount(): Promise<ApiResponse>;
export declare function searchCompany(query: string): Promise<ApiResponse<Company[]>>;
export declare function getFinancialAnalysisTasks(userId: number): Promise<ApiResponse<FinancialAnalysisVO[]>>;
export declare function createFinancialAnalysisWithUpload(data: FinancialAnalysisDTO): Promise<ApiResponse>;
export declare function createFinancialAnalysis(data: unknown): Promise<ApiResponse>;
export declare function deleteFinancialAnalysis(id: number): Promise<ApiResponse>;

// 财务报表相关接口
export declare function getFinancialReportData(scope: number, reportTime: number, companyId: number, reportYear: number): Promise<ApiResponse<FinancialReportVO[]>>;
export declare function getFinancialReportIndicators(scope: number, companyId: number, reportYear: number, reportTime?: number): Promise<ApiResponse<FinancialIndicatorsVO[]>>;
export declare function getUploadedFinancialReportData(financialReportId: number): Promise<ApiResponse<FinancialReportVO>>;
export declare function getUploadedFinancialReportIndicators(financialReportId: number): Promise<ApiResponse<FinancialIndicatorsVO>>;

// 行业指标相关接口
export declare function getIndustryTop(industry: string, reportYear: number, reportTime: string): Promise<ApiResponse>;
export declare function getIndustryAvg(industry: string, reportYear: number, reportTime: string): Promise<ApiResponse>;
export declare function getCurrentIndustryMetrics(data: {
  companyId?: number;
  financialReportId?: number;
  reportTime?: string;
  reportYear?: number;
  upload?: boolean;
}): Promise<ApiResponse>;

// 兼容性接口（保持向后兼容）
export declare function getFinancialReports(params?: TaskParams): Promise<ApiResponse>;
export declare function getFinancialReportDetail(id: string): Promise<ApiResponse>;
export declare function createFinancialReport(data: unknown): Promise<ApiResponse>;

// 任务管理相关API
export declare function getTasks(params?: TaskParams): Promise<ApiResponse>;
export declare function getTaskDetail(id: string): Promise<ApiResponse>;
export declare function createTask(data: unknown): Promise<ApiResponse>;
export declare function updateTask(id: string, data: unknown): Promise<ApiResponse>;
export declare function deleteTask(id: string): Promise<ApiResponse>;
export declare function updateTaskStatus(id: string, status: string): Promise<ApiResponse>;
export declare function assignTask(id: string, assigneeId: string): Promise<ApiResponse>;

// AI分析相关API
export declare function getAIAnalysis(params?: TaskParams): Promise<ApiResponse>;
export declare function createAIAnalysis(data: unknown): Promise<ApiResponse>;
export declare function getChatResponse(message: string, context?: unknown): Promise<ApiResponse>;
export declare function getAIRecommendations(type: string, data?: unknown): Promise<ApiResponse>;
export declare function getAIReport(reportType: string, params?: TaskParams): Promise<ApiResponse>;

// 数据分析相关API
export declare function getDataStatistics(params?: TaskParams): Promise<ApiResponse>;
export declare function getTrendAnalysis(params?: TaskParams): Promise<ApiResponse>;
export declare function getComparisonAnalysis(params?: TaskParams): Promise<ApiResponse>;

// 文件上传相关API
export declare function uploadFile(file: File, type?: string): Promise<ApiResponse>;
export declare function deleteFile(fileId: string): Promise<ApiResponse>;
export declare function getFileList(params?: TaskParams): Promise<ApiResponse>;

// 系统配置相关API
export declare function getSystemConfig(): Promise<ApiResponse>;
export declare function updateSystemConfig(config: SystemConfig): Promise<ApiResponse>;
export declare function getSystemStatus(): Promise<ApiResponse>;
export declare function getSystemLogs(params?: TaskParams): Promise<ApiResponse>;

// 通知相关API
export declare function getNotifications(params?: NotificationParams): Promise<ApiResponse>;
export declare function markNotificationAsRead(id: string): Promise<ApiResponse>;
export declare function deleteNotification(id: string): Promise<ApiResponse>;

// 工具函数
export declare function handleApiError(error: unknown): ErrorInfo;
export declare function setAuthToken(token: string): void;
export declare function clearAuthToken(): void;
export declare function getAuthToken(): string | null;
export declare function isAuthenticated(): boolean;