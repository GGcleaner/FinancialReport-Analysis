import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User, Copy, Download, AlertTriangle } from 'lucide-react';
// @ts-ignore
import { getAIFinancialAnalysis, getFinancialReportData, getUploadedFinancialReportData, getRiskAnalysisStream } from '../../api/client';
import { marked } from 'marked';
import RiskWarningModal from '../../features/financial/RiskWarningModal';
interface AIFinancialAnalysisProps {
  companyId?: number;
  companyName?: string;
  reportYear?: number;
  reportTime?: string;
  taskType?: 'search' | 'upload';
  financialReportId?: number;
}

interface ChatMessage {
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export default function AIFinancialAnalysis({
  companyId = 1,
  companyName = '公司名称',
  reportYear,
  reportTime,
  taskType = 'search',
  financialReportId
}: AIFinancialAnalysisProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    // 从localStorage恢复缓存的聊天记录
    const cachedMessages = localStorage.getItem(`ai_analysis_messages_${companyId}_${financialReportId}_${reportYear}_${reportTime}`);
    if (cachedMessages) {
      try {
        const parsed = JSON.parse(cachedMessages);
        // 将时间字符串转换回Date对象
        return parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      } catch (e) {
        console.error('解析缓存消息失败:', e);
      }
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedReportYear, setSelectedReportYear] = useState<number>(reportYear || new Date().getFullYear());
  const [selectedReportTime, setSelectedReportTime] = useState<string>(reportTime || '年度报告');
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [riskData, setRiskData] = useState<any>(null);
  const [loadingRisk, setLoadingRisk] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 缓存消息到localStorage
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(`ai_analysis_messages_${companyId}_${financialReportId}_${selectedReportYear}_${selectedReportTime}`, 
          JSON.stringify(messages));
      } catch (e) {
        console.error('缓存消息失败:', e);
      }
    }
  }, [messages, companyId, financialReportId, selectedReportYear, selectedReportTime]);

  const handleAnalyze = async () => {
    if (isLoading) return;

    // 检查是否有缓存的分析结果
    const cacheKey = `ai_analysis_result_${taskType}_${companyId || 'upload'}_${financialReportId || 'search'}_${selectedReportYear}_${selectedReportTime}`;
    const cachedResult = localStorage.getItem(cacheKey);
    
    if (cachedResult) {
      try {
        const parsedResult = JSON.parse(cachedResult);
        // 检查缓存是否过期（例如超过1小时）
        const cacheTime = parsedResult.timestamp;
        const currentTime = new Date().getTime();
        const cacheAge = currentTime - cacheTime;
        const oneHour = 60 * 60 * 1000; // 1小时的毫秒数
        
        if (cacheAge < oneHour) {
          // 使用缓存的结果
          const userMessage: ChatMessage = {
            content: `请分析${companyName} ${selectedReportYear}年${selectedReportTime}的财务状况`,
            isUser: true,
            timestamp: new Date()
          };
          
          const aiMessage: ChatMessage = {
            content: parsedResult.content,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages([userMessage, aiMessage]);
          return;
        } else {
          // 缓存过期，移除缓存
          localStorage.removeItem(cacheKey);
        }
      } catch (e) {
        console.error('解析缓存结果失败:', e);
      }
    }

    setIsLoading(true);
    setIsStreaming(true);

    const userMessage: ChatMessage = {
      content: `请分析${companyName} ${selectedReportYear}年${selectedReportTime}的财务状况`,
      isUser: true,
      timestamp: new Date()
    };

    const aiMessage: ChatMessage = {
      content: '',
      isUser: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage, aiMessage]);

    try {
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      const getAIFinancialAnalysisAny = getAIFinancialAnalysis as any;
      const response = await getAIFinancialAnalysisAny(
        taskType === 'upload' ? undefined : companyId,
        companyName,
        taskType === 'upload' ? undefined : selectedReportYear,
        taskType === 'upload' ? undefined : selectedReportTime,
        taskType === 'upload' ? financialReportId : undefined
      ) as Response;

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let aiResponseContent = '';

      while (!abortController.signal.aborted) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim()) {
            try {

              const jsonLine = JSON.parse(line);

              if (jsonLine.code === 200) {
                if (jsonLine.data === "[DONE]") {
                  // 缓存分析结果
                  const cacheKey = `ai_analysis_result_${taskType}_${companyId || 'upload'}_${financialReportId || 'search'}_${selectedReportYear}_${selectedReportTime}`;
                  const cacheData = {
                    content: aiResponseContent,
                    timestamp: new Date().getTime()
                  };
                  try {
                    localStorage.setItem(cacheKey, JSON.stringify(cacheData));
                  } catch (e) {
                    console.error('缓存分析结果失败:', e);
                  }
                  break;
                }
                if (jsonLine.data) {
                  aiResponseContent += jsonLine.data;

                  setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (!lastMessage.isUser) {
                      lastMessage.content = aiResponseContent;
                    }
                    return newMessages;
                  });
                }
              } else if (jsonLine.code === 400 || jsonLine.code === 500) {
                throw new Error(jsonLine.message || '分析失败');
              }
            } catch (e) {

            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {

        return;
      }

      const errorMessage = error.message || '抱歉，分析过程中出现错误，请稍后重试。';

      setMessages(prev => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (!lastMessage.isUser) {
          lastMessage.content = errorMessage;
        }
        return newMessages;
      });
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleExport = () => {
    const conversationText = messages.map(msg =>
      `${msg.isUser ? '用户' : 'AI'} (${msg.timestamp.toLocaleString()}): ${msg.content}`
    ).join('\n\n');

    const blob = new Blob([conversationText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${companyName}_财务分析对话_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShowRiskWarning = async () => {
    console.log('=== 开始风险分析流程 ===');
    console.log('任务类型:', taskType);
    console.log('公司ID:', companyId);
    console.log('财务报告ID:', financialReportId);

    setLoadingRisk(true);
    setIsRiskModalOpen(true);
    setRiskData({ streamText: '', isStreaming: true, parsedData: null });

    try {
      let financialData;
      let existingRiskWarning: any = null;
      let balanceSheet: any = {};
      let incomeStatement: any = {};
      let cashFlow: any = {};
      let finalCompanyName = companyName;
      let finalReportYear = selectedReportYear;
      let finalReportTime = selectedReportTime;

      if (taskType === 'upload' && financialReportId) {
        const riskResponse = await getUploadedFinancialReportData(financialReportId);
        if (riskResponse.code === 1 && riskResponse.data) {
          financialData = riskResponse.data;
          existingRiskWarning = (financialData as any)?.riskWarning;

          const balanceSheetObj = (financialData as any)?.balanceSheet;
          const incomeStatementObj = (financialData as any)?.incomeStatement;
          const cashFlowObj = (financialData as any)?.cashFlow;

          if (balanceSheetObj) {
            balanceSheet = typeof balanceSheetObj === 'string' ? JSON.parse(balanceSheetObj) : balanceSheetObj;
            if (balanceSheet && balanceSheet.data) balanceSheet = balanceSheet.data;
          }
          if (incomeStatementObj) {
            incomeStatement = typeof incomeStatementObj === 'string' ? JSON.parse(incomeStatementObj) : incomeStatementObj;
            if (incomeStatement && incomeStatement.data) incomeStatement = incomeStatement.data;
          }
          if (cashFlowObj) {
            cashFlow = typeof cashFlowObj === 'string' ? JSON.parse(cashFlowObj) : cashFlowObj;
            if (cashFlow && cashFlow.data) cashFlow = cashFlow.data;
          }
        }
      } else if (taskType === 'search' && companyId) {
        const reportTimeNumber = selectedReportTime === '一季度' ? 1 :
                                 selectedReportTime === '半年度' ? 2 :
                                 selectedReportTime === '三季度' ? 3 : 4;
        const riskResponse = await getFinancialReportData(5, reportTimeNumber, companyId, selectedReportYear);
        if (riskResponse.code === 1 && riskResponse.data) {
          const reports = Array.isArray(riskResponse.data) ? riskResponse.data : [riskResponse.data];
          financialData = reports[0];
          existingRiskWarning = (financialData as any)?.riskWarning;

          const balanceSheetObj = financialData?.balanceSheet;
          const incomeStatementObj = financialData?.incomeStatement;
          const cashFlowObj = financialData?.cashFlow;

          if (balanceSheetObj) {
            balanceSheet = typeof balanceSheetObj === 'string' ? JSON.parse(balanceSheetObj) : balanceSheetObj;
            if (balanceSheet && balanceSheet.data) balanceSheet = balanceSheet.data;
          }
          if (incomeStatementObj) {
            incomeStatement = typeof incomeStatementObj === 'string' ? JSON.parse(incomeStatementObj) : incomeStatementObj;
            if (incomeStatement && incomeStatement.data) incomeStatement = incomeStatement.data;
          }
          if (cashFlowObj) {
            cashFlow = typeof cashFlowObj === 'string' ? JSON.parse(cashFlowObj) : cashFlowObj;
            if (cashFlow && cashFlow.data) cashFlow = cashFlow.data;
          }
        }
      } else {
        throw new Error('无法获取风险数据：缺少必要参数');
      }

      const cacheKey = taskType === 'upload'
        ? `risk_analysis_upload_${financialReportId}`
        : `risk_analysis_search_${companyId}_${selectedReportYear}_${selectedReportTime}`;



      console.log('检查缓存键:', cacheKey);
      const cachedResult = localStorage.getItem(cacheKey);
      console.log('缓存结果:', cachedResult ? '有缓存' : '无缓存');


      if (cachedResult) {
        try {
          const cached = JSON.parse(cachedResult);
          if (cached.text && cached.text.includes('综合风险评价')) {
            console.log('使用缓存的风险分析结果');
            const parsedData = parseRiskAnalysisText(cached.text);
            setRiskData({ streamText: cached.text, isStreaming: false, parsedData });
            setLoadingRisk(false);
            return;
          }
        } catch (e) {
          console.warn('缓存数据解析失败，将重新分析', e);
        }
      }

      if (existingRiskWarning) {
        let riskWarningText = '';
        if (typeof existingRiskWarning === 'string') {
          try {
            const parsed = JSON.parse(existingRiskWarning);
            if (typeof parsed === 'string') {
              riskWarningText = parsed;
            } else if (parsed && typeof parsed === 'object') {
              riskWarningText = JSON.stringify(parsed);
            } else {
              riskWarningText = existingRiskWarning;
            }
          } catch {
            riskWarningText = existingRiskWarning;
          }
        } else {
          riskWarningText = JSON.stringify(existingRiskWarning);
        }

        console.log('检查数据库中的风险分析结果，长度:', riskWarningText.length, '包含综合风险评价:', riskWarningText.includes('综合风险评价'));

        if (riskWarningText && (riskWarningText.includes('综合风险评价') || riskWarningText.includes('六、综合风险评价'))) {
          console.log('使用数据库中的风险分析结果');
          const parsedData = parseRiskAnalysisText(riskWarningText);
          setRiskData({ streamText: riskWarningText, isStreaming: false, parsedData });
          localStorage.setItem(cacheKey, JSON.stringify({ text: riskWarningText, timestamp: Date.now() }));
          setLoadingRisk(false);
          return;
        }
      }

      if (!balanceSheet || !incomeStatement || !cashFlow ||
          Object.keys(balanceSheet).length === 0 ||
          Object.keys(incomeStatement).length === 0 ||
          Object.keys(cashFlow).length === 0) {
        throw new Error('财务数据不完整，无法进行风险分析');
      }

      const response = await getRiskAnalysisStream(
        balanceSheet,
        incomeStatement,
        cashFlow,
        finalCompanyName,
        finalReportYear,
        finalReportTime
      );

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let riskAnalysisText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.trim()) {
            try {
              const jsonLine = JSON.parse(line);
              if (jsonLine.code === 200) {
                if (jsonLine.data === "[DONE]") {
                  break;
                }
                if (jsonLine.data) {
                  riskAnalysisText += jsonLine.data;
                }
              } else if (jsonLine.code === 400 || jsonLine.code === 500) {
                throw new Error(jsonLine.message || '风险分析失败');
              }
            } catch (e) {
              // 忽略JSON解析错误
            }
          }
        }
      }

      const parsedData = parseRiskAnalysisText(riskAnalysisText);
      setRiskData({ streamText: riskAnalysisText, isStreaming: false, parsedData });

      if (riskAnalysisText && riskAnalysisText.includes('综合风险评价')) {
        localStorage.setItem(cacheKey, JSON.stringify({ text: riskAnalysisText, timestamp: Date.now() }));
        console.log('风险分析结果已缓存到localStorage');
      }
    } catch (error: any) {
      console.error('风险分析失败:', error);
      setRiskData({ streamText: `风险分析失败: ${error.message || '未知错误'}`, isStreaming: false, parsedData: null });
    } finally {
      setLoadingRisk(false);
    }
  };

  const parseRiskAnalysisText = (text: string) => {
    if (!text) return null;

    const indicators: Array<{
      name: string;
      value: string;
      level: 'high' | 'medium' | 'low';
      description: string;
    }> = [];

    // 替换原来的正则表达式
    const sectionRegex = /###\s*([一二三四五六七八九十\d]+、)([^\n]+)/g;

    const sections: Array<{ title: string; content: string }> = [];
    let lastIndex = 0;
    let match;

    while ((match = sectionRegex.exec(text)) !== null) {
      if (lastIndex < match.index) {
        const prevContent = text.substring(lastIndex, match.index);
        if (sections.length > 0) {
          sections[sections.length - 1].content = prevContent;
        }
      }
      sections.push({
        title: match[1] + match[2],
        content: ''
      });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length && sections.length > 0) {
      sections[sections.length - 1].content = text.substring(lastIndex);
    }

    for (const section of sections) {
      const indicatorNameMatch = section.title.match(/([^、]+)风险/);
      if (!indicatorNameMatch) continue;

      const indicatorName = indicatorNameMatch[1].trim();

      const valueMatch = section.content.match(/\*\*数据值\*\*[：:]\s*([^\n\*]+)/);
      const levelMatch = section.content.match(/\*\*风险等级\*\*[：:]\s*\*\*([^\*]+)\*\*/) ||
                         section.content.match(/\*\*风险等级\*\*[：:]\s*([^\n]+)/);
      const descriptionMatch = section.content.match(/\*\*分析说明\*\*[：:]\s*([^\n]+(?:\n(?!\*\*|###)[^\n]+)*)/);

      let level: 'high' | 'medium' | 'low' = 'low';
      if (levelMatch) {
        const levelText = levelMatch[1].trim().replace(/\*/g, '');
        if (levelText.includes('高风险')) level = 'high';
        else if (levelText.includes('中风险')) level = 'medium';
        else if (levelText.includes('低风险')) level = 'low';
      }

      let description = '该指标需要进一步分析';
      if (descriptionMatch) {
        description = descriptionMatch[1].trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ');
      }

      indicators.push({
        name: indicatorName,
        value: valueMatch ? valueMatch[1].trim() : '',
        level,
        description
      });
    }

    // 替换第426行的正则表达式
    const summarySectionMatch = text.match(/###\s*(?:[一二三四五六七八九十\d]+、)?\s*综合风险评价([\s\S]*?)(?=###|$)/);

    let summary = '';
    let reason = '';
    let measures = '';

    if (summarySectionMatch) {
      const summarySection = summarySectionMatch[1];

      const summaryMatch = summarySection.match(/\*\*总结分析\*\*[：:]\s*([^\n]+(?:\n(?!\*\*)[^\n]+)*)/);
      const reasonMatch = summarySection.match(/\*\*风险原因\*\*[：:]\s*([^\n]+(?:\n(?!\*\*)[^\n]+)*)/);
      const measuresMatch = summarySection.match(/\*\*应对措施\*\*[：:]\s*([^\n]+(?:\n(?!\*\*|###)[^\n]+)*)/);

      if (summaryMatch) {
        summary = summaryMatch[1].trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ');
      }
      if (reasonMatch) {
        reason = reasonMatch[1].trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ');
      }
      if (measuresMatch) {
        measures = measuresMatch[1].trim().replace(/\n+/g, ' ').replace(/\s+/g, ' ');
      }
    }

    return {
      high: indicators.filter(i => i.level === 'high'),
      medium: indicators.filter(i => i.level === 'medium'),
      low: indicators.filter(i => i.level === 'low'),
      summary,
      reason,
      measures
    };
  };

  return (
      <div className="flex flex-col h-full bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20">
        <div className="p-4 border-b border-orange-500/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Bot className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">AI财务分析</h3>
                <p className="text-sm text-gray-400">分析{companyName}的财务状况</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShowRiskWarning}
                disabled={loadingRisk}
                className="px-3 py-1.5 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2 disabled:opacity-50"
                title="查看风险预警"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="text-sm">风险预警</span>
              </button>
              <button
                onClick={handleExport}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                title="导出对话"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-400">报告年份:</label>
              <select
                value={selectedReportYear}
                onChange={(e) => setSelectedReportYear(parseInt(e.target.value))}
                className="px-3 py-1 bg-gray-800 border border-orange-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500"
                disabled={isLoading}
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year}>{year}年</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-400">报告期:</label>
              <select
                value={selectedReportTime}
                onChange={(e) => setSelectedReportTime(e.target.value)}
                className="px-3 py-1 bg-gray-800 border border-orange-500/30 rounded-lg text-white text-sm focus:outline-none focus:border-orange-500"
                disabled={isLoading}
              >
                <option value="一季度">一季度</option>
                <option value="半年度">半年度</option>
                <option value="三季度">三季度</option>
                <option value="年度报告">年度报告</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <Bot className="w-12 h-12 mb-4 text-orange-500/50" />
                <p className="text-center mb-4">欢迎使用AI财务分析助手</p>
                <p className="text-sm text-center">点击下方按钮开始分析{companyName}的财务状况</p>
              </div>
          ) : (
              messages.map((message, index) => (
                  <div
                      key={index}
                      className={`flex gap-3 ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!message.isUser && (
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Bot className="w-5 h-5 text-orange-400" />
                        </div>
                    )}
                    <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                            message.isUser
                                ? 'bg-orange-500/20 text-white'
                                : 'bg-gray-800/50 text-gray-200'
                        }`}
                    >
                      {}
                      <div
                          className="whitespace-pre-wrap"
                          dangerouslySetInnerHTML={{
                            __html: message.isUser ? message.content : marked(message.content)
                          }}
                      />
                      {message.content && (
                          <div className="flex justify-end mt-2">
                            <button
                                onClick={() => handleCopy(message.content)}
                                className="p-1 text-gray-400 hover:text-white transition-colors"
                                title="复制内容"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                      )}
                    </div>
                    {message.isUser && (
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-orange-400" />
                        </div>
                    )}
                  </div>
              ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-orange-500/20">
          <div className="flex gap-2">
            {isStreaming ? (
                <button
                    onClick={handleStop}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  停止分析
                </button>
            ) : (
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        分析中...
                      </>
                  ) : (
                      <>
                        <Send className="w-4 h-4" />
                        开始分析
                      </>
                  )}
                </button>
            )}
          </div>
        </div>

        <RiskWarningModal
          isOpen={isRiskModalOpen}
          onClose={() => setIsRiskModalOpen(false)}
          riskData={riskData}
        />
      </div>
  );
}
