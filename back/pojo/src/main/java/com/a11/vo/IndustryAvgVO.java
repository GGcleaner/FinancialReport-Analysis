package com.a11.vo;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ApiModel(description = "查询行业平均指标返回数据格式")
public class IndustryAvgVO {
    @ApiModelProperty("毛利率平均")
    private BigDecimal avgGrossProfitMargin;
    @ApiModelProperty("净利润率平均")
    private BigDecimal avgNetProfitMargin;
    @ApiModelProperty("资产负债率平均")
    private BigDecimal avgDebtToAssetRatio;
    @ApiModelProperty("权益乘数平均")
    private BigDecimal avgEquityMultiplier;
    @ApiModelProperty("应收账款周转率平均")
    private BigDecimal avgAccountsReceivableTurnover;
    @ApiModelProperty("存货周转率平均")
    private BigDecimal avgInventoryTurnover;
    @ApiModelProperty("营业收入增长率平均")
    private BigDecimal avgOperatingIncomeGrowthRate;
    @ApiModelProperty("净利润增长率平均")
    private BigDecimal avgNetProfitGrowthRate;
    @ApiModelProperty("每股净资产平均")
    private BigDecimal avgNetAssetPerShare;
    @ApiModelProperty("每股经营现金流平均")
    private BigDecimal avgOperatingCashFlowPerShare;
}

