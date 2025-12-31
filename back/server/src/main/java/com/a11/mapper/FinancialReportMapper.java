package com.a11.mapper;

import com.a11.entity.FinancialReport;
import com.a11.vo.IndustryAvgVO;
import com.a11.vo.IndustryMaxVO;
import com.a11.vo.IndustryVO;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface FinancialReportMapper {
    /**
     * 根据公司ID和年份、报告期获取财务报告
     *
     * @param reportYear       年份
     * @param reportTimeStr 报告时间
     * @param companyId  公司ID
     * @return 财务报告数据
     */
    FinancialReport getFinancialReportByCompanyId(Integer reportYear, String reportTimeStr, Integer companyId);
    @Delete("DELETE FROM financial_report_user WHERE id = #{financialReportId}")
    void deleteById(Integer financialReportId);

    @Select("SELECT * FROM financial_report_user WHERE id = #{financialReportId}")
    FinancialReport getUploadData(Integer financialReportId);
    @Select("SELECT * FROM financial_report_user WHERE id = #{financialReportId}")
    FinancialReport getUploadIndicators(Integer financialReportId);

    IndustryMaxVO selectMaxMetricsByCompanyIds(
            @Param("companyIds") List<Integer> companyIds,
            @Param("reportYear") Integer reportYear,
            @Param("reportTime") String reportTime
    );

    IndustryAvgVO selectAvgMetricsByCompanyIds(@Param("companyIds") List<Integer> companyIds,
                                               @Param("reportYear") Integer reportYear,
                                               @Param("reportTime") String reportTime);

    IndustryVO getIndicators(@Param("companyId") Integer companyId,
                             @Param("reportYear") Integer reportYear,
                             @Param("reportTime") String reportTime);

    IndustryVO getUploadIndustryIndicators(@Param("financialReportId") Integer financialReportId);

    void insert(FinancialReport financialReport);

    void updateById(FinancialReport financialReport);
}
