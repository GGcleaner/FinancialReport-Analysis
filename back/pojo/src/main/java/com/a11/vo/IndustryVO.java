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
@ApiModel(description = "查询财报行业指标返回数据格式")
public class IndustryVO {
    @ApiModelProperty("毛利率")
    private BigDecimal GrossProfitMargin;
    @ApiModelProperty("净利润率")
    private BigDecimal NetProfitMargin;
    @ApiModelProperty("资产负债率")
    private BigDecimal DebtToAssetRatio;
    @ApiModelProperty("权益乘数")
    private BigDecimal EquityMultiplier;
    @ApiModelProperty("应收账款周转率")
    private BigDecimal AccountsReceivableTurnover;
    @ApiModelProperty("存货周转率")
    private BigDecimal InventoryTurnover;
    @ApiModelProperty("营业收入增长率")
    private BigDecimal OperatingIncomeGrowthRate;
    @ApiModelProperty("净利润增长率")
    private BigDecimal NetProfitGrowthRate;
    @ApiModelProperty("每股净资产")
    private BigDecimal NetAssetPerShare;
    @ApiModelProperty("每股经营现金流")
    private BigDecimal OperatingCashFlowPerShare;
}
