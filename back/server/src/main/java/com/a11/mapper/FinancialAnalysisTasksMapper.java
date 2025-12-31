package com.a11.mapper;

import com.a11.entity.FinancialAnalysis;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface FinancialAnalysisTasksMapper {
    @Select("select count(*) from financial_analysis")
    int countFinancialAnalysisTasks();

    @Select("SELECT * from financial_analysis WHERE user_id = #{userId}")
    List<FinancialAnalysis> listsByUserId(Integer userId);
    @Select("SELECT count(*) from financial_analysis WHERE user_id = #{userId}")
    int countByUserId(Integer userId);
    @Insert("INSERT INTO financial_analysis (user_id, company_id, analysis_name, create_time,end_time,status,financial_report_id) " +
            "VALUES (#{userId}, #{companyId}, #{analysisName}, #{createTime},#{endTime}, #{status},#{financialReportId})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
    void insert(FinancialAnalysis financialAnalysis);



    @Delete("DELETE FROM financial_analysis WHERE id = #{financialAnalysisId}")
    void deleteById(Integer financialAnalysisId);

    @Select("SELECT financial_report_id FROM financial_analysis WHERE id = #{financialAnalysisId}")
    Integer getFinancialReportIdByAnalysisId(Integer financialAnalysisId);

    @Select("SELECT * FROM financial_analysis WHERE id = #{id}")
    FinancialAnalysis selectById(Integer id);

    void updateById(FinancialAnalysis financialAnalysis);
}
