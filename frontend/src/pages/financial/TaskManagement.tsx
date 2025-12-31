import { useState, useEffect } from 'react';
import { Plus, CheckCircle, Eye, Trash2, BarChart3, ChevronDown, LogOut } from 'lucide-react';
import NewAnalysisModal from '../../shared/components/NewAnalysisModal';
import { logout, handleApiError, getFinancialAnalysisTasks, deleteFinancialAnalysis, createFinancialAnalysis, login, searchCompany } from '../../api/client.js';

interface Task {
  id: string;
  title: string;
  company: string;
  status: 'completed' | 'processing' | 'pending';
  startTime: string;
  endTime?: string;
  analysisComplete: boolean;
  dataComplete: boolean;
  dataCollectionComplete: boolean;
  dataCalculationComplete: boolean;
  type: 'search' | 'upload';
  financialReportId?: number;
  companyId?: number;
  industry?: string;
  backendStatus?: number;
}

const mapBackendStatus = (status: number): {
  displayStatus: 'completed' | 'processing' | 'pending';
  dataCollectionComplete: boolean;
  dataCalculationComplete: boolean;
} => {
  switch (status) {
    case 3:
      return {
        displayStatus: 'completed',
        dataCollectionComplete: true,
        dataCalculationComplete: true
      };
    case 2:
      return {
        displayStatus: 'processing',
        dataCollectionComplete: true,
        dataCalculationComplete: false
      };
    case 1:
      return {
        displayStatus: 'processing',
        dataCollectionComplete: false,
        dataCalculationComplete: false
      };
    case 0:
    default:
      return {
        displayStatus: 'pending',
        dataCollectionComplete: false,
        dataCalculationComplete: false
      };
  }
};

interface TaskManagementProps {
  onHomeClick: () => void;
  onViewDetails: (taskType: 'search' | 'upload', companyId?: number, companyName?: string, industry?: string, financialReportId?: number) => void;
  onLogout: () => void;
}

export default function TaskManagement({ onHomeClick, onViewDetails, onLogout }: TaskManagementProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = async (showLoading: boolean = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const userId = localStorage.getItem('userId');
      if (!userId) {
        throw new Error('用户未登录');
      }

      const response = await getFinancialAnalysisTasks(parseInt(userId));
      if (response.code === 1 && response.data && Array.isArray(response.data)) {

        const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');

        const mappedTasks: Task[] = response.data.map((task) => {

          const companyInfo = task.id ? taskCompanyMap[task.id] : undefined;

          const statusInfo = mapBackendStatus(task.status || 0);

          const finalCompanyId = (task as any).companyId || companyInfo?.companyId;
          const finalIndustry = (task as any).industry || companyInfo?.industry || '综合';

          if (finalCompanyId && task.id && !companyInfo) {
            const updatedTaskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
            updatedTaskCompanyMap[task.id] = {
              companyId: finalCompanyId,
              companyName: task.companyName,
              industry: finalIndustry
            };
            localStorage.setItem('taskCompanyMap', JSON.stringify(updatedTaskCompanyMap));

          }

          return {
            id: task.id?.toString() || '',
            title: task.analysisName || `${task.companyName}财务报告分析`,
            company: task.companyName || '',
            status: statusInfo.displayStatus,
            startTime: task.createTime || '',
            endTime: task.endTime,
            analysisComplete: statusInfo.dataCollectionComplete,
            dataComplete: statusInfo.dataCalculationComplete,
            dataCollectionComplete: statusInfo.dataCollectionComplete,
            dataCalculationComplete: statusInfo.dataCalculationComplete,
            type: task.financialReportId ? 'upload' : 'search',
            financialReportId: task.financialReportId,
            companyId: finalCompanyId,
            industry: finalIndustry,
            backendStatus: task.status
          };
        });

        // 按照创建时间排序（最新的在前面）
        const sortedTasks = mappedTasks.sort((a, b) => {
          return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
        });

        setTasks(sortedTasks);
      }
    } catch (error) {
      const errorInfo = handleApiError(error);
      setError(errorInfo.message);

    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchTasks(true);

    const interval = setInterval(() => {
      fetchTasks();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return '分析完成';
      case 'processing':
        return '分析中';
      case 'pending':
        return '等待中';
      default:
        return '未知';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'from-green-600 to-green-700';
      case 'processing':
        return 'from-yellow-600 to-yellow-700';
      case 'pending':
        return 'from-gray-600 to-gray-700';
      default:
        return 'from-gray-600 to-gray-700';
    }
  };

  const handleLogout = async () => {
    if (window.confirm('确定要退出登录吗？')) {
      try {
        await logout();
        onLogout();
      } catch (error) {
        const errorInfo = handleApiError(error);

        onLogout();
      }
    }
    setIsUserMenuOpen(false);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      try {
        const response = await deleteFinancialAnalysis(parseInt(taskId));
        if (response.code === 1) {

          const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
          if (taskCompanyMap[taskId]) {
            delete taskCompanyMap[taskId];
            localStorage.setItem('taskCompanyMap', JSON.stringify(taskCompanyMap));
          }

          await fetchTasks();
        } else {
          throw new Error(response.msg || '删除失败');
        }
      } catch (error) {
        const errorInfo = handleApiError(error);
        alert(`删除失败: ${errorInfo.message}`);
      }
    }
  };

  const handleViewDetails = async (task: Task) => {
    if (task.status !== 'completed') {
      return;
    }

    try {
      let companyId = task.companyId;
      let industry = task.industry || '综合';

      if (task.type === 'search' && task.company) {

        if (!companyId) {
          const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
          const companyInfo = task.id ? taskCompanyMap[task.id] : undefined;
          if (companyInfo && companyInfo.companyId) {
            companyId = companyInfo.companyId;
            industry = companyInfo.industry || industry;

          }
        }

        if (!companyId) {
          try {
            const searchResponse = await searchCompany(task.company);
            if (searchResponse.code === 1 && searchResponse.data && searchResponse.data.length > 0) {

              companyId = searchResponse.data[0].id;

              const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
              if (task.id) {

                industry = searchResponse.data[0].industry || task.industry || '综合';

                taskCompanyMap[task.id] = {
                  companyId: companyId,
                  companyName: task.company,
                  industry: industry
                };
                localStorage.setItem('taskCompanyMap', JSON.stringify(taskCompanyMap));
              }
            } else {
            }
          } catch (searchError) {

          }
        }
      } else if (task.type === 'search') {

        if (!companyId && task.id) {
          const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
          const companyInfo = taskCompanyMap[task.id];
          if (companyInfo && companyInfo.companyId) {
            companyId = companyInfo.companyId;
            industry = companyInfo.industry || industry;
          }
        }
      }

      if (!companyId) {
        alert('无法获取公司信息，请重试');

        return;
      }

      const companyName = task.company;
      const financialReportId = task.financialReportId;

      onViewDetails(task.type, companyId, companyName, industry, financialReportId);
    } catch (error) {
      const errorInfo = handleApiError(error);

      const companyName = task.company;

      if (!task.companyId) {
        alert('无法获取公司信息，请重试');
        return;
      }
      onViewDetails(task.type, task.companyId, companyName, task.industry || '综合', task.financialReportId);
    }
  };

  const handleCreateTask = async (company: {
    name: string;
    code: string;
    industry: string;
    taskId?: number;
    financialReportId?: number;
    id?: number;
    reportPeriod?: string;
    reportDate?: string;
  }, type: 'search' | 'upload') => {
    try {
      if (type === 'upload') {
        if (company.taskId) {
          const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
          const taskInfo = {
            companyId: company.id,
            companyName: company.name, // 保存真实的财报名称
            industry: company.industry,
            financialReportId: company.financialReportId,
            reportPeriod: company.reportPeriod || '2024年年报', // 保存报告期
            reportDate: company.reportDate || '2024/12/31' // 保存报告日期
          };
          taskCompanyMap[company.taskId] = taskInfo;
          localStorage.setItem('taskCompanyMap', JSON.stringify(taskCompanyMap));
        }
        await fetchTasks();
        setIsModalOpen(false);
        return;
      }
      const loginResponse = await login('admin', '1234');
      if (loginResponse.code !== 1) {
        throw new Error('登录失败');
      }

      const token = (loginResponse.data as any).token;
      localStorage.setItem('token', token);

      const searchResponse = await searchCompany(company.name);
      if (searchResponse.code !== 1 || !searchResponse.data || searchResponse.data.length === 0) {
        throw new Error('未找到该公司信息');
      }

      const companyId = searchResponse.data[0].id;

      const userId = localStorage.getItem('userId');
      if (!userId) {
        throw new Error('用户未登录');
      }

      const taskData = {
        analysisName: `${company.name}财务报告分析`,
        companyId: companyId,
        companyName: company.name,
        industry: company.industry || '综合',
        stockCode: company.code,
        userId: Number(userId),
        createTime: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).replace(/\//g, '-')
      };

      const response = await createFinancialAnalysis(taskData);
      if (response.code === 1) {
        if (response.data && (response.data as any).id) {
          const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
          const taskInfo = {
            companyId: companyId,
            companyName: company.name,
            industry: company.industry || searchResponse.data[0].industry || '综合'
          };

          taskCompanyMap[(response.data as any).id] = taskInfo;
          localStorage.setItem('taskCompanyMap', JSON.stringify(taskCompanyMap));
        }
        await fetchTasks();
        setIsModalOpen(false);
      } else {
        throw new Error(response.msg || '创建任务失败');
      }
    } catch (error) {
      const errorInfo = handleApiError(error);
      alert(`创建任务失败: ${errorInfo.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {}
      <header className="bg-gray-900/50 backdrop-blur-sm border-b border-blue-500/20 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-blue-400 text-xl font-bold">AI智能财报分析</h1>
            </div>
            <nav className="flex items-center gap-8">
              <button
                onClick={onHomeClick}
                className="text-gray-300 hover:text-white transition-colors"
              >
                首页
              </button>
              <button className="text-blue-400 font-medium">财报分析</button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">L</span>
                </div>
                <span>admin</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {}
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-blue-500/20 rounded-lg shadow-xl z-[9999]">
                  <div className="py-2">
                    <div className="px-4 py-2 border-b border-blue-500/20">
                      <div className="text-white font-medium">admin</div>

                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {}
      {isUserMenuOpen && (
        <div
          className="fixed inset-0 z-[9998]"
          onClick={() => setIsUserMenuOpen(false)}
        />
      )}
      {}
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">财报分析任务</h2>
              <p className="text-gray-300">管理和查看您的财务分析任务</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              新建分析
            </button>
          </div>

          {}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-400">加载任务列表中...</span>
            </div>
          )}

          {}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-400">{error}</p>
              <button
                onClick={fetchTasks}
                className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                重试
              </button>
            </div>
          )}

          {}
          {!loading && !error && (
            <>
              {}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 bg-gray-900/50 backdrop-blur-sm rounded-lg px-4 py-2 border border-blue-500/20">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    <span className="text-white">已完成</span>
                    <span className="text-blue-400 font-bold">4,250</span>
                    <span className="text-gray-400">个财报分析任务</span>
                  </div>
                  <div className="flex items-center gap-2 bg-green-500/20 text-green-400 px-3 py-1 rounded-lg text-sm">
                    <Plus className="w-4 h-4" />
                    <span>实时更新</span>
                  </div>
                </div>
              </div>

              {}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-3 px-8 py-2 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                >
                  <Plus className="w-5 h-5" />
                  新建分析任务
                </button>
              </div>

              {}
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6 hover:bg-gray-900/70 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <h3 className="text-white text-lg font-medium">{task.title}</h3>
                          <span className={`bg-gradient-to-r ${getStatusColor(task.status)} text-white px-3 py-1 rounded-lg text-sm`}>
                            {getStatusText(task.status)}
                          </span>
                          {}
                          {import.meta.env.DEV && (
                            <span className="bg-gray-600 text-gray-300 px-2 py-1 rounded text-xs">
                              状态码: {task.backendStatus}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-6 text-sm text-gray-400">
                          <div className="flex items-center gap-2">
                            <span>企业:</span>
                            <span className="text-blue-400">{task.company}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span>开始时间:</span>
                            <span className="text-white">{task.startTime}</span>
                          </div>
                          {task.endTime && (
                            <div className="flex items-center gap-2">
                              <span>结束时间:</span>
                              <span className="text-white">{task.endTime}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              task.analysisComplete ? 'bg-green-400 animate-pulse' : 'bg-gray-600'
                            }`}></div>
                            <span className={`text-sm ${task.analysisComplete ? 'text-green-400' : 'text-gray-400'}`}>
                              采集数据
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${
                              task.dataComplete ? 'bg-green-400 animate-pulse' : 'bg-gray-600'
                            }`}></div>
                            <span className={`text-sm ${task.dataComplete ? 'text-green-400' : 'text-gray-400'}`}>
                              计算数据
                            </span>
                          </div>
                        </div>

                        {}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={task.status === 'completed' ? () => handleViewDetails(task) : undefined}
                            disabled={task.status !== 'completed'}
                            className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                              task.status === 'completed'
                                ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                                : task.dataCollectionComplete && !task.dataCalculationComplete
                                ? 'bg-yellow-600 text-white cursor-not-allowed'
                                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Eye className="w-4 h-4" />
                            {task.status === 'completed'
                              ? '查看详情'
                              : task.dataCollectionComplete && !task.dataCalculationComplete
                              ? 'AI分析中...'
                              : '分析中...'}
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            删除任务
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

        <NewAnalysisModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onCreateTask={(company, type) => handleCreateTask(company, type)}
        />
    </div>
  );
}
