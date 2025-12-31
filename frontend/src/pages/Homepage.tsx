import { useState } from 'react';
import { Search, Plus, Eye, Trash2, CheckCircle } from 'lucide-react';
import NewAnalysisModal from '../shared/components/NewAnalysisModal';

interface Task {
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
}

const mockTasks: Task[] = [
  {
    id: '1',
    title: '海康威视财务报告分析',
    company: '海康威视',
    status: 'completed',
    startTime: '2025/7/9 13:02:49',
    endTime: '2025/7/9 13:02:51',
    analysisComplete: true,
    dataComplete: true,
    type: 'search'
  },
  {
    id: '2',
    title: '海康威视财务报告分析',
    company: '海康威视',
    status: 'completed',
    startTime: '2025/7/3 14:01:08',
    endTime: '2025/7/3 14:01:35',
    analysisComplete: true,
    dataComplete: true,
    type: 'search'
  }
];

export default function Homepage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [tasks, setTasks] = useState<Task[]>(mockTasks);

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

  const handleCreateTask = (company: { name: string; code: string; industry: string; taskId?: string; financialReportId?: number; id?: number }, type: 'search' | 'upload') => {
    const newTask: Task = {
      id: company.taskId || Date.now().toString(),
      title: `${company.name}财务报告分析`,
      company: company.name,
      status: 'pending',
      startTime: new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }).replace(/\
      analysisComplete: false,
          dataComplete: false,
        type: type,
        financialReportId: company.financialReportId,
        companyId: company.id
  };

    setTasks([newTask, ...tasks]);
  };

  return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        {}
        <header className="bg-gray-900/50 backdrop-blur-sm border-b border-purple-500/20 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-cyan-400 text-xl font-bold">FINC AI智能财报分析</h1>
              </div>
              <nav className="flex items-center gap-8">
                <a href="#" className="text-cyan-400 font-medium">首页</a>
                <a href="#" className="text-gray-300 hover:text-white transition-colors">财报分析</a>
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-gray-300 hover:text-white cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">L</span>
                </div>
                <span>Lorenz</span>
              </div>
            </div>
          </div>
        </header>

        {}
        <main className="p-6">
          {}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 bg-gray-900/50 backdrop-blur-sm rounded-lg px-4 py-2 border border-purple-500/20">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-white">已完成</span>
                <span className="text-cyan-400 font-bold">4000</span>
                <span className="text-gray-400">个财报分析任务</span>
              </div>
              <div className="flex items-center gap-2 bg-green-500/20 text-green-400 px-3 py-1 rounded-lg text-sm">
                <Plus className="w-4 h-4" />
                <span>实时更新</span>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                  type="text"
                  placeholder="搜索企业名称或股票代码..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-80 pl-10 pr-4 py-3 bg-gray-900/50 backdrop-blur-sm border border-purple-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
          </div>

          {}
          <div className="flex items-center justify-between mb-6">
            <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-cyan-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              新建分析任务
            </button>


            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">任务名称</span>
                <input
                    type="text"
                    placeholder="输入名称..."
                    className="bg-gray-800 border border-purple-500/30 rounded px-3 py-1 text-white text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-400">任务状态</span>
                <select className="bg-gray-800 border border-purple-500/30 rounded px-3 py-1 text-white text-sm focus:outline-none focus:border-purple-500">
                  <option>全部状态</option>
                  <option>已完成</option>
                  <option>进行中</option>
                  <option>等待中</option>
                </select>
              </div>

              <button className="bg-gray-800 border border-purple-500/30 text-white px-4 py-1 rounded hover:bg-gray-700 transition-colors">
                清空筛选
              </button>

              <button className="flex items-center gap-2 bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 transition-colors">
                <Plus className="w-4 h-4" />
                实时更新
              </button>
            </div>
          </div>
      </div>

{}
  <div className="space-y-4">
    {tasks.map((task) => (
        <div
            key={task.id}
            className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-purple-500/20 p-6 hover:bg-gray-900/70 transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <h3 className="text-white text-lg font-medium">{task.title}</h3>
                <span className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-3 py-1 rounded-lg text-sm">
                      {getStatusText(task.status)}
                    </span>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <span>企业:</span>
                  <span className="text-cyan-400">{task.company}</span>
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
                  <div className={`w-3 h-3 rounded-full ${task.analysisComplete ? 'bg-green-400' : 'bg-gray-600'}`}></div>
                  <span className="text-sm text-gray-400">采集数据</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${task.dataComplete ? 'bg-green-400' : 'bg-gray-600'}`}></div>
                  <span className="text-sm text-gray-400">计算数据</span>
                </div>
              </div>

              {}
              <div className="flex items-center gap-2">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  查看详情
                </button>
                <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  删除任务
                </button>
              </div>
            </div>
          </div>
        </div>
    ))}
  </div>
</main>

  <NewAnalysisModal
      isOpen={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      onCreateTask={handleCreateTask}
  />
</div>
);
}
