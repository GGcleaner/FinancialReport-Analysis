import React, { useState } from 'react';
import { Brain, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Star, Play, Calendar, BarChart3 } from 'lucide-react';

interface AIReviewPanelProps {
  taskType?: 'search' | 'upload';
}

const timeRanges = [
  { id: '3y', label: '3年' },
  { id: '5y', label: '5年' }
];

const reportPeriods = [
  { id: 'q1', label: 'Q1' },
  { id: 'mid', label: '年中' },
  { id: 'q3', label: 'Q3' },
  { id: 'annual', label: '年报' }
];

const yearOptions = {
  '3y': ['2024', '2023', '2022'],
  '5y': ['2024', '2023', '2022', '2021', '2020']
};

const aiReviewData = {
  overallScore: 85,
  overallRating: '良好',
  summary: '海康威视在2024年度财务表现整体稳健，盈利能力保持较高水平，但需关注现金流管理和债务结构优化。',
  stockImpact: {
    shortTerm: {
      title: '财报对股价的短期冲击',
      analysis: '基于财报数据分析，预计短期内股价将受到以下因素影响：',
      factors: [
        { factor: '营收增长超预期', impact: '正面', description: '营收同比增长15.2%，超出市场预期的12%，将提振投资者信心' },
        { factor: '毛利率下滑', impact: '负面', description: '毛利率较上季度下降1.8%，可能引发市场对盈利能力的担忧' },
        { factor: '现金流改善', impact: '正面', description: '经营性现金流环比增长25%，显示运营效率提升' }
      ],
      prediction: '预计短期内股价波动区间为±8%，整体偏向积极'
    },
    longTerm: {
      title: '财报对股价的长期影响',
      analysis: '从长期投资角度分析，以下因素将对股价产生持续影响：',
      factors: [
        { factor: '研发投入持续增长', impact: '正面', description: '研发费用占营收比例达10.2%，为长期竞争力奠定基础' },
        { factor: '市场份额稳固', impact: '正面', description: '在核心业务领域保持领先地位，具备长期增长潜力' },
        { factor: '债务结构需优化', impact: '中性', description: '负债率有所上升，需关注财务杠杆的合理性' }
      ],
      prediction: '长期来看，基本面支撑股价稳健上涨，预期年化收益率8-12%'
    }
  },
  strengths: [
    {
      title: '盈利能力强劲',
      description: '净利润率保持在15%以上，ROE达到18.5%，显示出良好的盈利能力和股东回报水平。',
      impact: 'positive'
    },
    {
      title: '市场地位稳固',
      description: '在安防监控领域保持领先地位，品牌影响力和技术实力持续增强。',
      impact: 'positive'
    },
    {
      title: '研发投入持续',
      description: '研发费用占营收比例达到10.2%，为未来技术创新和市场竞争奠定基础。',
      impact: 'positive'
    }
  ],
  concerns: [
    {
      title: '应收账款增长较快',
      description: '应收账款周转天数有所延长，需关注客户回款情况和坏账风险。',
      impact: 'warning'
    },
    {
      title: '现金流波动',
      description: '经营性现金流存在季度性波动，需要加强现金流管理。',
      impact: 'warning'
    }
  ],
  recommendations: [
    '加强应收账款管理，优化客户结构，降低坏账风险',
    '继续加大研发投入，保持技术领先优势',
    '优化产品结构，提升高毛利产品占比',
    '关注国际市场拓展，分散经营风险'
  ],
  keyMetrics: [
    { name: '综合评分', value: '85分', trend: 'up', color: 'text-green-400' },
    { name: '盈利能力', value: '优秀', trend: 'up', color: 'text-green-400' },
    { name: '偿债能力', value: '良好', trend: 'neutral', color: 'text-yellow-400' },
    { name: '运营效率', value: '良好', trend: 'up', color: 'text-green-400' },
    { name: '成长能力', value: '中等', trend: 'down', color: 'text-orange-400' },
    { name: '财务风险', value: '较低', trend: 'up', color: 'text-green-400' }
  ]
};

export default function AIReviewPanel({ taskType = 'search' }: AIReviewPanelProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState('5y');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedPeriod, setSelectedPeriod] = useState('annual');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleStartAnalysis = () => {
    setIsAnalyzing(true);
    
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResults(true);
    }, 3000);
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-400" />;
      case 'negative':
        return <TrendingDown className="w-5 h-5 text-red-400" />;
      default:
        return <CheckCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full"></div>;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case '正面':
        return 'text-green-400 bg-green-500/20 border-green-500/30';
      case '负面':
        return 'text-red-400 bg-red-500/20 border-red-500/30';
      case '中性':
        return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {}
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI智能财报点评</h2>
            <p className="text-gray-400 text-sm">基于深度学习算法的专业财务分析</p>
          </div>
        </div>

        {}
        {taskType === 'search' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {}
            <div>
              <h3 className="text-blue-400 font-medium mb-3">时间范围</h3>
              <div className="flex gap-2">
                {timeRanges.map((range) => (
                  <button
                    key={range.id}
                    onClick={() => {
                      setSelectedTimeRange(range.id);
                      setSelectedYear(yearOptions[range.id as keyof typeof yearOptions][0]);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                      selectedTimeRange === range.id
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {}
            <div>
              <h3 className="text-blue-400 font-medium mb-3">选择年份</h3>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                {yearOptions[selectedTimeRange as keyof typeof yearOptions].map((year) => (
                  <option key={year} value={year}>{year}年</option>
                ))}
              </select>
            </div>

            {}
            <div>
              <h3 className="text-blue-400 font-medium mb-3">报告期</h3>
              <div className="grid grid-cols-2 gap-2">
                {reportPeriods.map((period) => (
                  <button
                    key={period.id}
                    onClick={() => setSelectedPeriod(period.id)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                      selectedPeriod === period.id
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {}
        {taskType === 'upload' && (
          <div className="mb-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <div className="text-center">
              <h3 className="text-blue-400 font-medium mb-2">分析财报</h3>
              <p className="text-white">2024年年报 (2024/)</p>
              <p className="text-gray-400 text-sm mt-1">将基于上传的财报数据进行AI智能分析</p>
            </div>
          </div>
        )}

        {}
        <div className="text-center">
          <button
            onClick={handleStartAnalysis}
            disabled={isAnalyzing}
            className={`inline-flex items-center gap-3 px-8 py-3 rounded-lg font-medium transition-all duration-200 ${
              isAnalyzing
                ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                AI分析中...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                开始分析
              </>
            )}
          </button>
          {!showResults && !isAnalyzing && (
            <p className="text-gray-400 text-sm mt-2">
              {taskType === 'upload' 
                ? '将分析上传的财报数据' 
                : `将分析 ${selectedYear}年${reportPeriods.find(p => p.id === selectedPeriod)?.label} 的财报数据`
              }
            </p>
          )}
        </div>
      </div>

      {}
      {showResults && (
        <>
          {}
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {}
              <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-lg p-6 border border-blue-500/30">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-400 mb-2">{aiReviewData.overallScore}</div>
                  <div className="text-white font-medium mb-1">综合评分</div>
                  <div className="text-gray-400 text-sm">{aiReviewData.overallRating}</div>
                  <div className="flex justify-center mt-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.floor(aiReviewData.overallScore / 20)
                            ? 'text-blue-400 fill-current'
                            : 'text-gray-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {}
              <div className="lg:col-span-2">
                <h3 className="text-white font-medium mb-4">关键指标评估</h3>
                <div className="grid grid-cols-2 gap-4">
                  {aiReviewData.keyMetrics.map((metric, index) => (
                    <div key={index} className="bg-gray-800/50 rounded-lg p-4 border border-blue-500/20">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-gray-400 text-sm">{metric.name}</div>
                          <div className={`font-medium ${metric.color}`}>{metric.value}</div>
                        </div>
                        {getTrendIcon(metric.trend)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {}
            <div className="mt-6 p-4 bg-gray-800/30 rounded-lg border border-blue-500/20">
              <h3 className="text-blue-400 font-medium mb-2">AI总结</h3>
              <p className="text-gray-300 leading-relaxed">{aiReviewData.summary}</p>
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                {aiReviewData.stockImpact.shortTerm.title}
              </h3>
              <p className="text-gray-300 text-sm mb-4">{aiReviewData.stockImpact.shortTerm.analysis}</p>
              
              <div className="space-y-3 mb-4">
                {aiReviewData.stockImpact.shortTerm.factors.map((factor, index) => (
                  <div key={index} className="p-3 bg-gray-800/50 rounded-lg border border-blue-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium text-sm">{factor.factor}</span>
                      <span className={`px-2 py-1 rounded text-xs border ${getImpactColor(factor.impact)}`}>
                        {factor.impact}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs">{factor.description}</p>
                  </div>
                ))}
              </div>
              
              <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <h4 className="text-blue-400 font-medium text-sm mb-1">短期预测</h4>
                <p className="text-gray-300 text-sm">{aiReviewData.stockImpact.shortTerm.prediction}</p>
              </div>
            </div>

            {}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
              <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                {aiReviewData.stockImpact.longTerm.title}
              </h3>
              <p className="text-gray-300 text-sm mb-4">{aiReviewData.stockImpact.longTerm.analysis}</p>
              
              <div className="space-y-3 mb-4">
                {aiReviewData.stockImpact.longTerm.factors.map((factor, index) => (
                  <div key={index} className="p-3 bg-gray-800/50 rounded-lg border border-blue-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium text-sm">{factor.factor}</span>
                      <span className={`px-2 py-1 rounded text-xs border ${getImpactColor(factor.impact)}`}>
                        {factor.impact}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs">{factor.description}</p>
                  </div>
                ))}
              </div>
              
              <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <h4 className="text-green-400 font-medium text-sm mb-1">长期预测</h4>
                <p className="text-gray-300 text-sm">{aiReviewData.stockImpact.longTerm.prediction}</p>
              </div>
            </div>
          </div>

          {}
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              主要优势
            </h3>
            <div className="space-y-4">
              {aiReviewData.strengths.map((strength, index) => (
                <div key={index} className="flex gap-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  {getImpactIcon(strength.impact)}
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">{strength.title}</h4>
                    <p className="text-gray-300 text-sm">{strength.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {}
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              需要关注
            </h3>
            <div className="space-y-4">
              {aiReviewData.concerns.map((concern, index) => (
                <div key={index} className="flex gap-4 p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                  {getImpactIcon(concern.impact)}
                  <div className="flex-1">
                    <h4 className="text-white font-medium mb-1">{concern.title}</h4>
                    <p className="text-gray-300 text-sm">{concern.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {}
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-blue-400" />
              AI建议
            </h3>
            <div className="space-y-3">
              {aiReviewData.recommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-gray-300 text-sm flex-1">{recommendation}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}