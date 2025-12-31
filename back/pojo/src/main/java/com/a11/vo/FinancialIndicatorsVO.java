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
@ApiModel(description = "查询财报指标返回的数据格式")
public class FinancialIndicatorsVO {
    @ApiModelProperty("报告期")
    private String reportTime; // 报告期,1为Q1 2=Q2 3= Q3 4=全年
    @ApiModelProperty("报告年份")
    private Integer reportYear; // 报告年份
    @ApiModelProperty("盈利质量指标")
    private JSONObject profitability;
    @ApiModelProperty("风险预警指标")
    private JSONObject riskWarning;
    @ApiModelProperty("成长与效率指标")
    private JSONObject growthEfficiency;
    @ApiModelProperty("估值与性价比指标")
    private JSONObject valuation;
}
