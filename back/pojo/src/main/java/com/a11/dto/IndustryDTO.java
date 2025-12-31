package com.a11.dto;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.Data;

@Data
@ApiModel(description = "查看财报行业指标时传递的数据模型")
public class IndustryDTO {
    @ApiModelProperty("公司ID")
    private Integer companyId; // 公司ID
    @ApiModelProperty("报告年份")
    private Integer reportYear; // 报告年份
    @ApiModelProperty("报告期（一季度、半年度、三季度、年度报告）")
    private String reportTime; // 报告期,一季度、半年度、三季度、年度报告
    @ApiModelProperty("是否为上传的财报")
    private boolean isUpload; // 是否为上传的财报
    @ApiModelProperty("财报ID，如果是上传的财报则必须传")
    private Integer financialReportId; // 财报ID，如果是上传的财报则必须传，否则为null
}
