import React from 'react';
import { Users, Plus, Search, LogOut, ArrowLeft, ChevronDown } from 'lucide-react';

interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  status: 'active' | 'inactive';
}

export default function EmployeeManagement({ onBack, onLogout }: { onBack: () => void; onLogout: () => void }) {
  const [employees, setEmployees] = React.useState<Employee[]>([
    {
      id: '1',
      name: '张三',
      position: '财务分析师',
      department: '财务部',
      email: 'zhangsan@example.com',
      status: 'active'
    },
    {
      id: '2',
      name: '李四',
      position: '系统管理员',
      department: 'IT部',
      email: 'lisi@example.com',
      status: 'active'
    },
    {
      id: '3',
      name: '王五',
      position: '数据分析师',
      department: '数据分析部',
      email: 'wangwu@example.com',
      status: 'inactive'
    }
  ]);
  
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = React.useState(false);

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                <Users className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-blue-400 text-xl font-bold">员工管理系统</h1>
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
                <span>管理员</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {}
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-blue-500/20 rounded-lg shadow-xl z-[9999]">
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
      <main className="flex-1 p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">员工列表</h2>
          <button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200">
            <Plus className="w-4 h-4" />
            添加员工
          </button>
        </div>
        
        {}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索员工姓名、邮箱或部门..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        
        {}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-blue-500/20">
                <th className="px-6 py-4 text-left text-gray-300 font-medium">姓名</th>
                <th className="px-6 py-4 text-left text-gray-300 font-medium">职位</th>
                <th className="px-6 py-4 text-left text-gray-300 font-medium">部门</th>
                <th className="px-6 py-4 text-left text-gray-300 font-medium">邮箱</th>
                <th className="px-6 py-4 text-left text-gray-300 font-medium">状态</th>
                <th className="px-6 py-4 text-right text-gray-300 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="border-b border-blue-500/10 hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4 text-white">{employee.name}</td>
                  <td className="px-6 py-4 text-gray-300">{employee.position}</td>
                  <td className="px-6 py-4 text-gray-300">{employee.department}</td>
                  <td className="px-6 py-4 text-gray-300">{employee.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      employee.status === 'active' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {employee.status === 'active' ? '在职' : '离职'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="text-blue-400 hover:text-blue-300 transition-colors">编辑</button>
                      <button className="text-red-400 hover:text-red-300 transition-colors">删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}