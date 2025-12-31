package com.a11.service;


import com.a11.vo.FinancialIndicatorsVO;
import com.a11.vo.FinancialReportVO;

import java.util.List;

public interface FinancialReportService {
    List<FinancialReportVO> getFinancialReportData(Integer scope, Integer reportTime, Integer companyId);

    List<FinancialIndicatorsVO> getFinancialReportIndicators(Integer scope,Integer reportTime, Integer companyId);

    FinancialReportVO getUploadData(Integer financialReportId);

    FinancialIndicatorsVO getUploadIndicators(Integer financialReportId);
}

