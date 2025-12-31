import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, Upload, Building2, ChevronRight } from 'lucide-react';
import { searchCompany, handleApiError } from '../../api/client.js';
import FileUpload from './FileUpload';
import { Company } from '../../types/types';

interface NewAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: (company: { 
    name: string; 
    code: string; 
    industry: string; 
    id?: number;
    taskId?: number;
    financialReportId?: number;
  }, type: 'search' | 'upload') => Promise<void> | void;
}

export default function NewAnalysisModal({ isOpen, onClose, onCreateTask }: NewAnalysisModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOption, setSelectedOption] = useState<'search' | 'upload' | null>(null);
  const [companies, setCompanies] = useState<{ id?: number; name: string; code: string; industry: string }[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const industryList = [
    '电子设备制造业', '保险业', '酒、饮料和精制茶制造业',
    '互联网和相关服务', '汽车制造业', '医药制造业',
    '银行业', '软件和信息技术服务业', '零售业', '其他'
  ];

  const handleSearch = useCallback(async (query: string) => {
    
    if (!query.trim()) {
      setCompanies([]);
      setSearchError('');
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError('');
      const response = await searchCompany(query);
      
      if (response.code === 1 && response.data && Array.isArray(response.data)) {
        
        const mappedCompanies = response.data.map((company: any) => ({
          id: (company as any).id || 0,
          name: (company as any).companyName || '',
          code: (company as any).stockCode || 'N/A',
          industry: (company as any).industry || '未知行业'
        })).filter(company => company.name.trim()); 
        
        setCompanies(mappedCompanies);
      } else {
        setCompanies([]);
        setSearchError('未找到匹配的企业，请尝试其他关键词');
      }
    } catch (error) {
      const errorInfo = handleApiError(error);
      setCompanies([]);
      setSearchError(`搜索失败：${errorInfo.message}`);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      handleSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, handleSearch]);

  useEffect(() => {
    
    if (selectedOption === 'search' && !searchTerm.trim()) {
      setCompanies([]);
    }
  }, [selectedOption, searchTerm]);

  const handleCompanySelect = async (company: { name: string; code: string; industry: string; id?: number }) => {
    try {
      
      await onCreateTask(company, 'search');
      onClose();
    } catch (error) {
      
      onClose();
    }
  };

// 在 handleUploadSuccess 函数中修改
const handleUploadSuccess = async (taskData: any) => {
  try {
    const isValidIndustry = industryList.includes(taskData.industry);
    const finalIndustry = isValidIndustry ? taskData.industry : '其他';
    
    const uploadTask = {
      name: taskData.companyName || '自定义财报分析',
      code: taskData.stockCode || 'UPLOAD',
      industry: finalIndustry,
      taskId: taskData.id,
      financialReportId: taskData.financialReportId,
      id: taskData.companyId || undefined,
      reportPeriod: taskData.reportPeriod || '2024年年报', // 传递报告期
      reportDate: taskData.reportDate || '2024/12/31' // 传递报告日期
    };

    const taskStatus = taskData.status || 0;

    if (taskStatus === 2) {
      onClose();
      try {
        await onCreateTask(uploadTask, 'upload');
      } catch (taskError) {
        // 错误处理
      }
    } else {
      onClose();
      try {
        await onCreateTask(uploadTask, 'upload');
      } catch (taskError) {
        // 错误处理
      }
    }
  } catch (error) {
    onClose();
  }
};

  const handleUploadError = (error: string) => {
    setSearchError(error);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-blue-500/20 max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-blue-500/20">
          <h2 className="text-xl font-bold text-white">新建分析任务</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6">
          {!selectedOption ? (
            <div className="space-y-4">
              <p className="text-gray-300 mb-6">请选择分析方式：</p>
              
              <button
                onClick={() => setSelectedOption('search')}
                className="w-full p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <Search className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-lg font-medium text-white mb-1">搜索并选择企业</h3>
                    <p className="text-gray-400">从数据库中搜索并选择要分析的企业</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                </div>
              </button>
              
              <button
                onClick={() => setSelectedOption('upload')}
                className="w-full p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-lg hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-200 group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="text-lg font-medium text-white mb-1">上传财报</h3>
                    <p className="text-gray-400">上传企业财务报表文件进行分析</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                </div>
              </button>
            </div>
          ) : selectedOption === 'search' ? (
            <div className="space-y-4">
              <button
                onClick={() => setSelectedOption(null)}
                className="text-blue-400 hover:text-blue-300 transition-colors mb-4"
              >
                ← 返回选择
              </button>
              
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索企业名称或代码..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-blue-500/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              
              {searchError && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <p className="text-red-400 text-sm">{searchError}</p>
                </div>
              )}
              
              {searchLoading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <span className="ml-2 text-gray-400">搜索中...</span>
                </div>
              )}
              
              {!searchLoading && (
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {companies.length > 0 ? (
                    companies.map((company) => (
                      <button
                        key={company.id || `${company.name}-${company.code}`}
                        onClick={() => handleCompanySelect(company)}
                        className="w-full p-4 bg-gray-800/50 border border-blue-500/20 rounded-lg hover:bg-gray-800 transition-all duration-200 text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-white font-medium">{company.name}</span>
                              <span className="text-gray-400 text-sm">({company.code})</span>
                            </div>
                            <p className="text-gray-400 text-sm">{company.industry}</p>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      {searchTerm.trim() ? (
                        <p className="text-gray-400">未找到匹配的企业，请尝试调整搜索词</p>
                      ) : (
                        <p className="text-gray-400">请输入企业名称或代码进行搜索</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div>
              <FileUpload
                onUploadSuccess={handleUploadSuccess}
                onUploadError={handleUploadError}
                onCancel={() => setSelectedOption(null)}
              />
            </div>
          )}
        </div>
        
        {selectedOption === 'search' && (
          <div className="flex justify-end gap-4 p-6 border-t border-blue-500/20">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
            >
              取消
            </button>
          </div>
        )}
      </div>
    </div>
  );
}