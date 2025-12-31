// 后端数据类型定义，确保与Java DTO/VO类型完全匹配

// ============== 基础响应类型 ==============
export interface Result<T = unknown> {
  code: number;
  msg: string;
  data?: T;
}

// ============== 用户相关类型 ==============
export interface UserLoginDTO {
  username: string;
  password: string;
}

export interface UserLoginVO {
  id: number;
  userName: string;
  name?: string;
  token: string;
}

// ============== 公司相关类型 ==============
export interface Company {
  id: number;
  companyName: string;
  stockCode: string;
  industry: string;
}

// ============== 财务分析任务相关类型 ==============
export interface FinancialAnalysisDTO {
  userId: number;
  companyName: string;
  stockCode: string;
  analysisName: string;
  pdfFile: File;
  reportYear: number;
  reportTime: string;
  industry: string;
}

export interface FinancialAnalysisDTO2 {
  userId: number;
  companyId?: number;
  analysisName: string;
  companyName: string;
  stockCode: string;
  industry: string;
  // 注意：createTime由后端自动生成，前端不传递
}

export interface FinancialAnalysisVO {
  id: number;
  companyName: string;
  analysisName: string;
  createTime: string; // 格式: "yyyy-MM-dd HH:mm:ss"
  endTime?: string;
  status: number; // 0=处理中, 1=完成
  financialReportId?: number;
}

// ============== 财务报表相关类型 ==============
export interface FinancialReportVO {
  companyName: string;
  stockCode: string;
  industry: string;
  reportTime: string;
  reportYear: number;
  balanceSheet: Record<string, unknown>; // JSON对象
  incomeStatement: Record<string, unknown>; // JSON对象
  cashFlow: Record<string, unknown>; // JSON对象
}

export interface FinancialIndicatorsVO {
  reportTime: string;
  reportYear: number;
  profitability: Record<string, unknown>; // JSON对象
  riskWarning: Record<string, unknown>; // JSON对象
  growthEfficiency: Record<string, unknown>; // JSON对象
  valuation: Record<string, unknown>; // JSON对象
}

// ============== 行业指标相关类型 ==============
export interface IndustryDTO {
  companyId?: number;
  financialReportId?: number;
  reportTime?: string;
  reportYear?: number;
  upload?: boolean;
}

export interface IndustryVO {
  GrossProfitMargin: number;
  NetProfitMargin: number;
  DebtToAssetRatio: number;
  EquityMultiplier: number;
  AccountsReceivableTurnover: number;
  InventoryTurnover: number;
  OperatingIncomeGrowthRate: number;
  NetProfitGrowthRate: number;
  NetAssetPerShare: number;
  OperatingCashFlowPerShare: number;
}

export interface IndustryMaxVO {
  maxGrossProfitMargin: number;
  maxNetProfitMargin: number;
  maxDebtToAssetRatio: number;
  maxEquityMultiplier: number;
  maxAccountsReceivableTurnover: number;
  maxInventoryTurnover: number;
  maxOperatingIncomeGrowthRate: number;
  maxNetProfitGrowthRate: number;
  maxNetAssetPerShare: number;
  maxOperatingCashFlowPerShare: number;
}

export interface IndustryAvgVO {
  avgGrossProfitMargin: number;
  avgNetProfitMargin: number;
  avgDebtToAssetRatio: number;
  avgEquityMultiplier: number;
  avgAccountsReceivableTurnover: number;
  avgInventoryTurnover: number;
  avgOperatingIncomeGrowthRate: number;
  avgNetProfitGrowthRate: number;
  avgNetAssetPerShare: number;
  avgOperatingCashFlowPerShare: number;
}

// ============== 前端特有类型 ==============
export interface Task {
  id: string;
  title: string;
  company: string;
  status: 'completed' | 'processing' | 'pending';
  startTime: string;
  endTime?: string;
  analysisComplete: boolean;
  dataComplete: boolean;
  type: 'search' | 'upload';
  financialReportId?: number;
  companyId?: number; // 添加companyId字段
}

export interface CompanySearchResult {
  id?: number;
  name: string;
  code: string;
  industry: string;
}

// ============== API响应类型 ==============
export interface ApiResponse<T = unknown> {
  code: number;
  msg: string;
  data?: T;
}

export interface ErrorInfo {
  status: number;
  message: string;
  data: unknown;
}

// ============== 报告期枚举 ==============
export enum ReportTime {
  Q1 = '一季度',
  Q2 = '半年度', 
  Q3 = '三季度',
  ANNUAL = '年度报告'
}

// ============== 任务状态枚举 ==============
export enum TaskStatus {
  PENDING = 0,
  COMPLETED = 1
}

// ============== 查询范围枚举 ==============
export enum QueryScope {
  SINGLE_YEAR = 1,
  MULTI_YEAR = 2
}