package com.a11.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;
import org.springframework.web.multipart.MultipartFile;

@Data
@ApiModel(description = "上传财报时传递的数据模型")
public class FinancialAnalysisDTO {
    @ApiModelProperty("用户ID")
    private Integer userId; // 用户ID
    @ApiModelProperty("公司名称")
    private String companyName; // 公司名称
    @ApiModelProperty("股票代码")
    private String stockCode; // 股票代码
    @ApiModelProperty("分析任务名称")
    private String analysisName; // 分析任务名称
    @ApiModelProperty("上传的PDF文件")
    private MultipartFile pdfFile;
    @ApiModelProperty("财报年份")
    private Integer reportYear; // 财报年份
    @ApiModelProperty("财报的报告期（一季度、半年度、三季度、年度报告）")
    private String reportTime; // 财报时间
    @ApiModelProperty("财报的行业分类")
    private String industry; // 行业分类

}
