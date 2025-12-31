import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      
      config.headers.token = token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    
    const { code, msg, data } = response.data;
    if (code === 1) {
      return response.data; 
    } else {
      
      const error = new Error(msg || '请求失败');
      error.code = code;
      error.data = data;
      return Promise.reject(error);
    }
  },
  (error) => {
    
    if (error.response) {
      const { status, data } = error.response;
      switch (status) {
        case 400:
          
          break;
        case 401:

          localStorage.removeItem('token');
          localStorage.removeItem('userId');
          localStorage.removeItem('userName');
          window.location.href = '/login';
          break;
        case 403:
          
          break;
        case 404:
          
          break;
        case 500:
          
          break;
        default:
          
      }
    } else if (error.request) {
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        
        error.message = '请求超时，文件上传和解析需要较长时间，请稍后重试';
      } else if (error.message?.includes('cancel') || error.message?.includes('取消')) {
        
        error.message = '请求已取消';
      } else {
        
        error.message = '网络连接错误，请检查网络连接';
      }
    } else {
      if (error.message?.includes('cancel') || error.message?.includes('取消')) {
        error.message = '请求已取消';
      }
      
    }
    return Promise.reject(error);
  }
);

export const login = async (username, password) => {
  return apiClient.post('/user/login', { username, password });
};

export const logout = async () => {
  try {
    const response = await apiClient.post('/user/logout');
    
    clearAuthToken();
    
    localStorage.removeItem('remember_user');
    return response;
  } catch (error) {
    
    clearAuthToken();
    localStorage.removeItem('remember_user');
    throw error;
  }
};

export const getTaskCount = async () => {
  return apiClient.post('/financial-analysis/count');
};

export const searchCompany = async (query) => {
  return apiClient.post('/financial-analysis/search', null, { 
    params: { query },
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const getFinancialAnalysisTasks = async (userId) => {
  return apiClient.post('/financial-analysis/list', null, { 
    params: { userId },
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const createFinancialAnalysisWithUpload = async (data) => {
  return apiClient.post('/financial-analysis/createWithUpload', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    timeout: 300000
  });
};

export const createFinancialAnalysis = async (data) => {
  return apiClient.post('/financial-analysis/create', data);
};

export const deleteFinancialAnalysis = async (id) => {
  return apiClient.delete(`/financial-analysis/delete/${id}`, {
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const getRiskAnalysisStream = async (balanceSheet, incomeStatement, cashFlow, companyName, reportYear, reportTime) => {
  const PYTHON_SERVICE_URL = import.meta.env.VITE_PYTHON_SERVICE_URL || 'http://localhost:8000';
  
  const response = await fetch(`${PYTHON_SERVICE_URL}/analyze-risk-stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      balance_sheet: balanceSheet,
      income_statement: incomeStatement,
      cash_flow: cashFlow,
      company_name: companyName,
      report_year: reportYear,
      report_time: reportTime
    })
  });

  if (!response.ok) {
    throw new Error(`风险分析请求失败: ${response.statusText}`);
  }

  return response;
};

export const getAIFinancialAnalysis = async (companyId, companyName, reportYear, reportTime, financialReportId = null) => {
  const token = localStorage.getItem('token');

  const requestBody = {};

  if (financialReportId) {
    requestBody.financial_report_id = financialReportId;
    
    if (companyName) {
      requestBody.company_name = companyName;
    }
  } else {
    
    requestBody.company_id = companyId;
    requestBody.company_name = companyName;
    requestBody.report_year = reportYear || new Date().getFullYear();
    requestBody.report_time = reportTime || '年度报告';
  }

  const response = await fetch('http://localhost:8000/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'token': token })
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  if (!response.body) {
    throw new Error('ReadableStream not supported in this browser.');
  }

  return response;
};

export const getFinancialReportData = async (scope, reportTime, companyId, reportYear) => {

  let reportTimeNumber;
  switch(reportTime) {
    case '一季度':
    case 'Q1':
      reportTimeNumber = 1;
      break;
    case '半年度':
    case 'Q2':
      reportTimeNumber = 2;
      break;
    case '三季度':
    case 'Q3':
      reportTimeNumber = 3;
      break;
    case '年度报告':
    case 'ANNUAL':
      reportTimeNumber = 4;
      break;
    default:
      
      reportTimeNumber = parseInt(reportTime) || 1;
  }
  
  return apiClient.post('/financial-report/getFinancialReportData', null, { 
    params: { scope, ReportTime: reportTimeNumber, CompanyId: companyId, reportYear },
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const getFinancialReportIndicators = async (scope, companyId, reportYear,reportTime) => {
  return apiClient.post('/financial-report/getFinancialReportIndicators', null, { 
    params: { scope, CompanyId: companyId, reportYear,reportTime },
    headers: {
      'Content-Type': 'application/json'
    }
  });
};

export const getUploadedFinancialReportData = async (financialReportId) => {
  return apiClient.get(`/financial-report/uploadFinancialReports/${financialReportId}/data`, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

export const getUploadedFinancialReportIndicators = async (financialReportId) => {
  return apiClient.get(`/financial-report/uploadFinancialReports/${financialReportId}/indicators`, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

export const getIndustryTop = async (industry, reportYear, reportTime) => {
  return apiClient.post('/industry/getIndustryTop', null, {
    params: { industry, reportYear, reportTime }
  });
};

export const getIndustryAvg = async (industry, reportYear, reportTime) => {
  return apiClient.post('/industry/getIndustryAvg', null, {
    params: { industry, reportYear, reportTime }
  });
};

export const getCurrentIndustryMetrics = async (data) => {
  return apiClient.post('/industry/getCurrentIndustryMetrics1', data);
};

export const getTasks = async (params = {}) => {
  const userId = params.userId || localStorage.getItem('userId');
  return getFinancialAnalysisTasks(userId);
};

export const getTaskDetail = async (id) => {
  return getUploadedFinancialReportData(id);
};

export const createTask = async (data) => {
  return createFinancialAnalysis(data);
};

export const updateTask = async (id, data) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: null });
};

export const deleteTask = async (id) => {
  return deleteFinancialAnalysis(id);
};

export const updateTaskStatus = async (id, status) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: null });
};

export const assignTask = async (id, assigneeId) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: null });
};

export const getAIAnalysis = async (params = {}) => {

  return Promise.resolve({ code: 1, msg: 'success', data: [] });
};

export const createAIAnalysis = async (data) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: 'AI分析任务已创建' });
};

export const getChatResponse = async (message, context = null) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: '这是一个模拟的AI回复' });
};

export const getAIRecommendations = async (type, data = null) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: [] });
};

export const getAIReport = async (reportType, params = {}) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: {} });
};

export const getDataStatistics = async (params = {}) => {
  try {
    const taskCount = await getTaskCount();
    return Promise.resolve({ 
      code: 1, 
      msg: 'success', 
      data: { 
        totalTasks: taskCount.data || 0,
        completedTasks: 0,
        pendingTasks: taskCount.data || 0
      } 
    });
  } catch (error) {
    return Promise.resolve({ code: 1, msg: 'success', data: { totalTasks: 0, completedTasks: 0, pendingTasks: 0 } });
  }
};

export const getTrendAnalysis = async (params = {}) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: [] });
};

export const getComparisonAnalysis = async (params = {}) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: [] });
};

export const uploadFile = async (file, type = null) => {
  const formData = new FormData();
  formData.append('pdfFile', file);
  if (type) formData.append('type', type);
  
  return Promise.resolve({ code: 1, msg: 'success', data: { fileId: Date.now() } });
};

export const deleteFile = async (fileId) => {
  
  return Promise.resolve({ code: 1, msg: 'success', data: null });
};

export const getFileList = async (params = {}) => {
  const userId = params.userId || localStorage.getItem('userId');
  try {
    const tasks = await getFinancialAnalysisTasks(userId);
    const files = tasks.data?.map(task => ({
      id: task.id,
      name: task.analysisName,
      type: 'financial-analysis',
      uploadTime: task.createTime,
      companyName: task.companyName
    })) || [];
    return Promise.resolve({ code: 1, msg: 'success', data: files });
  } catch (error) {
    return Promise.resolve({ code: 1, msg: 'success', data: [] });
  }
};

export const getSystemConfig = async () => {
  return apiClient.get('/system/config');
};

export const updateSystemConfig = async (config) => {
  return apiClient.put('/system/config', config);
};

export const getSystemStatus = async () => {
  return apiClient.get('/system/status');
};

export const getSystemLogs = async (params = {}) => {
  return apiClient.get('/system/logs', { params });
};

export const getNotifications = async (params = {}) => {
  return apiClient.get('/notifications', { params });
};

export const markNotificationAsRead = async (id) => {
  return apiClient.patch(`/notifications/${id}/read`);
};

export const deleteNotification = async (id) => {
  return apiClient.delete(`/notifications/${id}`);
};

export const handleApiError = (error) => {
  if (error.response) {
    
    const { status, data } = error.response;
    
    return {
      status,
      message: data.msg || data.message || '服务器错误',
      data: data
    };
  } else if (error.request) {

    let message = '网络连接错误';
    
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      message = '请求超时，文件上传和解析需要较长时间，请稍后重试';
    } else if (error.message?.includes('cancel') || error.message?.includes('取消')) {
      message = '请求已取消';
    }
    
    return {
      status: 0,
      message: message,
      data: null
    };
  } else {

    let message = error.message || '未知错误';
    
    if (message.includes('cancel') || message.includes('取消')) {
      message = '请求已取消';
    } else if (message.includes('timeout')) {
      message = '请求超时，文件上传和解析需要较长时间，请稍后重试';
    }
    
    return {
      status: -1,
      message: message,
      data: null
    };
  }
};

export const setAuthToken = (token) => {
  localStorage.setItem('token', token);
};

export const clearAuthToken = () => {
  localStorage.removeItem('token');
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};