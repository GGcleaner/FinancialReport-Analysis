package com.a11.vo;

import com.alibaba.fastjson2.JSONObject;
import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ApiModel(description = "查询返回的财报数据格式")
public class FinancialReportVO {
    @ApiModelProperty("公司名称")
    private String companyName; // 公司名称
    @ApiModelProperty("股票代码")
    private String stockCode; // 股票代码
    @ApiModelProperty("行业")
    private String industry; // 行业
    @ApiModelProperty("报告期")
    private String reportTime; // 报告期,1为Q1 2=Q2 3= Q3 4=全年
    @ApiModelProperty("报告年份")
    private Integer reportYear; // 报告年份
    @ApiModelProperty("资产负债表")
    private JSONObject balanceSheet;// 资产负债表
    @ApiModelProperty("利润表")
    //@TableField(typeHandler = Fastjson2TypeHandler.class)
    private JSONObject incomeStatement; // 利润表
    @ApiModelProperty("现金流量表")
    //@TableField(typeHandler = Fastjson2TypeHandler.class)
    private JSONObject cashFlow; // 现金流量表

}
