import React, { useState, useEffect } from 'react';
import { ArrowLeft, BarChart3, ChevronDown, LogOut } from 'lucide-react';
import { logout, handleApiError } from '../../api/client.js';
import Sidebar from '../../shared/layout/Sidebar';
import TabNavigation from '../../shared/components/TabNavigation';
import AnalysisFilters from '../../features/financial/AnalysisFilters';
import FinancialTable from '../../features/financial/FinancialTable';
import AIReviewPanel from '../../features/ai/AIReviewPanel';
import AIChatPanel from '../../features/ai/AIChatPanel';
import AIFinancialAnalysis from '../../features/ai/AIFinancialAnalysis';

interface FinancialDetailsPageProps {
  onBack: () => void;
  onHome: () => void;
  onLogout: () => void;
  taskType: 'search' | 'upload';
  companyId?: number;
  companyName?: string;
  industry?: string;
  financialReportId?: number;
}

const FinancialDetailsPage: React.FC<FinancialDetailsPageProps> = ({ onBack, onLogout, taskType, companyId, companyName, industry, financialReportId }) => {
  const [selectedItem, setSelectedItem] = useState('balance-sheet');
  const [selectedTimeRange, setSelectedTimeRange] = useState('5y');
  const [selectedPeriod, setSelectedPeriod] = useState('annual');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [currentCompanyId, setCurrentCompanyId] = useState<number | undefined>(companyId);
  const [currentCompanyName, setCurrentCompanyName] = useState<string | undefined>(companyName);
  const [currentIndustry, setCurrentIndustry] = useState<string | undefined>(industry);
  const [currentFinancialReportId, setCurrentFinancialReportId] = useState<number | undefined>(financialReportId);
  const [currentFinancialReportName, setCurrentFinancialReportName] = useState<string | undefined>();
  const [currentReportPeriod, setCurrentReportPeriod] = useState<string>('2024年年报');
  const [currentReportDate, setCurrentReportDate] = useState<string>('2024/12/31');
  const [selectedReportTime, setSelectedReportTime] = useState<string>('4');
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setCurrentCompanyId(companyId);
    setCurrentCompanyName(companyName);
    setCurrentIndustry(industry);
    setCurrentFinancialReportId(financialReportId);

    // 如果是上传任务，尝试从 localStorage 获取财报信息
    if (taskType === 'upload' && financialReportId) {
      const taskCompanyMap = JSON.parse(localStorage.getItem('taskCompanyMap') || '{}');
      // 查找匹配的财报信息
      const taskInfo = Object.values(taskCompanyMap).find((info: any) => 
        info.financialReportId === financialReportId
      );
      if (taskInfo) {
        setCurrentFinancialReportName((taskInfo as any).companyName || '上传的财报');
        // 设置报告期信息
        setCurrentReportPeriod((taskInfo as any).reportPeriod || '2024年年报');
        setCurrentReportDate((taskInfo as any).reportDate || '2024/12/31');
      } else {
        // 如果没有找到，尝试从任务列表中获取
        const tasks = JSON.parse(localStorage.getItem('financialTasks') || '[]');
        const task = tasks.find((t: any) => t.financialReportId === financialReportId);
        if (task) {
          setCurrentFinancialReportName(task.title || '上传的财报');
          setCurrentReportPeriod(task.reportPeriod || '2024年年报');
          setCurrentReportDate(task.reportDate || '2024/12/31');
        }
      }
    }

    if (taskType === 'search' && !companyId) {
      setHasError(true);
      setErrorMessage('缺少公司ID，无法加载财务数据。请返回任务列表重试。');
    } else if (taskType === 'upload' && !financialReportId) {
      setHasError(true);
      setErrorMessage('缺少财报ID，无法加载财务数据。请返回任务列表重试。');
    } else {
      setHasError(false);
      setErrorMessage('');
    }
  }, [companyId, companyName, industry, financialReportId, taskType]);

  const handleItemSelect = (itemId: string) => {
    setSelectedItem(itemId);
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

  const handleReportTimeChange = (reportTime: string) => {
    setSelectedReportTime(reportTime);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex">
      <Sidebar onItemSelect={handleItemSelect} selectedItem={selectedItem} />
      
      <div className="flex-1 flex flex-col">
        <header className="bg-gray-900/50 backdrop-blur-sm border-b border-blue-500/20 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                返回
              </button>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-blue-400 text-xl font-bold">AI智能财报分析</h1>
              </div>
              <nav className="flex items-center gap-8">
                <button 
                  onClick={() => onBack()}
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
                
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-blue-500/20 rounded-lg shadow-xl z-[9999]">
                    <div className="py-2">
                      <div className="px-4 py-2 border-b border-blue-500/20">
                        <div className="text-white font-medium">admin</div>
                        <div className="text-gray-400 text-sm"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        
        {isUserMenuOpen && (
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setIsUserMenuOpen(false)}
          />
        )}
        
        <main className="flex-1 p-6 overflow-y-auto">
          {hasError && (
            <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <p className="text-red-400">{errorMessage}</p>
              <button
                onClick={onBack}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                返回任务列表
              </button>
            </div>
          )}
          
          {!hasError && (
            <div className="mb-6">
              <TabNavigation 
                selectedItem={selectedItem}
                onItemSelect={handleItemSelect}
              />
            </div>
          )}
          
          {taskType === 'search' && (
            (selectedItem === 'balance-sheet' || 
             selectedItem === 'income-statement' || 
             selectedItem === 'cash-flow' ||
             selectedItem === 'profit-quality' ||
             selectedItem === 'risk-warning' ||
             selectedItem === 'growth-efficiency' ||
             selectedItem === 'valuation-value') && (
              <AnalysisFilters 
                currentView={selectedItem}
                taskType={taskType}
                companyName={currentCompanyName}  
                industry={currentIndustry}        
                selectedReportTime={selectedReportTime}
                onReportTimeChange={handleReportTimeChange}
              />
            )
          )}
          
          {taskType === 'upload' && (
            (selectedItem === 'balance-sheet' || 
             selectedItem === 'income-statement' || 
             selectedItem === 'cash-flow' ||
             selectedItem === 'profit-quality' ||
             selectedItem === 'risk-warning' ||
             selectedItem === 'growth-efficiency' ||
             selectedItem === 'industry-comparison' ||
             selectedItem === 'valuation-value') && (
              <AnalysisFilters 
                currentView={selectedItem}
                taskType={taskType}
                financialReportName={currentFinancialReportName}
                reportPeriod={currentReportPeriod}
                reportDate={currentReportDate}
              />
            )
          )}
          
          {selectedItem === 'ai-review' ? (
            <AIReviewPanel taskType={taskType} />
          ) : selectedItem === 'ai-chat' ? (
            <AIChatPanel />
          ) : selectedItem === 'ai-analysis' ? (
            <AIFinancialAnalysis 
              companyId={currentCompanyId}
              companyName={currentCompanyName}
              taskType={taskType}
              financialReportId={currentFinancialReportId}
            />
          ) : (
            !hasError && (
              <FinancialTable 
                timeRange={selectedTimeRange}
                selectedPeriod={selectedPeriod}
                taskType={taskType}
                selectedItem={selectedItem}
                companyId={currentCompanyId}
                industry={currentIndustry}
                reportTime={selectedReportTime}
                financialReportId={currentFinancialReportId}
              />
            )
          )}
        </main>
      </div>
    </div>
  );
}

export default FinancialDetailsPage;