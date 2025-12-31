
import React, { useState } from 'react';
import { Users, BarChart3, Server, AlertTriangle, RefreshCw, LogOut, ArrowLeft, ChevronDown, Shield, UserCheck, UserX, Plus, Trash2 } from 'lucide-react';

type UserRole = 'super-admin' | 'vip' | 'regular';

interface SystemUser {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  joinDate: string;
  lastLogin: string;
}

interface CrawlerLog {
  id: string;
  date: string;
  action: string;
  details: string;
  status: 'success' | 'error';
}

interface ResourceUsage {
  cpu: number;
  memory: number;
  network: number;
  timestamp: string;
}

export default function AdminDashboard({ onBack, onLogout }: { onBack: () => void; onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'users' | 'crawler'>('users');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    role: 'regular' as UserRole
  });

  const [users, setUsers] = useState<SystemUser[]>([
    { id: '1', username: 'manager', email: 'manager@system.com', role: 'super-admin', joinDate: '2025-08-01', lastLogin: '2025-11-22 20:00' },
    { id: '2', username: 'vip_user1', email: 'vip1@example.com', role: 'vip', joinDate: '2025-08-15', lastLogin: '2025-9-27 09:15' },
    { id: '3', username: 'admin', email: 'admin@example.com', role: 'regular', joinDate: '2025-08-20', lastLogin: '2025-11-22 21:45' },
    { id: '4', username: 'vip_user2', email: 'vip2@example.com', role: 'vip', joinDate: '2025-08-10', lastLogin: '2025-9-27 11:20' },
    { id: '5', username: 'regular_user2', email: 'user2@example.com', role: 'regular', joinDate: '2025-05-05', lastLogin: '2025-9-25 14:30' },
  ]);

  const crawlerLogs: CrawlerLog[] = [
    { id: '1', date: '2025-10-31', action: '财报数据更新', details: '更新了st银江、兴源环境等50家公司财报', status: 'success' },
    { id: '2', date: '2025-10-26', action: '财报数据更新', details: '更新了st数源、st大立等30家公司财报', status: 'success' },
    // { id: '3', date: '2025-10-25', action: '财报数据更新', details: '因节假日暂停更新', status: 'success' },
    // { id: '4', date: '2025-10-24', action: '财报数据爬取', details: '银都股份因反爬机制未能成功爬取', status: 'error' },
    { id: '5', date: '2025-10-23', action: '财报数据更新', details: '更新了st元成、聚力文化等20家公司财报', status: 'success' },
  ];

  const resourceUsage: ResourceUsage = {
    cpu: 85,
    memory: 38,
    network: 63,
    timestamp: '2025-10-31 23:39'
  };

  const financialReportsCount = 4250;

  const toggleVIP = (userId: string) => {
    setUsers(users.map(user =>
      user.id === userId
        ? {
            ...user,
            role: user.role === 'vip' ? 'regular' : 'vip'
          }
        : user
    ));
  };

  const deleteUser = (userId: string) => {
    if (window.confirm('确定要删除这个用户吗？此操作不可恢复。')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const handleAddUser = () => {
    if (!newUser.username.trim() || !newUser.email.trim()) {
      alert('请填写完整的用户信息');
      return;
    }

    const usernameExists = users.some(user => user.username === newUser.username);
    const emailExists = users.some(user => user.email === newUser.email);

    if (usernameExists) {
      alert('用户名已存在');
      return;
    }

    if (emailExists) {
      alert('邮箱已被使用');
      return;
    }

    const userToAdd: SystemUser = {
      id: Date.now().toString(),
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      joinDate: new Date().toISOString().split('T')[0],
      lastLogin: '从未登录'
    };

    setUsers([...users, userToAdd]);
    setNewUser({ username: '', email: '', role: 'regular' });
    setIsAddUserModalOpen(false);
  };

  const getRoleBadge = (role: UserRole) => {
    const roleConfig = {
      'super-admin': { label: '超级管理员', class: 'bg-purple-500/20 text-purple-400' },
      'vip': { label: 'VIP用户', class: 'bg-blue-500/20 text-blue-400' },
      'regular': { label: '普通用户', class: 'bg-gray-500/20 text-gray-400' }
    };

    const config = roleConfig[role];
    return (
      <span className={`px-2 py-1 rounded-full text-xs ${config.class}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex flex-col">
      {}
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
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-blue-400 text-xl font-bold">系统后台管理</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">A</span>
                </div>
                <span>超级管理员</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-blue-500/20 rounded-lg shadow-xl z-50">
                  <div className="py-2">
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-blue-800/30 transition-colors"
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
      <div className="border-b border-blue-500/20 px-6">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${
              activeTab === 'users'
                ? 'border-blue-400 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            用户管理
          </button>
          <button
            onClick={() => setActiveTab('crawler')}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${
              activeTab === 'crawler'
                ? 'border-blue-400 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            爬虫可视化
          </button>
        </div>
      </div>

      {}
      <main className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'users' ? (

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">用户管理</h2>
              <div className="flex items-center gap-4">
                <div className="text-gray-300">
                  共 <span className="text-blue-400 font-bold">{users.length}</span> 个用户
                </div>
                <button
                  onClick={() => setIsAddUserModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  添加用户
                </button>
              </div>
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-blue-500/20">
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">用户名</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">邮箱</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">用户类型</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">加入时间</th>
                    <th className="px-6 py-4 text-left text-gray-300 font-medium">最后登录</th>
                    <th className="px-6 py-4 text-right text-gray-300 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-blue-500/10 hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 text-white">{user.username}</td>
                      <td className="px-6 py-4 text-gray-300">{user.email}</td>
                      <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                      <td className="px-6 py-4 text-gray-300">{user.joinDate}</td>
                      <td className="px-6 py-4 text-gray-300">{user.lastLogin}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {user.role !== 'super-admin' && (
                            <>
                              <button
                                onClick={() => toggleVIP(user.id)}
                                className={`flex items-center gap-2 px-3 py-1 rounded-lg text-sm transition-all duration-200 ${
                                  user.role === 'vip'
                                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                    : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                                }`}
                              >
                                {user.role === 'vip' ? (
                                  <>
                                    <UserX className="w-4 h-4" />
                                    取消VIP
                                  </>
                                ) : (
                                  <>
                                    <UserCheck className="w-4 h-4" />
                                    授权VIP
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => deleteUser(user.id)}
                                className="flex items-center gap-2 px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-sm transition-all duration-200"
                              >
                                <Trash2 className="w-4 h-4" />
                                删除
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (

          <div className="space-y-6">
            {}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">财报数量</p>
                    <p className="text-3xl font-bold text-white mt-2">{financialReportsCount.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">最后更新</p>
                    <p className="text-lg font-bold text-white mt-2">2025-10-31</p>
                    <p className="text-gray-400 text-sm">50+家公司财报</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-green-400" />
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">爬取错误</p>
                    <p className="text-3xl font-bold text-white mt-2">0</p>
                    <p className="text-gray-400 text-sm">需要关注</p>
                  </div>
                  <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {}
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
                <h3 className="text-lg font-bold text-white mb-4">数据更新日志</h3>
                <div className="space-y-4">
                  {crawlerLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/30">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        log.status === 'success' ? 'bg-green-400' : 'bg-red-400'
                      }`}></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">{log.action}</span>
                          <span className="text-gray-400 text-sm">{log.date}</span>
                        </div>
                        <p className="text-gray-300 text-sm mt-1">{log.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {}
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
                <h3 className="text-lg font-bold text-white mb-4">资源占用看板</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Server className="w-5 h-5 text-blue-400" />
                      <span className="text-gray-300">CPU占用率</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${resourceUsage.cpu}%` }}
                        ></div>
                      </div>
                      <span className="text-white font-medium w-10">{resourceUsage.cpu}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Server className="w-5 h-5 text-green-400" />
                      <span className="text-gray-300">内存占用</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${resourceUsage.memory}%` }}
                        ></div>
                      </div>
                      <span className="text-white font-medium w-10">{resourceUsage.memory}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Server className="w-5 h-5 text-purple-400" />
                      <span className="text-gray-300">网络带宽</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${resourceUsage.network}%` }}
                        ></div>
                      </div>
                      <span className="text-white font-medium w-10">{resourceUsage.network}%</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-blue-500/20">
                    <p className="text-gray-400 text-sm text-center">
                      最后更新: {resourceUsage.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-red-500/20 p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                爬取错误预警
              </h3>
              <div className="p-4 bg-red-500/10 rounded-lg">
                <p className="text-red-400">
                  <strong>暂无错误</strong>
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-blue-500/20 rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-white mb-4">添加新用户</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">用户名</label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                  className="w-full bg-gray-800 border border-blue-500/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="输入用户名"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">邮箱</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full bg-gray-800 border border-blue-500/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  placeholder="输入邮箱地址"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">用户类型</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value as UserRole})}
                  className="w-full bg-gray-800 border border-blue-500/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="regular">普通用户</option>
                  <option value="vip">VIP用户</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddUser}
                className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
              >
                添加用户
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
