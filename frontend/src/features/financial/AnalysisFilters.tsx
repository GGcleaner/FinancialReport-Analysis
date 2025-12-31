import React, { useState } from 'react';

interface AnalysisFiltersProps {
  currentView: string;
  taskType?: 'search' | 'upload';
  companyName?: string;
  industry?: string;
  onReportTimeChange?: (value: string) => void;
  selectedReportTime?: string; 
  financialReportName?: string;
  reportPeriod?: string;
  reportDate?: string;
}

const getViewDisplayName = (viewId: string) => {
  const viewNames: { [key: string]: string } = {
    'balance-sheet': '资产负债表',
    'income-statement': '利润表',
    'cash-flow': '现金流表',
    'profit-quality': '盈利质量指标',
    'risk-warning': '风险预警指标',
    'growth-efficiency': '成长与效率指标',
    'valuation-value': '估值与性价比指标'
  };
  return viewNames[viewId] || '资产负债表';
};

const reportTimeConfig = [
  { value: '1', label: 'Q1', gradient: 'from-purple-600 to-green-500' },
  { value: '2', label: '年中', gradient: 'from-blue-600 to-teal-500' },
  { value: '3', label: 'Q3', gradient: 'from-cyan-600 to-blue-500' },
  { value: '4', label: '年报', gradient: 'from-indigo-600 to-purple-500' }
];

export default function AnalysisFilters({ 
  currentView, 
  taskType = 'search',
  companyName,
  industry,
  onReportTimeChange,
  selectedReportTime = '4',
  financialReportName,
  reportPeriod = '2024年年报',
  reportDate = '2024/12/31'
}: AnalysisFiltersProps) {
  const displayCompanyName = taskType === 'upload' 
    ? financialReportName || '上传的财报' 
    : companyName || '海康威视';

  const handleReportTimeClick = (value: string) => {
    onReportTimeChange && onReportTimeChange(value);
  };
  
  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 p-6 mb-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-4">
        <h2 className="text-xl font-bold text-white">
          {taskType === 'upload' ? `${financialReportName || '上传财报'}分析` : `${displayCompanyName}财务报告分析`}
        </h2>
        <div className="flex items-center gap-4 w-full md:w-auto">
          {taskType === 'upload' && (
            <div className="text-sm text-gray-400">
              报告期: {reportPeriod} ({reportDate})
            </div>
          )}
          <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 w-full md:w-auto">
            当前分析 - {getViewDisplayName(currentView)}
          </button>
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-400 mb-4">
        <div className="flex items-center gap-2">
          <span>{taskType === 'upload' ? '财报名称:' : '所选公司:'}</span>
          <span className="text-blue-400">{displayCompanyName}</span>
        </div>
        {industry && (
          <div className="flex items-center gap-2">
            <span>所属行业:</span>
            <span className="text-purple-400">{industry}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <span>状态:</span>
          <span className="text-green-400">分析完成</span>
        </div>
      </div>
      
      {taskType === 'upload' && (
        <div className="bg-gray-800/50 rounded-lg p-4 border border-blue-500/20">
          <h3 className="text-blue-400 font-medium mb-2">财报信息</h3>
          <div className="text-white text-sm">
            <span className="font-medium">财报名称:</span>
            <span className="ml-2">{financialReportName || '上传的财报'}</span>
          </div>
          <div className="text-white text-sm mt-1">
            <span className="font-medium">报告期:</span>
            <span className="ml-2">{reportPeriod} ({reportDate})</span>
          </div>
          <div className="text-gray-400 text-xs mt-1">上传的财报包含单一报告期的数据</div>
        </div>
      )}
      
      {taskType === 'search' && (
        <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
          <div className="mb-3">
            <span className="text-blue-400 font-medium">报告期</span>
          </div>
          
          <div className="flex gap-3 mb-4">
            {reportTimeConfig.map((item) => (
              <button
                key={item.value}
                onClick={() => handleReportTimeClick(item.value)}
                className={`
                  px-4 py-2 rounded-lg font-medium transition-all duration-200
                  ${selectedReportTime === item.value 
                    ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg shadow-current/20 transform scale-105` 
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}
                `}
              >
                {item.label}
              </button>
            ))}
          </div>
          
          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="text-blue-400">
              <span className="font-medium">当前分析范围:</span> 
              <span className="ml-2">历史财务数据</span>
            </div>
            <div className="text-green-400">
              <span className="font-medium">数据状态:</span>
              <span className="ml-2">已更新</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}