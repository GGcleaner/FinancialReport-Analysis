package com.a11.vo;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.annotations.ApiModel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ApiModel(description = "创建分析任务返回的数据格式")
public class FinancialAnalysisVO {
    private Integer id; // 主键ID
    private String companyName; // 公司名称
    private Integer companyId; // 公司ID
    private String industry; // 行业
    private String analysisName; // 分析任务名称
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime; // 创建时间
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime endTime; // 结束时间
    private Integer status; // 状态
    private Integer financialReportId; // 财务报表ID,非必须

}
