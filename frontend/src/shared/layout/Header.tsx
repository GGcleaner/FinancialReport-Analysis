
import React from 'react';
import { Bell, User, ChevronDown, Plus } from 'lucide-react';

interface HeaderProps {
  onNewAnalysis: () => void;
}

export default function Header({ onNewAnalysis }: HeaderProps) {
  return (
    <header className="bg-gray-900/50 backdrop-blur-sm border-b border-blue-500/20 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-8">
            <a href="#" className="text-gray-300 hover:text-white transition-colors">首页</a>
            <a href="#" className="text-blue-400 font-medium">财报分析</a>
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={onNewAnalysis}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-4 h-4" />
            新建分析任务
          </button>
          
          <button className="text-gray-300 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 text-gray-300 hover:text-white cursor-pointer">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span>Lorenz</span>
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
}