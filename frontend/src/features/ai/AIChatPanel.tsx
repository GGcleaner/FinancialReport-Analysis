import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, User, Sparkles, TrendingUp, BarChart3, PieChart, Calculator } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

const quickQuestions = [
  {
    icon: TrendingUp,
    question: '海康威视的盈利能力如何？',
    category: '盈利分析'
  },
  {
    icon: BarChart3,
    question: '公司的现金流状况怎么样？',
    category: '现金流分析'
  },
  {
    icon: PieChart,
    question: '与同行业相比表现如何？',
    category: '行业对比'
  },
  {
    icon: Calculator,
    question: '未来三年的增长前景如何？',
    category: '前景预测'
  }
];

const aiResponses: { [key: string]: string } = {
  '海康威视的盈利能力如何？': `根据最新财报数据分析，海康威视的盈利能力表现优秀：

📊 **核心盈利指标**
• 净利润率：15.2%（行业平均12.8%）
• ROE（净资产收益率）：18.5%
• ROA（总资产收益率）：11.3%
• 毛利率：42.8%

💡 **盈利能力分析**
1. **盈利稳定性强**：近三年净利润率保持在15%以上，显示出良好的盈利稳定性
2. **股东回报优秀**：ROE达到18.5%，远超行业平均水平，为股东创造了良好回报
3. **资产利用效率高**：ROA表现良好，说明公司资产运营效率较高

⚠️ **需要关注的点**
• 毛利率较去年同期略有下降，需关注成本控制
• 研发费用占比较高，短期内可能影响利润率

总体而言，海康威视的盈利能力在行业中处于领先地位。`,

  '公司的现金流状况怎么样？': `海康威视的现金流状况整体健康，但存在一些需要关注的波动：

💰 **现金流核心数据**
• 经营性现金流：125.6亿元（同比+8.2%）
• 自由现金流：89.3亿元
• 现金及现金等价物：156.8亿元
• 经营性现金流/净利润：1.12

📈 **现金流质量分析**
1. **经营现金流稳健**：经营性现金流持续为正，且与净利润匹配度良好
2. **现金储备充足**：现金及现金等价物超过150亿，为业务发展提供充足资金支持
3. **投资现金流合理**：主要用于研发和产能扩张，符合公司发展战略

⚠️ **关注要点**
• 应收账款周转天数有所延长，影响现金回收
• 季度间现金流存在波动，需关注回款节奏

建议：加强应收账款管理，优化客户结构，提升现金流稳定性。`,

  '与同行业相比表现如何？': `海康威视在安防行业中保持领先地位，多项指标优于行业平均水平：

🏆 **行业地位对比**
• 市场份额：全球安防市场占有率约22%，连续多年排名第一
• 营收规模：814.2亿元，是第二名的2.1倍
• 研发投入：占营收10.2%，高于行业平均7.8%

📊 **关键指标对比**
| 指标 | 海康威视 | 行业平均 | 排名 |
|------|----------|----------|------|
| 净利润率 | 15.2% | 12.8% | 1/10 |
| ROE | 18.5% | 14.2% | 2/10 |
| 毛利率 | 42.8% | 38.5% | 3/10 |
| 资产负债率 | 38.8% | 42.1% | 优秀 |

💪 **竞争优势**
1. **技术领先**：AI算法和芯片技术行业领先
2. **产品线完整**：覆盖前端、后端、存储全产业链
3. **品牌影响力强**：全球知名度和客户认可度高
4. **渠道网络完善**：国内外销售网络覆盖广泛

总结：海康威视在行业中具有明显的竞争优势和领先地位。`,

  '未来三年的增长前景如何？': `基于当前财务状况和行业趋势，海康威视未来三年增长前景积极：

🚀 **增长驱动因素**
1. **AI+安防市场扩容**：智能安防市场预计年复合增长率15%+
2. **海外市场拓展**：国际业务占比提升空间大
3. **新兴业务发展**：汽车电子、机器人等新业务快速增长
4. **技术创新持续**：研发投入保持高水平

📈 **增长预测**
• **营收增长**：预计年复合增长率8-12%
• **净利润增长**：预计年复合增长率10-15%
• **ROE维持**：预计保持在16-20%区间
• **市场份额**：有望进一步巩固领先地位

🎯 **关键增长点**
1. **智能化升级**：传统安防向AI安防转型
2. **行业解决方案**：深耕垂直行业应用
3. **海外扩张**："一带一路"等海外市场机遇
4. **新业务培育**：汽车电子等新兴业务贡献增长

⚠️ **风险因素**
• 国际贸易环境变化
• 行业竞争加剧
• 技术迭代风险

总体判断：未来三年海康威视有望保持稳健增长，长期投资价值显著。`
};

export default function AIChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: '您好！我是AI财务分析助手，专门为您分析海康威视的财务数据。您可以问我关于公司财务状况、行业对比、投资建议等任何问题。',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: content.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse = aiResponses[content.trim()] || `感谢您的问题："${content.trim()}"

我正在分析海康威视的相关财务数据来回答您的问题。基于最新的财报信息：

📊 **数据分析中...**
这是一个很好的问题，让我为您详细分析一下相关的财务指标和市场表现。

💡 **初步分析**
根据海康威视2024年的财务数据，我需要从多个维度来回答您的问题，包括：
• 财务指标分析
• 行业对比情况  
• 历史趋势变化
• 未来发展预期

如果您需要更具体的分析，请告诉我您最关心的是哪个方面，我可以为您提供更详细的解答。

您也可以尝试点击下方的快捷问题，获取更专业的分析报告。`;

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleQuickQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-blue-500/20 h-[800px] flex flex-col">
      {}
      <div className="p-6 border-b border-blue-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">AI智能对话</h2>
            <p className="text-gray-400 text-sm">与AI助手讨论海康威视财务数据</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-sm">在线</span>
          </div>
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'ai' && (
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div className={`max-w-[70%] ${message.type === 'user' ? 'order-1' : ''}`}>
              <div
                className={`p-4 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'bg-gray-800/50 border border-blue-500/20 text-gray-100'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>
              </div>
              <div className={`text-xs text-gray-400 mt-1 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                {formatTime(message.timestamp)}
              </div>
            </div>

            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-gray-800/50 border border-blue-500/20 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-gray-400 text-sm">AI正在思考...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {}
      {messages.length <= 1 && (
        <div className="px-6 py-4 border-t border-blue-500/20">
          <h3 className="text-blue-400 font-medium mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            快捷问题
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickQuestions.map((item, index) => (
              <button
                key={index}
                onClick={() => handleQuickQuestion(item.question)}
                className="flex items-center gap-3 p-3 bg-gray-800/50 border border-blue-500/20 rounded-lg hover:bg-gray-800 transition-all duration-200 text-left group"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <item.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">{item.question}</div>
                  <div className="text-gray-400 text-xs">{item.category}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {}
      <div className="p-6 border-t border-blue-500/20">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入您的问题，比如：公司的盈利能力如何？"
            className="flex-1 px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            disabled={isTyping}
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim() || isTyping}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              inputValue.trim() && !isTyping
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            发送
          </button>
        </div>
        <p className="text-gray-400 text-xs mt-2">
          按 Enter 发送消息，Shift + Enter 换行
        </p>
      </div>
    </div>
  );
}