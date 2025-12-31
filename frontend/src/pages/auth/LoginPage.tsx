import React, { useState, useEffect } from 'react';
import { BarChart3, Eye, EyeOff, User, Lock, Sparkles } from 'lucide-react';
import { login, setAuthToken, handleApiError } from '../../api/client.js';

// 补充登录接口响应的完整类型
interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

interface LoginResponse {
  id: number;
  userName: string;
  name?: string;
  token: string;
}

interface LoginPageProps {
  onLogin: () => void;
  onAdminLogin: () => void;
  onGoToRegister: () => void;
}

export default function LoginPage({ onLogin, onAdminLogin, onGoToRegister }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // false=密码不可见（默认）
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  // 初始化：读取记住的用户名
  useEffect(() => {
    const rememberedUser = localStorage.getItem('remember_user');
    if (rememberedUser) {
      setUsername(rememberedUser);
      setRememberMe(true);
    }
  }, []);

  // 表单提交逻辑
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // 调用登录接口（返回值补充类型断言）
      const response = await login(username, password) as ApiResponse<LoginResponse>;
      if (response.code !== 1) {
        throw new Error(response.msg || '登录失败');
      }
      
      const userData = response.data;
      if (userData.token) {
        setAuthToken(userData.token); // 存储token
        localStorage.setItem('userId', userData.id.toString());
        localStorage.setItem('userName', userData.userName);
        
        // 取消记住用户名（如果未勾选）
        if (!rememberMe) {
          localStorage.removeItem('remember_user');
        }
      } else {
        throw new Error('登录响应格式错误，未获取到token');
      }
      
      onLogin(); // 登录成功回调
    } catch (error) {
      // 处理接口错误
      const errorInfo = handleApiError(error);
      setError(errorInfo.message || '登录失败，请检查用户名和密码');
    } finally {
      setIsLoading(false);
    }
  };

  // 管理员登录跳转（无验证）
  const handleAdminLoginClick = () => {
    onAdminLogin();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
      {/* 背景渐变装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl"></div>
      </div>

      {/* 登录卡片容器 */}
      <div className="relative w-full max-w-md">
        {/* 标题区域 */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-7 h-7 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold text-white">财报分析</h1>
              <Sparkles className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <p className="text-gray-300 text-lg">智能财报分析平台</p>
          <p className="text-gray-400 text-sm mt-2">登录您的账户开始分析</p>
        </div>

        {/* 登录表单卡片 */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-blue-500/20 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 错误提示 */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                <p className="text-red-400 text-sm text-center">{error}</p>
              </div>
            )}

            {/* 用户名输入框 */}
            <div>
              <label className="block text-blue-400 text-sm font-medium mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full pl-10 pr-4 py-3 bg-gray-800/50 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  required
                />
              </div>
            </div>

            {/* 密码输入框（修复图标逻辑） */}
            <div>
              <label className="block text-blue-400 text-sm font-medium mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  // showPassword=true → 密码可见（text）；false → 密码不可见（password）
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full pl-10 pr-12 py-3 bg-gray-800/50 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  required
                />
                {/* 核心修复：睁眼=密码可见，闭眼=密码不可见 */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? '隐藏密码' : '显示密码'} // 无障碍优化
                  className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* 记住我 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-500 bg-gray-800 border-blue-500/30 rounded focus:ring-blue-500/20 focus:ring-2"
                />
                <span className="text-gray-300 text-sm">记住我</span>
              </label>
            </div>

            {/* 用户登录按钮 */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                isLoading
                  ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  登录中...
                </div>
              ) : (
                '用户登录'
              )}
            </button>

            {/* 管理员登录按钮（可选启用） */}
            {/* <button
              type="button"
              onClick={handleAdminLoginClick}
              className="w-full mt-4 py-3 rounded-lg font-medium transition-all duration-200 bg-gradient-to-r from-indigo-600 to-purple-700 text-white hover:from-indigo-700 hover:to-purple-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
            >
              管理员登录
            </button> */}

            {/* 注册入口（可选启用） */}
            {/* <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                还没有账户？{' '}
                <button
                  type="button"
                  onClick={onGoToRegister}
                  className="text-blue-400 hover:text-blue-300 transition-colors font-medium"
                >
                  立即注册
                </button>
              </p>
            </div> */}
          </form>
        </div>

        {/* 底部协议 */}
        <div className="text-center mt-8">
          <p className="text-gray-400 text-xs">
            登录即表示您同意我们的
            <button type="button" className="text-blue-400 hover:text-blue-300 transition-colors mx-1">服务条款</button>
            和
            <button type="button" className="text-blue-400 hover:text-blue-300 transition-colors mx-1">隐私政策</button>
          </p>
        </div>
      </div>
    </div>
  );
}