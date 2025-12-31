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
@ApiModel(description = "查询行业最高指标返回数据格式")
public class IndustryMaxVO {
    @ApiModelProperty("毛利率最高")
    private BigDecimal maxGrossProfitMargin;
    @ApiModelProperty("净利润率最高")
    private BigDecimal maxNetProfitMargin;
    @ApiModelProperty("资产负债率最高")
    private BigDecimal maxDebtToAssetRatio;
    @ApiModelProperty("权益乘数最高")
    private BigDecimal maxEquityMultiplier;
    @ApiModelProperty("应收账款周转率最高")
    private BigDecimal maxAccountsReceivableTurnover;
    @ApiModelProperty("存货周转率最高")
    private BigDecimal maxInventoryTurnover;
    @ApiModelProperty("营业收入增长率最高")
    private BigDecimal maxOperatingIncomeGrowthRate;
    @ApiModelProperty("净利润增长率最高")
    private BigDecimal maxNetProfitGrowthRate;
    @ApiModelProperty("每股净资产最高")
    private BigDecimal maxNetAssetPerShare;
    @ApiModelProperty("每股经营现金流最高")
    private BigDecimal maxOperatingCashFlowPerShare;
}
