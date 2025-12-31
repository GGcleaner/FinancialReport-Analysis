
import React, { useRef, useEffect } from 'react';
import { BarChart3, TrendingUp, PieChart, ArrowRight, Sparkles, ChevronDown, LogOut } from 'lucide-react';

interface WelcomePageProps {
  onStart: () => void;
  onAnalysisClick: () => void;
  onHomeClick: () => void;
  onLogout: () => void;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onStart, onAnalysisClick, onHomeClick, onLogout }) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {

        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);

    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleUserMenuClick = () => {

    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleLogoutClick = () => {

    setIsUserMenuOpen(false);

    if (onLogout && typeof onLogout === 'function') {

      onLogout();
    } else {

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
                onClick={() => {

                  onHomeClick();
                }}
                className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
              >
                首页
              </button>
              <button
                onClick={() => {

                  onAnalysisClick();
                }}
                className="text-gray-300 hover:text-white transition-colors"
              >
                财报分析
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={handleUserMenuClick}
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
                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-blue-500/20 rounded-lg shadow-xl z-50">
                  <div className="py-2">
                    <div className="px-4 py-2 border-b border-blue-500/20">
                      <div className="text-white font-medium">admin</div>

                    </div>
                    <button
                      onClick={handleLogoutClick}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-blue-800/30 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {}
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          {}
          <div className="mb-12">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="w-8 h-8 text-blue-400" />
              <h2 className="text-5xl font-bold text-white">智能财报分析平台</h2>
              <Sparkles className="w-8 h-8 text-purple-400" />
            </div>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              利用人工智能技术，快速分析企业财务报表，提供专业的财务洞察和投资建议
            </p>

            <button
              onClick={() => {

                onStart();
              }}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-2xl hover:shadow-blue-500/25 hover:scale-105"
            >
              开始分析
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          {}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6 hover:bg-gray-900/70 transition-all duration-200 group">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">智能数据分析</h3>
              <p className="text-gray-400">
                自动解析财务报表，提取关键财务指标，生成专业分析报告
              </p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6 hover:bg-gray-900/70 transition-all duration-200 group">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">趋势预测</h3>
              <p className="text-gray-400">
                基于历史数据和市场趋势，预测企业未来财务表现
              </p>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6 hover:bg-gray-900/70 transition-all duration-200 group">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <PieChart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">可视化报告</h3>
              <p className="text-gray-400">
                直观的图表和数据可视化，让复杂的财务数据一目了然
              </p>
            </div>
          </div>

          {}
          <div className="flex items-center justify-center gap-12 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-400 mb-2">4000+</div>
              <div className="text-gray-400">已完成分析</div>
            </div>
            <div className="w-px h-12 bg-blue-500/30"></div>
            <div>
              <div className="text-3xl font-bold text-purple-400 mb-2">300+</div>
              <div className="text-gray-400">企业覆盖</div>
            </div>
            <div className="w-px h-12 bg-blue-500/30"></div>
            <div>
              <div className="text-3xl font-bold text-green-400 mb-2">99.3%</div>
              <div className="text-gray-400">准确率</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default WelcomePage;
