package com.a11.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialReport implements Serializable {
        private Integer id;
        private Integer companyId;
        private String reportTime;
        private Integer reportYear;
        private String balanceSheet;      // JSON 存字符串
        private String incomeStatement;
        private String cashFlow;
        private String profitability;
        private String riskWarning;
        private String growthEfficiency;
        private String valuation;

}
