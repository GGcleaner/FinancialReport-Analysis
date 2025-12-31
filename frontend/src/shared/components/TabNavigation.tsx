
import { 
  Building2, 
  TrendingUp, 
  Activity, 
  Target, 
  AlertTriangle,
  DollarSign,
  Brain,
  MessageCircle,
  Sparkles
} from 'lucide-react';

interface TabNavigationProps {
  selectedItem: string;
  onItemSelect: (item: string) => void;
}

const categoryTabs = {
  'financial-statements': [
    { icon: Building2, label: '资产负债表', id: 'balance-sheet' },
    { icon: TrendingUp, label: '利润表', id: 'income-statement' },
    { icon: Activity, label: '现金流表', id: 'cash-flow' },
    { icon: Activity, label: '行业对比', id: 'industry comparison' }
  ],
  'financial-indicators': [
    { icon: Target, label: '盈利质量指标', id: 'profit-quality' },
    { icon: AlertTriangle, label: '风险预警指标', id: 'risk-warning' },
    { icon: TrendingUp, label: '成长与效率指标', id: 'growth-efficiency' },
    { icon: DollarSign, label: '估值与性价比指标', id: 'valuation-value' }
  ],
  'ai-analysis': [
    // { icon: Brain, label: 'AI点评财报数据', id: 'ai-review' },
    
    { icon: Sparkles, label: 'AI财务分析', id: 'ai-analysis' }
  ]
};

export default function TabNavigation({ selectedItem, onItemSelect }: TabNavigationProps) {
  
  const getActiveCategory = (selectedItem: string) => {
    for (const [categoryId, tabs] of Object.entries(categoryTabs)) {
      if (tabs.some(tab => tab.id === selectedItem)) {
        return categoryId;
      }
    }
    return 'financial-statements';
  };

  const currentCategory = getActiveCategory(selectedItem);
  const tabs = categoryTabs[currentCategory as keyof typeof categoryTabs] || [];

  return (
    <div className="bg-gray-900/30 backdrop-blur-sm border-b border-blue-500/20">
      <div className="px-6 py-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onItemSelect(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                selectedItem === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-blue-800/30 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}