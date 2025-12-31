import { useState, useRef } from 'react';
import { FileText, X } from 'lucide-react';
import { createFinancialAnalysisWithUpload, handleApiError } from '../../api/client.js';

interface FileUploadProps {
  onUploadSuccess: (taskData: {
    id: number;
    companyName: string;
    industry: string;
    analysisName: string;
    status: number;
    createTime: string;
    financialReportId?: number;
    reportPeriod?: string;
    reportDate?: string;
  }) => void;
  onUploadError: (error: string) => void;
  onCancel: () => void;
}

export default function FileUpload({ onUploadSuccess, onUploadError, onCancel }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [companyName, setCompanyName] = useState('');
  const [stockCode, setStockCode] = useState('');
  const [industry, setIndustry] = useState('');
  const [analysisName, setAnalysisName] = useState('');
  const [reportYear, setReportYear] = useState(new Date().getFullYear() - 1);
  const [reportTime, setReportTime] = useState('年度报告');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSubmitting = useRef(false);

  const handleError = (errorMsg: string) => {
    setError(errorMsg);
    onUploadError(errorMsg);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {

      const allowedTypes = [
        'application/pdf',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/csv'
      ];
      if (!allowedTypes.includes(file.type)) {
        handleError('不支持的文件类型，请上传PDF、Excel或CSV文件');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        handleError('文件大小超过限制，请上传小于10MB的文件');
        return;
      }

      setError('');

      setSelectedFile(file);

      if (!analysisName) {
        const fileName = file.name.split('.')[0];
        setAnalysisName(fileName);
      }
    }
  };

  const handleUpload = async () => {

    if (isSubmitting.current || uploading) {

      return;
    }

    if (!selectedFile) {
      handleError('请选择要上传的文件');
      return;
    }
    if (!companyName.trim()) {
      handleError('请填写公司名称');
      return;
    }
    if (!analysisName.trim()) {
      handleError('请填写分析名称');
      return;
    }

    setError('');

    isSubmitting.current = true;
    setUploading(true);
    setUploadProgress(0);

    const userId = localStorage.getItem('userId');
    if (!userId) {
      handleError('用户未登录，请重新登录');
      isSubmitting.current = false;
      setUploading(false);
      return;
    }

    const formData = new FormData();
    formData.append('pdfFile', selectedFile);
    formData.append('userId', userId);
    formData.append('companyName', companyName);
    formData.append('stockCode', stockCode || 'N/A');
    formData.append('analysisName', analysisName);
    formData.append('reportYear', reportYear.toString());
    formData.append('reportTime', reportTime);
    formData.append('industry', industry || '其他');
    const createTimeStr = new Date().toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-');
    formData.append('createTime', createTimeStr);

    let progressInterval:     NodeJS.Timeout | null = null;
    try {
      progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            if (progressInterval) {
              clearInterval(progressInterval);
              progressInterval = null;
            }
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await createFinancialAnalysisWithUpload(formData);

      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      setUploadProgress(100);

      if (response.code === 1) {
        const responseData = response.data as {
          id?: number;
          companyName?: string;
          industry?: string;
          analysisName?: string;
          status?: number;
          createTime?: string;
          financialReportId?: number;
        };

        // 生成报告期和报告日期
        const reportPeriod = `${reportYear}年${getReportPeriodDisplay(reportTime)}`;
        const reportDate = generateReportDate(reportYear, reportTime);

        const taskData = {
          id: responseData?.id || Date.now(),
          companyName: responseData?.companyName || companyName,
          industry: industry || '其他',
          analysisName: responseData?.analysisName || analysisName,
          status: responseData?.status || 0,
          createTime: responseData?.createTime || new Date().toISOString(),
          financialReportId: responseData?.financialReportId,
          reportPeriod: reportPeriod,
          reportDate: reportDate
        };

        isSubmitting.current = false;
        setUploading(false);
        setUploadProgress(0);
        onUploadSuccess(taskData);
      } else {
        isSubmitting.current = false;
        setUploading(false);
        setUploadProgress(0);
        handleError(response.msg || '上传失败，请重试');
      }
    } catch (error) {

      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      isSubmitting.current = false;
      setUploading(false);
      setUploadProgress(0);
      const errorInfo = handleApiError(error);
      handleError(errorInfo.message);
    }
  };

  // 获取报告期显示文本
  const getReportPeriodDisplay = (reportTime: string): string => {
    switch (reportTime) {
      case '一季度': return '一季度';
      case '半年度': return '半年报';
      case '三季度': return '三季报';
      case '年度报告': return '年报';
      default: return '年报';
    }
  };

  // 生成报告日期
  const generateReportDate = (year: number, period: string): string => {
    switch (period) {
      case '一季度': return `${year}`;
      case '半年度': return `${year}`;
      case '三季度': return `${year}`;
      case '年度报告': return `${year}`;
      default: return `${year}`;
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (

      <div
          className="space-y-6 pr-2"
          style={{
            maxHeight: '350px',
            overflowY: 'scroll',
            overflowX: 'hidden',

            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(59, 130, 246, 0.4) rgba(31, 41, 55, 0.3)',
          }}
      >
        {}
        <style>{`
        
        div::-webkit-scrollbar {
          width: 6px;
        }
        
        div::-webkit-scrollbar-track {
          background: rgba(31, 41, 55, 0.3); 
          border-radius: 3px; 
        }
        
        div::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.4); 
          border-radius: 3px;
          min-height: 20px; 
        }
        
        div::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.8); 
        }
      `}</style>

        {}
        <button
            onClick={onCancel}
            className="text-blue-400 hover:text-blue-300 transition-colors mb-4"
        >
          ← 返回选择
        </button>

        {}
        {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
        )}

        {}
        <div className="border-2 border-dashed border-blue-500/30 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">上传财报文件</h3>
          <p className="text-gray-400 mb-4">支持 PDF、Excel 等格式的财务报表文件</p>

          {}
          {!selectedFile ? (
              <label className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 cursor-pointer">
                选择文件
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.xlsx,.xls,.csv"
                />
              </label>
          ) : (

              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 bg-gray-800/50 rounded-lg p-4">
                  <FileText className="w-6 h-6 text-blue-400" />
                  <span className="text-white truncate max-w-xs">{selectedFile.name}</span>
                  <span className="text-gray-400 text-sm">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                  <button
                      onClick={handleRemoveFile}
                      className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {}
                {uploading && (
                    <div className="space-y-2">
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-gray-400 text-sm">上传中... {uploadProgress}%</p>
                    </div>
                )}
              </div>
          )}
        </div>

        {}
        <div className="space-y-4">
          {}
          <div>
            <label className="block text-gray-300 mb-2">公司名称 <span className="text-red-400">*</span></label>
            <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="请输入公司名称"
            />
          </div>

          {}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">股票代码</label>
              <input
                  type="text"
                  value={stockCode}
                  onChange={(e) => setStockCode(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="例如: 002415"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">所属行业</label>
              <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="综合">综合</option>
                <option value="有色金属">有色金属</option>
                <option value="银行">银行</option>
                <option value="医药生物">医药生物</option>
                <option value="通信">通信</option>
                <option value="食品饮料">食品饮料</option>
                <option value="石油石化">石油石化</option>
                <option value="批发和零售贸易">批发和零售贸易</option>
                <option value="社会服务">社会服务</option>
                <option value="商贸零售">商贸零售</option>
                <option value="轻工制造">轻工制造</option>
                <option value="汽车">汽车</option>
                <option value="农林牧渔">农林牧渔</option>
                <option value="美容护理">美容护理</option>
                <option value="交通运输">交通运输</option>
                <option value="建筑装饰">建筑装饰</option>
                <option value="家用电器">家用电器</option>
                <option value="计算机">计算机</option>
                <option value="基础化工">基础化工</option>
                <option value="机械设备">机械设备</option>
                <option value="环保">环保</option>
                <option value="国防军工">国防军工</option>
                <option value="公用事业">公用事业</option>
                <option value="钢铁">钢铁</option>
                <option value="非银金融">非银金融</option>
                <option value="纺织服饰">纺织服饰</option>
                <option value="房地产">房地产</option>
                <option value="电子">电子</option>
                <option value="电力设备">电力设备</option>
                <option value="传媒">传媒</option>
              </select>
            </div>
          </div>

          {}
          <div>
            <label className="block text-gray-300 mb-2">分析名称 <span className="text-red-400">*</span></label>
            <input
                type="text"
                value={analysisName}
                onChange={(e) => setAnalysisName(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="请输入分析名称"
            />
          </div>

          {}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">报告年份</label>
              <select
                  value={reportYear}
                  onChange={(e) => setReportYear(parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <option key={year} value={year}>{year}年</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">报告期</label>
              <select
                  value={reportTime}
                  onChange={(e) => setReportTime(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-800 border border-blue-500/30 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="一季度">一季度</option>
                <option value="半年度">半年度</option>
                <option value="三季度">三季度</option>
                <option value="年度报告">年度报告</option>
              </select>
            </div>
          </div>
        </div>

        {}
        <div className="text-sm text-gray-400">
          <p className="mb-2">支持的文件格式：</p>
          <ul className="list-disc list-inside space-y-1 text-gray-500">
            <li>PDF 格式的年度报告、季度报告</li>
            <li>Excel 格式的财务数据表（.xlsx, .xls）</li>
            <li>CSV 格式的财务数据文件</li>
          </ul>
          <p className="mt-2 text-blue-400">文件大小限制：10MB</p>
        </div>

        {}
        <button
            onClick={handleUpload}
            disabled={uploading || !selectedFile || isSubmitting.current}
            className={`w-full px-6 py-3 rounded-lg transition-all duration-200 ${
                uploading || !selectedFile || isSubmitting.current
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
            }`}
        >
          {uploading ? '上传中...' : '确认上传'}
        </button>
      </div>
  );
}
