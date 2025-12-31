package com.a11.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.annotations.ApiModel;
import lombok.Data;

import java.nio.channels.Pipe;
import java.time.LocalDateTime;

@Data
@ApiModel(description = "搜索公司之后创建财报时传递的数据模型")
public class FinancialAnalysisDTO2 {
    private Integer userId; // 用户ID
    private Integer companyId; // 公司ID
    private String analysisName; // 分析任务名称
    //公司名称
    private String companyName;
    //公司股票编号
    private String stockCode;
    //行业
    private String industry;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime; // 创建时间

}
