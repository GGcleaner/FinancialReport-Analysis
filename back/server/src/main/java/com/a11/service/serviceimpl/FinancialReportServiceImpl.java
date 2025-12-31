package com.a11.service.serviceimpl;

import com.a11.entity.Company;
import com.a11.entity.FinancialReport;
import com.a11.enums.ReportTime;
import com.a11.mapper.CompanyMapper;
import com.a11.mapper.FinancialReportMapper;
import com.a11.service.FinancialReportService;
import com.a11.vo.FinancialIndicatorsVO;
import com.a11.vo.FinancialReportVO;
import com.a11.utils.JsonUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class FinancialReportServiceImpl implements FinancialReportService {

    @Resource
    private FinancialReportMapper financialReportMapper;
    @Resource
    private CompanyMapper companyMapper;

    @Override
    public List<FinancialReportVO> getFinancialReportData(Integer scope, Integer reportTime, Integer companyId) {
        int nowYear = Year.now().getValue();
        List<FinancialReportVO> financialReportList = new ArrayList<>(scope);

        Company company = companyMapper.selectById(companyId);
        if (company == null) {
            log.warn("未找到公司: {}", companyId);
            return financialReportList; // 返回空集合
        }
        String reportTimeStr = ReportTime.fromCode(reportTime);

        for (int i = 0; i < scope; i++) {
            int year = nowYear - i;
            FinancialReport financialReport =
                    financialReportMapper.getFinancialReportByCompanyId(year, reportTimeStr, companyId);

            if (financialReport == null) {
                continue; // 不加空对象，直接跳过
            }

            FinancialReportVO report = FinancialReportVO.builder()
                    .companyName(company.getCompanyName())
                    .stockCode(company.getStockCode())
                    .industry(company.getIndustry())
                    .reportYear(financialReport.getReportYear())
                    .reportTime(financialReport.getReportTime())
                    .balanceSheet(JsonUtils.parseJson(financialReport.getBalanceSheet()))
                    .incomeStatement(JsonUtils.parseJson(financialReport.getIncomeStatement()))
                    .cashFlow(JsonUtils.parseJson(financialReport.getCashFlow()))
                    .build();

            financialReportList.add(report);
        }

        return financialReportList;
    }

    @Override
    public List<FinancialIndicatorsVO> getFinancialReportIndicators(Integer scope, Integer reportTime,Integer companyId) {
        int nowYear = Year.now().getValue();
        List<FinancialIndicatorsVO> financialList = new ArrayList<>(scope);
        String reportTimeStr = "";
        if(reportTime == 1){
            reportTimeStr = "一季度";
        }
        else if(reportTime == 2){
            reportTimeStr = "半年度";
        }
        else if(reportTime == 3){
            reportTimeStr = "三季度";
        }
        else if (reportTime == 4){
            reportTimeStr = "年度报告";
        }
        for (int i = 1; i <= scope; i++) {
            int year = nowYear - i;
            FinancialReport financialReport =
                    financialReportMapper.getFinancialReportByCompanyId(year, reportTimeStr, companyId);

            if (financialReport == null) {
                continue; // 不加空对象
            }

            FinancialIndicatorsVO report = FinancialIndicatorsVO.builder()
                    .reportYear(financialReport.getReportYear())
                    .reportTime(financialReport.getReportTime())
                    .profitability(JsonUtils.parseJson(financialReport.getProfitability()))
                    .riskWarning(JsonUtils.parseJson(financialReport.getRiskWarning()))
                    .growthEfficiency(JsonUtils.parseJson(financialReport.getGrowthEfficiency()))
                    .valuation(JsonUtils.parseJson(financialReport.getValuation()))
                    .build();

            financialList.add(report);
        }
        return financialList;
    }

    @Override
    public FinancialReportVO getUploadData(Integer financialReportId) {
        FinancialReport financialReport = financialReportMapper.getUploadData(financialReportId);
        if (financialReport == null) {
            log.warn("未找到上传的财报: {}", financialReportId);
            return null;
        }

        return FinancialReportVO.builder()
                .reportYear(financialReport.getReportYear())
                .reportTime(financialReport.getReportTime())
                .balanceSheet(JsonUtils.parseJson(financialReport.getBalanceSheet()))
                .incomeStatement(JsonUtils.parseJson(financialReport.getIncomeStatement()))
                .cashFlow(JsonUtils.parseJson(financialReport.getCashFlow()))
                .build();
    }

    @Override
    public FinancialIndicatorsVO getUploadIndicators(Integer financialReportId) {
        FinancialReport financialReport = financialReportMapper.getUploadIndicators(financialReportId);
        if (financialReport == null) {
            log.warn("未找到上传的财报指标: {}", financialReportId);
            return null;
        }

        return FinancialIndicatorsVO.builder()
                .reportYear(financialReport.getReportYear())
                .reportTime(financialReport.getReportTime())
                .profitability(JsonUtils.parseJson(financialReport.getProfitability()))
                .riskWarning(JsonUtils.parseJson(financialReport.getRiskWarning()))
                .growthEfficiency(JsonUtils.parseJson(financialReport.getGrowthEfficiency()))
                .valuation(JsonUtils.parseJson(financialReport.getValuation()))
                .build();
    }
}

