import { useState, useEffect } from 'react';
import WelcomePage from './pages/WelcomePage';
import TaskManagement from './pages/financial/TaskManagement';
import FinancialDetailsPage from './pages/financial/FinancialDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import AdminDashboard from './pages/admin/AdminDashboard';

type PageType = 'login' | 'register' | 'welcome' | 'tasks' | 'details' | 'employee-management' | 'admin-dashboard';

function App() {
  const getInitialPage = (): PageType => {
    const savedPage = localStorage.getItem('currentPage') as PageType;
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    if (token && userId && savedPage) {
      if (savedPage === 'details') {
        const companyId = localStorage.getItem('currentCompanyId');
        const financialReportId = localStorage.getItem('currentFinancialReportId');
        if (!companyId && !financialReportId) {
          return 'tasks';
        }
      }
      return savedPage;
    }
    return 'login';
  };

  const [currentPage, setCurrentPage] = useState<PageType>(getInitialPage);
  const [currentTaskType, setCurrentTaskType] = useState<'search' | 'upload'>(
    (localStorage.getItem('currentTaskType') as 'search' | 'upload') || 'search'
  );
  const [currentCompanyId, setCurrentCompanyId] = useState<number | undefined>(() => {
    const stored = localStorage.getItem('currentCompanyId');
    return stored ? parseInt(stored) : undefined;
  });
  const [currentCompanyName, setCurrentCompanyName] = useState<string | undefined>(
    localStorage.getItem('currentCompanyName') || undefined
  );
  const [currentIndustry, setCurrentIndustry] = useState<string | undefined>(
    localStorage.getItem('currentIndustry') || undefined
  );
  const [currentFinancialReportId, setCurrentFinancialReportId] = useState<number | undefined>(() => {
    const stored = localStorage.getItem('currentFinancialReportId');
    return stored ? parseInt(stored) : undefined;
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    
    // 新增条件：允许 admin-dashboard 页面绕过验证
    if (!token || !userId) {
      if (currentPage !== 'login' && currentPage !== 'register' && currentPage !== 'admin-dashboard') {
        setCurrentPage('login');
        localStorage.removeItem('currentPage');
      }
    }
  }, [currentPage]);

  useEffect(() => {
    if (currentPage !== 'login' && currentPage !== 'register') {
      localStorage.setItem('currentPage', currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (currentTaskType) {
      localStorage.setItem('currentTaskType', currentTaskType);
    }
  }, [currentTaskType]);

  useEffect(() => {
    if (currentCompanyId !== undefined && currentCompanyId !== null) {
      localStorage.setItem('currentCompanyId', currentCompanyId.toString());
    } else {
      localStorage.removeItem('currentCompanyId');
    }
  }, [currentCompanyId]);

  useEffect(() => {
    if (currentCompanyName) {
      localStorage.setItem('currentCompanyName', currentCompanyName);
    } else {
      localStorage.removeItem('currentCompanyName');
    }
  }, [currentCompanyName]);

  useEffect(() => {
    if (currentIndustry) {
      localStorage.setItem('currentIndustry', currentIndustry);
    } else {
      localStorage.removeItem('currentIndustry');
    }
  }, [currentIndustry]);

  useEffect(() => {
    if (currentFinancialReportId !== undefined && currentFinancialReportId !== null) {
      localStorage.setItem('currentFinancialReportId', currentFinancialReportId.toString());
    } else {
      localStorage.removeItem('currentFinancialReportId');
    }
  }, [currentFinancialReportId]);

  const handleLogin = () => {
    setCurrentPage('welcome');
  };

  const handleAdminLogin = () => {
    setCurrentPage('admin-dashboard');
  };

  const handleRegisterSuccess = () => {
    setCurrentPage('login');
  };

  const handleGoToRegister = () => {
    setCurrentPage('register');
  };

  const handleGoToLogin = () => {
    setCurrentPage('login');
  };

  const handleStart = () => {
    setCurrentPage('tasks');
  };

  const handleHome = () => {
    setCurrentPage('welcome');
  };

  const handleAnalysisClick = () => {
    setCurrentPage('tasks');
  };

  const handleViewDetails = (
    taskType: 'search' | 'upload',
    companyId?: number,
    companyName?: string,
    industry?: string,
    financialReportId?: number
  ) => {
    setCurrentTaskType(taskType);
    setCurrentCompanyId(companyId);
    setCurrentCompanyName(companyName);
    setCurrentIndustry(industry);
    setCurrentFinancialReportId(financialReportId);
    setCurrentPage('details');
  };

  const handleBackToTasks = () => {
    setCurrentPage('tasks');
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    setCurrentTaskType('search');
    setCurrentCompanyId(undefined);
    setCurrentCompanyName(undefined);
    setCurrentIndustry(undefined);
    setCurrentFinancialReportId(undefined);
    setCurrentPage('login');
  };
  switch (currentPage) {
    case 'login':
      return (
        <LoginPage 
          onLogin={handleLogin} 
          onAdminLogin={handleAdminLogin}
          onGoToRegister={handleGoToRegister}
        />
      );

    case 'register':
      return (
        <RegisterPage 
          onRegisterSuccess={handleRegisterSuccess}
          onGoToLogin={handleGoToLogin}
        />
      );

    case 'welcome':
      return (
        <WelcomePage 
          onStart={handleStart} 
          onAnalysisClick={handleAnalysisClick} 
          onHomeClick={handleHome} 
          onLogout={handleLogout} 
        />
      );

    case 'tasks':
      return (
        <TaskManagement 
          onHomeClick={handleHome} 
          onViewDetails={handleViewDetails} 
          onLogout={handleLogout} 
        />
      );

    case 'details':
      return (
        <FinancialDetailsPage 
          onBack={handleBackToTasks} 
          onHome={handleHome} 
          onLogout={handleLogout} 
          taskType={currentTaskType} 
          companyId={currentCompanyId} 
          companyName={currentCompanyName} 
          industry={currentIndustry}
          financialReportId={currentFinancialReportId}
        />
      );

    case 'employee-management':
      return (
        <EmployeeManagement 
          onBack={handleLogout} 
          onLogout={handleLogout} 
        />
      );

    case 'admin-dashboard':
      return (
        <AdminDashboard 
          onBack={handleLogout} 
          onLogout={handleLogout} 
        />
      );

    default:
      return (
        <LoginPage 
          onLogin={handleLogin} 
          onAdminLogin={handleAdminLogin}
          onGoToRegister={handleGoToRegister}
        />
      );
  }
}

export default App;