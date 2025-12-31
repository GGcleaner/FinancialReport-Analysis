package com.a11.service.serviceimpl;

import com.a11.dto.IndustryDTO;
import com.a11.mapper.CompanyMapper;
import com.a11.mapper.FinancialReportMapper;
import com.a11.service.IndustryService;
import com.a11.vo.IndustryAvgVO;
import com.a11.vo.IndustryMaxVO;
import com.a11.vo.IndustryVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
public class IndustryServiceImpl implements IndustryService {

    @Resource
    private CompanyMapper companyMapper;

    @Resource
    private FinancialReportMapper financialReportMapper;

    @Override
    public IndustryMaxVO getIndustryTop(String industry, Integer reportYear, String reportTime) {
        if (industry == null || industry.trim().isEmpty()
                || reportYear == null
                || reportTime == null || reportTime.trim().isEmpty()) {
            log.warn("参数不合法: industry={}, reportYear={}, reportTime={}", industry, reportYear, reportTime);
            return new IndustryMaxVO(); // 返回空对象，避免 NPE
        }

        List<Integer> companyIds = companyMapper.selectByIndustry(industry);
        log.info("行业分类:{}, 公司ID列表:{}", industry, companyIds);

        if (companyIds == null || companyIds.isEmpty()) {
            log.warn("行业 {} 下无公司数据", industry);
            return new IndustryMaxVO();
        }

        return Optional.ofNullable(financialReportMapper.selectMaxMetricsByCompanyIds(companyIds, reportYear, reportTime))
                .orElse(new IndustryMaxVO());
    }

    @Override
    public IndustryAvgVO getIndustryAvg(String industry, Integer reportYear, String reportTime) {
        if (industry == null || industry.trim().isEmpty()
                || reportYear == null
                || reportTime == null || reportTime.trim().isEmpty()) {
            log.warn("参数不合法: industry={}, reportYear={}, reportTime={}", industry, reportYear, reportTime);
            return new IndustryAvgVO();
        }

        List<Integer> companyIds = companyMapper.selectByIndustry(industry);
        log.info("行业分类:{}, 公司ID列表:{}", industry, companyIds);

        if (companyIds == null || companyIds.isEmpty()) {
            log.warn("行业 {} 下无公司数据", industry);
            return new IndustryAvgVO();
        }

        return Optional.ofNullable(financialReportMapper.selectAvgMetricsByCompanyIds(companyIds, reportYear, reportTime))
                .orElse(new IndustryAvgVO());
    }

    @Override
    public IndustryVO getCurrentIndustryMetrics(IndustryDTO industryDTO) {
        if (industryDTO == null) {
            log.warn("IndustryDTO 参数为空");
            return new IndustryVO();
        }
        if (!industryDTO.isUpload()) {
            Integer companyId = industryDTO.getCompanyId();
            Integer reportYear = industryDTO.getReportYear();
            String reportTime = industryDTO.getReportTime();

            if (companyId == null || reportYear == null || reportTime == null || reportTime.trim().isEmpty()) {
                log.warn("查询当前公司指标参数不完整: {}", industryDTO);
                return new IndustryVO();
            }

            return Optional.ofNullable(financialReportMapper.getIndicators(companyId, reportYear, reportTime))
                    .orElse(new IndustryVO());

        } else {
            Integer financialReportId = industryDTO.getFinancialReportId();
            if (financialReportId == null) {
                log.warn("上传状态但未提供 financialReportId: {}", industryDTO);
                return new IndustryVO();
            }

            return Optional.ofNullable(financialReportMapper.getUploadIndustryIndicators(financialReportId))
                    .orElse(new IndustryVO());
        }
    }
}

