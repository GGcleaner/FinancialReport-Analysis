import { useEffect, useRef } from 'react';
import { X, AlertTriangle, AlertCircle, Info, Loader2 } from 'lucide-react';

interface RiskItem {
  name: string;
  value: string;
  level: 'high' | 'medium' | 'low';
  description: string;
}

interface RiskWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  riskData: any;
}

export default function RiskWarningModal({ isOpen, onClose, riskData }: RiskWarningModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  }, [riskData?.parsedData]);

  if (!isOpen) return null;

  const parsedData = riskData?.parsedData;
  const isStreaming = riskData?.isStreaming || false;

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'high':
        return <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs font-medium">高风险</span>;
      case 'medium':
        return <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs font-medium">中风险</span>;
      default:
        return <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs font-medium">低风险</span>;
    }
  };

  const renderRiskSection = (risks: RiskItem[], level: 'high' | 'medium' | 'low', title: string, color: string) => {
    if (risks.length === 0) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          {getRiskIcon(level)}
          <h3 className={`text-lg font-bold ${color}`}>
            {title} ({risks.length})
          </h3>
        </div>
        <div className="space-y-2">
          {risks.map((risk, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 ${
                level === 'high' 
                  ? 'bg-red-500/10 border-red-500/30' 
                  : level === 'medium'
                  ? 'bg-yellow-500/10 border-yellow-500/30'
                  : 'bg-blue-500/10 border-blue-500/30'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getRiskIcon(risk.level)}
                  <span className="text-white font-medium">{risk.name}</span>
                </div>
                {getRiskBadge(risk.level)}
              </div>
              {risk.value && (
                <div className="mt-2 mb-2">
                  <p className="text-gray-300 text-sm">
                    指标值: <span className={`font-medium ${color}`}>{risk.value}</span>
                  </p>
                </div>
              )}
              <div className="mt-2">
                <p className="text-gray-300 text-sm">{risk.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-red-500/20 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">风险预警分析</h2>
              <p className="text-sm text-gray-400">财务指标异常情况分析</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div 
          ref={contentRef}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {isStreaming ? (
            <div className="text-center py-12">
              <Loader2 className="w-16 h-16 text-orange-400 mx-auto mb-4 animate-spin" />
              <p className="text-gray-400">正在生成风险分析报告...</p>
            </div>
          ) : parsedData ? (
            <>
              {renderRiskSection(parsedData.high, 'high', '高风险指标', 'text-red-400')}
              {renderRiskSection(parsedData.medium, 'medium', '中风险指标', 'text-yellow-400')}
              {renderRiskSection(parsedData.low, 'low', '低风险指标', 'text-blue-400')}
              
              {(parsedData.summary || parsedData.reason || parsedData.measures) && (
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-400" />
                    综合风险评价
                  </h3>
                  
                  {parsedData.summary && (
                    <div className="mb-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                      <h4 className="text-sm font-semibold text-orange-400 mb-2">总结分析</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{parsedData.summary}</p>
                    </div>
                  )}
                  
                  {parsedData.reason && (
                    <div className="mb-4 p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                      <h4 className="text-sm font-semibold text-red-400 mb-2">风险原因</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{parsedData.reason}</p>
                    </div>
                  )}
                  
                  {parsedData.measures && (
                    <div className="mb-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                      <h4 className="text-sm font-semibold text-blue-400 mb-2">应对措施</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{parsedData.measures}</p>
                    </div>
                  )}
                </div>
              )}
              
              {parsedData.high.length === 0 && parsedData.medium.length === 0 && parsedData.low.length === 0 && !parsedData.summary && (
                <div className="text-center py-12">
                  <Info className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">暂无风险数据</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <Info className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">暂无风险数据</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4 p-6 border-t border-red-500/20">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
