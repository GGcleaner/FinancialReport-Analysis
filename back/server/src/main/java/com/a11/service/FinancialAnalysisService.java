package com.a11.service;

import com.a11.dto.FinancialAnalysisDTO;
import com.a11.dto.FinancialAnalysisDTO2;
import com.a11.entity.Company;
import com.a11.result.Result;
import com.a11.vo.FinancialAnalysisVO;

import java.io.IOException;
import java.util.List;

public interface FinancialAnalysisService {
    int countFinancialAnalysisTasks();

    List<FinancialAnalysisVO> listsByUserId(Integer userId);

    List<Company> searchCompany(String companyName, String stockCode);

    FinancialAnalysisVO createFinancialAnalysisTasks(FinancialAnalysisDTO dto) throws IOException, InterruptedException;

    Result create(FinancialAnalysisDTO2 dto);

    Result delete(Integer financialAnalysisId);

    FinancialAnalysisVO getFinancialAnalysisTaskDetail(Integer financialAnalysisId);
}
