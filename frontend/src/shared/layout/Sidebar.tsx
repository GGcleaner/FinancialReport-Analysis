
import React from 'react';
import { 
  BarChart3, 
  LineChart,
  Brain
} from 'lucide-react';

interface SidebarProps {
  onItemSelect: (item: string) => void;
  selectedItem: string;
}

const mainCategories = [
  { 
    icon: BarChart3, 
    label: '财报数据', 
    sublabel: 'Financial Statements', 
    id: 'financial-statements',
    subItems: ['balance-sheet', 'income-statement', 'cash-flow','industry comparison']
  },
  { 
    icon: LineChart, 
    label: '财务指标', 
    sublabel: 'Financial Indicators', 
    id: 'financial-indicators',
    subItems: ['profit-quality', 'risk-warning', 'growth-efficiency', 'valuation-value']
  },
  { 
    icon: Brain, 
    label: 'AI分析', 
    sublabel: 'AI Analysis', 
    id: 'ai-analysis',
    subItems: ["ai-analysis"]
  }
];

export default function Sidebar({ onItemSelect, selectedItem }: SidebarProps) {
  const getActiveCategory = (selectedItem: string) => {
    for (const category of mainCategories) {
      if (category.subItems.includes(selectedItem)) {
        return category.id;
      }
    }
    return 'financial-statements';
  };

  const activeCategory = getActiveCategory(selectedItem);

  const handleCategoryClick = (categoryId: string) => {
    const category = mainCategories.find(cat => cat.id === categoryId);
    if (category && category.subItems.length > 0) {
      onItemSelect(category.subItems[0]);
    }
  };

  return (
    <div className="w-64 bg-gray-900/50 backdrop-blur-sm border-r border-blue-500/20 h-screen overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-blue-400 text-lg font-bold">AI智能财报分析</h1>
          </div>
        </div>
        
        <nav className="space-y-2">
          {mainCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-lg transition-all duration-200 group ${
                activeCategory === category.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                  : 'text-gray-300 hover:bg-blue-800/30 hover:text-white'
              }`}
            >
              <category.icon className={`w-6 h-6 ${
                activeCategory === category.id 
                  ? 'text-white' 
                  : 'text-gray-400 group-hover:text-blue-400'
              }`} />
              <div className="flex-1 text-left">
                <div className="font-medium text-lg">{category.label}</div>
                <div className="text-sm opacity-75">{category.sublabel}</div>
              </div>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}