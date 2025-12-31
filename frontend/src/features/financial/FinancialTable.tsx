import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Minus, Info, X } from 'lucide-react';
import CozeChatWidget from '../../features/ai/CozeChatWidget.js';
import {
  getFinancialReportData,
  getFinancialReportIndicators,
  getUploadedFinancialReportData,
  getUploadedFinancialReportIndicators,
  getCurrentIndustryMetrics,
  getIndustryAvg,
  getIndustryTop,
  handleApiError
} from '../../api/client';

const convertApiDataToComponentFormat = (apiData: any, selectedItem: string) => {
  if (!apiData || !Array.isArray(apiData)) return null;

  const sortedData = [...apiData].sort((a, b) => b.reportYear - a.reportYear);

  const periods = sortedData.map(item => ({
    label: item.reportTime || '年度报告',
    date: String(item.reportYear)
  }));

  if (selectedItem === 'balance-sheet') {
    const sections = [
      {
        name: '',
        items: [
          { name: '资产总计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.资产总计)), unit: '元' },
          { name: '负债合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.负债合计)), unit: '元' },
          { name: '归属于母公司所有者权益合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.归属于母公司所有者权益合计)), unit: '元' },
          { name: '交易性金融资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.交易性金融资产)), unit: '元' },
          { name: '应收利息', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应收利息)), unit: '元' },

          { name: '固定资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.固定资产)), unit: '元' },
          { name: '无形资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.无形资产)), unit: '元' },
          { name: '在建工程', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.在建工程)), unit: '元' },
          { name: '递延所得税资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.递延所得税资产)), unit: '元' },
          { name: '递延收益', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.递延收益)), unit: '元' },
          { name: '交易性金融负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.交易性金融负债)), unit: '元' },
          { name: '应付职工薪酬', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付职工薪酬)), unit: '元' },
          { name: '应交税费', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应交税费)), unit: '元' },
          { name: '预计负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.预计负债)), unit: '元' },
          { name: '递延所得税负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.递延所得税负债)), unit: '元' },
          { name: '应付债券', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付债券)), unit: '元' },
          { name: '股本', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.股本)), unit: '元' },
          { name: '资本公积', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.资本公积)), unit: '元' },
          { name: '盈余公积', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.盈余公积)), unit: '元' },
          { name: '未分配利润', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.未分配利润)), unit: '元' },
          { name: '少数股东权益', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.少数股东权益)), unit: '元' },
          { name: '股东权益合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.股东权益合计)), unit: '元' },
          { name: '负债和股东权益总计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.负债和股东权益总计)), unit: '元' },
          { name: '长期股权投资', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期股权投资)), unit: '元' },
          { name: '衍生金融负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.衍生金融负债)), unit: '元' },
          { name: '一般风险准备', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.一般风险准备)), unit: '元' },
          { name: '外币报表折算差额', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.外币报表折算差额)), unit: '元' },
          { name: '商誉', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.商誉)), unit: '元' },
          { name: '投资性房地产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.投资性房地产)), unit: '元' },
          { name: '应付利息', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付利息)), unit: '元' },
          { name: '库存股', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.库存股)), unit: '元' },
          { name: '其他综合收益', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他综合收益)), unit: '元' },
          { name: '其他权益工具', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他权益工具)), unit: '元' },
          { name: '货币资金', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.货币资金)), unit: '元' },
          { name: '应收票据', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应收票据)), unit: '元' },
          { name: '应收账款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付账款)), unit: '元' },
          { name: '应收股利', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应收股利)), unit: '元' },
          { name: '预付款项', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.预付款项)), unit: '元' },
          { name: '其他应收款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他应收款)), unit: '元' },
          { name: '非流动资产合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.非流动资产合计)), unit: '元' },
          { name: '存货', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.存货)), unit: '元' },
          { name: '其他流动资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他流动资产)), unit: '元' },

          { name: '流动资产合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.流动资产合计)), unit: '元' },
          { name: '长期应收款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期应收款)), unit: '元' },
          { name: '开发支出', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.开发支出)), unit: '元' },
          { name: '长期待摊费用', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期待摊费用)), unit: '元' },
          { name: '其他非流动资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他非流动资产)), unit: '元' },

          { name: '非流动资产合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.非流动资产合计)), unit: '元' },
          { name: '短期借款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.短期借款)), unit: '元' },
          { name: '应付票据', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付票据)), unit: '元' },
          { name: '应付账款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付账款)), unit: '元' },
          { name: '应付股利', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应付股利)), unit: '元' },
          { name: '其他应付款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他应付款)), unit: '元' },
          { name: '一年内到期的非流动负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.一年内到期的非流动负债)), unit: '元' },
          { name: '预收款项', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.预收款项)), unit: '元' },

          { name: '流动负债合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.流动负债合计)), unit: '元' },
          { name: '长期借款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期借款)), unit: '元' },
          { name: '长期应付款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期应付款)), unit: '元' },
          { name: '长期应付职工薪酬', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期应付职工薪酬)), unit: '元' },

          { name: '非流动负债合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.非流动负债合计)), unit: '元' },
          { name: '其他流动负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他流动负债)), unit: '元' },
          { name: '应收票据及应收账款', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.应收票据及应收账款)), unit: '元' },
          { name: '合同资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.合同资产)), unit: '元' },

          { name: '合同负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.合同负债)), unit: '元' },
          { name: '其他非流动金融资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.其他非流动金融资产)), unit: '元' },

          { name: '持有待售资产', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.持有待售资产)), unit: '元' },
          { name: '持有待售负债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.持有待售负债)), unit: '元' },
          { name: '永续债', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.永续债)), unit: '元' },
          { name: '专项储备', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.专项储备)), unit: '元' },
          { name: '长期应付款合计', values: sortedData.map(item => formatNumber(item.balanceSheet?.data?.长期应付款合计)), unit: '元' },

        ].filter(item => !item.values.every(value => value === '--')) // 过滤掉所有值都为空的项
      }
    ];

    return {
      title: '资产负债表',
      subtitle: 'Balance Sheet',
      description: '反映企业在特定时点的财务状况，包括资产、负债和所有者权益。',
      sections,
      periods
    };
  } else if (selectedItem === 'income-statement') {
    const sections = [
      {
        name: '',
        items:[
          { name: '净利润', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.净利润)), unit: '元' },
          { name: '归属于母公司所有者的净利润', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.归属于母公司所有者的净利润)), unit: '元' },
          { name: '营业收入', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业收入)), unit: '元' },
          { name: '营业总收入', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业总收入)), unit: '元' },
          { name: '营业利润', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业利润)), unit: '元' },
          { name: '公允价值变动收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.公允价值变动收益)), unit: '元' },
          { name: '对联营企业和合营企业的投资收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.对联营企业和合营企业的投资收益)), unit: '元' },
          { name: '投资收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.投资收益)), unit: '元' },
          { name: '汇兑收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.汇兑收益)), unit: '元' },
          { name: '不能重分类进损益的其他综合收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.不能重分类进损益的其他综合收益)), unit: '元' },
          { name: '税金及附加', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.税金及附加)), unit: '元' },
          { name: '资产减值损失', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.资产减值损失)), unit: '元' },
          { name: '营业外收入', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业外收入)), unit: '元' },
          { name: '营业外支出', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业外支出)), unit: '元' },
          { name: '利润总额', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.利润总额)), unit: '元' },
          { name: '所得税费用', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.所得税费用)), unit: '元' },
          { name: '少数股东损益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.少数股东损益)), unit: '元' },
          { name: '基本每股收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.基本每股收益)), unit: '元' },
          { name: '稀释每股收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.稀释每股收益)), unit: '元' },
          { name: '归属于母公司所有者的其他综合收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.归属于母公司所有者的其他综合收益)), unit: '元' },
          { name: '归属于少数股东的其他综合收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.归属于少数股东的其他综合收益)), unit: '元' },
          { name: '归属于母公司所有者的综合收益总额', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.归属于母公司所有者的综合收益总额)), unit: '元' },
          { name: '归属于少数股东的综合收益总额', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.归属于少数股东的综合收益总额)), unit: '元' },
          { name: '扣除非经常性损益后的净利润', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.扣除非经常性损益后的净利润)), unit: '元' },
          { name: '信用减值损失', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.信用减值损失)), unit: '元' },
          { name: '营业成本', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.营业成本)), unit: '元' },
          { name: '销售费用', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.销售费用)), unit: '元' },
          { name: '管理费用', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.管理费用)), unit: '元' },
          { name: '研发费用', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.研发费用)), unit: '元' },
          { name: '财务费用', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.财务费用)), unit: '元' },
          { name: '财务费用-利息支出', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.财务费用_利息支出)), unit: '元' },
          { name: '财务费用-利息收入', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.财务费用_利息收入)), unit: '元' },
          { name: '资产处置收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.资产处置收益)), unit: '元' },
          { name: '非流动资产处置利得', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.非流动资产处置利得)), unit: '元' },
          { name: '非流动资产处置损失', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.非流动资产处置损失)), unit: '元' },
          { name: '持续经营净利润', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.持续经营净利润)), unit: '元' },
          { name: '其他收益', values: sortedData.map(item => formatNumber(item.incomeStatement?.data?.其他收益)), unit: '元' }
        ].filter(item => !item.values.every(value => value === '--'))
      }
    ];

    return {
      title: '利润表',
      subtitle: 'Income Statement',
      description: '反映企业在一定期间内的经营成果，包括收入、成本、费用和利润。',
      sections,
      periods
    };
  } else if (selectedItem === 'cash-flow') {
    const sections = [
      {
        name: '',
        items: [
          { name: '经营活动现金流量净额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.经营活动现金流量净额)), unit: '元' },
          { name: '投资活动现金流量净额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.投资活动现金流量净额)), unit: '元' },
          { name: '筹资活动现金流量净额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.筹资活动现金流量净额)), unit: '元' },
          { name: '收到其他与经营活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['收到其他与经营活动有关的现金'])), unit: '元' },
          { name: '经营活动现金流入小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['经营活动现金流入小计'])), unit: '元' },
          { name: '支付给职工以及为职工支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['支付给职工以及为职工支付的现金'])), unit: '元' },
          { name: '支付的各项税费', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['支付的各项税费'])), unit: '元' },
          { name: '支付其他与经营活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['支付其他与经营活动有关的现金'])), unit: '元' },
          { name: '经营活动现金流出小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['经营活动现金流出小计'])), unit: '元' },
          { name: '收回投资收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['收回投资收到的现金'])), unit: '元' },
          { name: '取得投资收益收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['取得投资收益收到的现金'])), unit: '元' },
          { name: '处置固定资产、无形资产和其他长期资产收回的现金净额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['处置固定资产、无形资产和其他长期资产收回的现金净额'])), unit: '元' },
          { name: '处置子公司及其他营业单位收到的现金净额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['处置子公司及其他营业单位收到的现金净额'])), unit: '元' },
          { name: '收到其他与投资活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['收到其他与投资活动有关的现金'])), unit: '元' },
          { name: '投资活动现金流入小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['投资活动现金流入小计'])), unit: '元' },
          { name: '投资支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['投资支付的现金'])), unit: '元' },
          { name: '购建固定资产、无形资产和其他长期资产支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['购建固定资产、无形资产和其他长期资产支付的现金'])), unit: '元' },
          { name: '支付其他与投资活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['支付其他与投资活动有关的现金'])), unit: '元' },
          { name: '投资活动现金流出小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['投资活动现金流出小计'])), unit: '元' },
          { name: '吸收投资收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['吸收投资收到的现金'])), unit: '元' },
          { name: '子公司吸收少数股东投资收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['子公司吸收少数股东投资收到的现金'])), unit: '元' },
          { name: '发行债券收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['发行债券收到的现金'])), unit: '元' },
          { name: '取得借款收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['取得借款收到的现金'])), unit: '元' },
          { name: '收到其他与筹资活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['收到其他与筹资活动有关的现金'])), unit: '元' },
          { name: '筹资活动现金流入小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['筹资活动现金流入小计'])), unit: '元' },
          { name: '偿还债务支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['偿还债务支付的现金'])), unit: '元' },
          { name: '分配股利、利润或偿付利息支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['分配股利、利润或偿付利息支付的现金'])), unit: '元' },
          { name: '子公司支付给少数股东的股利、利润', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['子公司支付给少数股东的股利、利润'])), unit: '元' },
          { name: '支付其他与筹资活动有关的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['支付其他与筹资活动有关的现金'])), unit: '元' },
          { name: '筹资活动现金流出小计', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['筹资活动现金流出小计'])), unit: '元' },
          { name: '汇率变动对现金及现金等价物的影响', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['汇率变动对现金及现金等价物的影响'])), unit: '元' },
          { name: '现金及现金等价物净增加额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['现金及现金等价物净增加额'])), unit: '元' },
          { name: '期初现金及现金等价物余额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['期初现金及现金等价物余额'])), unit: '元' },
          { name: '期末现金及现金等价物余额', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['期末现金及现金等价物余额'])), unit: '元' },
          { name: '销售商品、提供劳务收到的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['销售商品、提供劳务收到的现金'])), unit: '元' },
          { name: '收到的税费返还', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['收到的税费返还'])), unit: '元' },
          { name: '购买商品、接受劳务支付的现金', values: sortedData.map(item => formatNumber(item.cashFlow?.data?.['购买商品、接受劳务支付的现金'])), unit: '元' }
        ].filter(item => !item.values.every(value => value === '--'))
      }
    ];

    return {
      title: '现金流量表',
      subtitle: 'Cash Flow Statement',
      description: '反映企业在一定期间内现金和现金等价物流入和流出的情况。',
      sections,
      periods
    };
  }

  return null;
};

const formatNumber = (value: number | undefined): string => {
  if (value === undefined || value === null || isNaN(value)) return '--';

  if (Math.abs(value) >= 100000000) {
    return (value / 100000000).toFixed(2) + '亿元';
  } else if (Math.abs(value) >= 10000) {
    return (value / 10000).toFixed(2) + '万元';
  } else if (Math.abs(value) < 1000) {
    return value.toFixed(2);
  } else {
    return value.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }
};

const formatIndicatorValue = (value: string): string => {
  if (value === '--' || value === 'undefined' || value === 'null') return '--';

  // 尝试解析数值部分
  const match = value.match(/^([-+]?\d*\.?\d+)([%元次天倍]?)$/);
  if (!match) return value;

  const numStr = match[1];
  const unit = match[2];

  const num = parseFloat(numStr);
  if (isNaN(num)) return value;

  // 应用与 formatNumber 相同的格式化逻辑
  let formattedValue: string;
  if (Math.abs(num) >= 100000000) {
    formattedValue = (num / 100000000).toFixed(2) + '亿元';
  } else if (Math.abs(num) >= 10000) {
    formattedValue = (num / 10000).toFixed(2) + '万元';
  } else if (Math.abs(num) < 1000) {
    formattedValue = num.toFixed(2);
  } else {
    formattedValue = num.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
  }

  // 保留原始单位（如果有的话）
  return unit ? formattedValue + unit : formattedValue;
};

const indicatorMetadata = {
  'profit-quality': {
    '毛利率': {
    formula: '（营业收入 - 营业成本）÷ 营业收入 × 100%',
    meaning: '产品/服务基础盈利空间，越高说明 "成本覆盖能力强"，是盈利的 "基本盘"（消费、制造业核心指标）',
  },
  '营业利润率': {
    formula: '营业利润 ÷ 营业收入 × 100%',
    meaning: '核心经营业务的盈利能力，剔除投资、营业外收支干扰，看主业 "造血能力"（机构投研必看）',
    unit: '%'
  },
  '净利润率（净利率）': {
    formula: '净利润 ÷ 营业收入 × 100%',
    meaning: '最终盈利效率，反映 1 元营收转化为净利润的比例，综合体现成本控制、费用管理能力（对比同行找优势）',
    unit: '%'
  },
  '经营现金流与净利润比': {
    formula: '经营活动现金流量净额 ÷ 净利润',
    meaning: '利润的 "含金量"：1 元净利润对应多少真实现金流入（＞1 代表利润有现金支撑，警惕利润注水）',
    unit: ''
  },
  '核心净利润率': {
    formula: '（核心净利润 ÷ 营业收入）× 100%',
    meaning: '剔除非经常性损益、偶发项目后的盈利效率，更真实反映主业持续盈利能力（成长股、周期股筛选关键）',
    unit: '%'
  },
  '营业利润与利润总额比': {
    formula: '营业利润 ÷ 利润总额 × 100%',
    meaning: '主业利润占比，越高说明利润 "依赖主业"，而非投资、补贴等（判断盈利质量，避免 "副业撑场面"）',
    unit: '%'
  }
  },
  'risk-warning': {
    '资产负债率': {
      formula: '总负债 ÷ 总资产 × 100%',
      meaning: '债务占总资产比例，反映长期债务压力（房企、基建等重资产行业核心风险指标）',
      unit: '%'
    },
    '流动比率': {
      formula: '流动资产 ÷ 流动负债',
      meaning: '短期偿债能力：1 元流动负债对应多少流动资产（传统标准≥2，新兴行业可放宽，但＜1 预警）',
      unit: ''
    },
    '速动比率': {
      formula: '（流动资产 - 存货）÷ 流动负债',
      meaning: '更严格的短期偿债指标，剔除存货影响（存货周转慢、贬值行业，如服装制造，＜1 需警惕）',
      unit: ''
    },
    '现金债务比': {
      formula: '经营活动现金流量净额 ÷ 总负债',
      meaning: '现金对债务的覆盖能力，越高说明 "用经营现金流还债的能力强"（债务集中到期时，避免违约）',
      unit: ''
    },
    '应收账款周转率': {
      formula: '营业收入 ÷ 平均应收账款余额',
      meaning: '回款效率：越高说明 "下游付款快"（B 端业务多的企业，低周转率可能对应坏账风险）',
      unit: '次'
    },
    '存货周转率': {
      formula: '营业成本 ÷ 平均存货余额',
      meaning: '库存管理效率：越高说明 "卖得快、不压货"（消费电子、零售行业关键，低周转率可能滞销减值）',
      unit: '次'
    },
    '现金转换周期': {
      formula: '应收账款周转天数 + 存货周转天数 - 应付账款周转天数',
      meaning: '从 "付供应商款" 到 "收客户款" 的周期，越短说明 "资金占用少、运营效率高"（制造业、贸易企业核心指标）',
      unit: '天'
    }
  },
  'growth-efficiency': {
    '营业收入增长率': {
      formula: '（本期营业收入 - 上期营业收入）÷ 上期营业收入 × 100%',
      meaning: '业务扩张速度，反映市场需求与竞争力（成长股核心指标，持续高增长＞20% 为佳）',
      unit: '%'
    },
    '净利润增长率': {
      formula: '（本期净利润 - 上期净利润）÷ 上期净利润 × 100%',
      meaning: '盈利增长能力，需结合扣非净利润（避免非经常性损益干扰，与营收增速匹配更优质）',
      unit: '%'
    },
    '总资产周转率': {
      formula: '营业收入 ÷ 平均总资产',
      meaning: '资产利用效率：1 元资产创造多少收入（制造业、传统行业关键，高周转率 = 资产运营高效）',
      unit: '次'
    },
    '流动资产周转率': {
      formula: '营业收入 ÷ 平均流动资产',
      meaning: '流动资产运营效率，反映短期资产周转速度（轻资产行业，如互联网，高周转率 = 资金活用）',
      unit: '次'
    },
    '固定资产周转率': {
      formula: '营业收入 ÷ 平均固定资产',
      meaning: '固定资产利用效率，重资产行业（如钢铁、电力）核心指标，高周转率 = 产能利用率高、设备没闲置',
      unit: '次'
    },
    '净资产增长率': {
      formula: '（期末净资产 - 期初净资产）÷ 期初净资产 × 100%',
      meaning: '股东权益增长速度，反映企业 "内生增长 + 外部融资" 的综合效果（成长股净资产持续增长为佳）',
      unit: '%'
    }
  },
  'valuation-value': {
    '净资产收益率': {
      formula: '净利润 ÷ 平均净资产 × 100%',
      meaning: '股东权益收益水平，反映 "用股东钱赚钱" 的能力（巴菲特选股标准，持续＞15% 优质）',
      unit: '%'
    },
    '总资产收益率': {
      formula: '净利润 ÷ 平均总资产 × 100%',
      meaning: '全部资产收益水平，对比 ROE 看 "杠杆影响"（ROE 高但 ROA 低，可能靠加杠杆推高收益，风险大）',
      unit: '%'
    },
    '权益乘数': {
      formula: '总资产 ÷ 股东权益',
      meaning: '财务杠杆倍数：1 元股东权益撬动多少总资产（高乘数 = 高杠杆，周期行业上行期受益，下行期风险大）',
      unit: ''
    },
    '每股净资产': {
      formula: '股东权益总额 ÷ 当期发行在外普通股股数',
      meaning: '每股对应净资产价值，是股价的 "安全垫"（破净股即股价＜每股净资产，需结合资产质量判断）',
      unit: '元'
    },
    '每股经营现金流': {
      formula: '经营活动现金流量净额 ÷ 当期发行在外普通股股数',
      meaning: '每股对应经营现金流入，反映 "真金白银" 的创造能力（＞每股收益 说明利润质量高）',
      unit: '元'
    },
    '研发费用率': {
      formula: '研发费用 ÷ 营业收入 × 100%',
      meaning: '创新投入强度（科技、生物医药等行业关键，高研发率 = 长期竞争力，但短期影响利润）',
      unit: '%'
    }
  }
};

const convertApiIndicatorDataToComponentFormat = (apiData: any, selectedItem: string) => {
  if (!apiData) return null;

  const dataArray = Array.isArray(apiData) ? apiData : [apiData];

  if (selectedItem === 'profit-quality') {
    const indicatorsMap: Record<string, { formula: string; meaning: string; values: string[]; unit: string }> = {};

    dataArray.forEach((dataItem, index) => {
      const profitabilityData = dataItem.profitability?.data || {};
      Object.entries(profitabilityData).forEach(([key, value]) => {

        const meta = indicatorMetadata['profit-quality'][key] || {};

        if (!indicatorsMap[key]) {
          indicatorsMap[key] = {
            formula: meta.formula || '暂无公式',
            meaning: meta.meaning || '暂无说明',
            values: Array(dataArray.length).fill('--'),
            unit: ''
          };
        }
        const processedValue = Array.isArray(value) ? (value[0] !== undefined ? String(value[0]) : '--') : String(value);
        indicatorsMap[key].values[index] = formatIndicatorValue(processedValue);
      });
    });

    const apiIndicators = Object.entries(indicatorsMap).map(([name, data]) => ({
      name,
      formula: data.formula,
      meaning: data.meaning,
      values: data.values,
      unit: data.unit
    })).filter(indicator => !indicator.values.every(value => value === '0.00'));;

    return {
      title: '盈利质量指标',
      subtitle: 'Profit Quality Indicators',
      description: '评估企业盈利能力和质量的关键指标',
      indicators: apiIndicators
    };
  }
  else if (selectedItem === 'risk-warning') {
    const indicatorsMap: Record<string, { formula: string; meaning: string; values: string[]; unit: string }> = {};

    dataArray.forEach((dataItem, index) => {
      const riskWarningData = dataItem.riskWarning?.data || {};
      Object.entries(riskWarningData).forEach(([key, value]) => {

        const meta = indicatorMetadata['risk-warning'][key] || {};

        if (!indicatorsMap[key]) {
          indicatorsMap[key] = {
            formula: meta.formula || '暂无公式',
            meaning: meta.meaning || '暂无说明',
            values: Array(dataArray.length).fill('--'),
            unit: meta.unit || ''
          };
        }
        const processedValue = Array.isArray(value) ? (value[0] !== undefined ? String(value[0]) : '--') : String(value);
        indicatorsMap[key].values[index] = formatIndicatorValue(processedValue);
      });
    });

    const apiIndicators = Object.entries(indicatorsMap).map(([name, data]) => ({
      name,
      formula: data.formula,
      meaning: data.meaning,
      values: data.values,
      unit: data.unit
    })).filter(indicator => !indicator.values.every(value => value === '0.00'));;

    return {
      title: '风险预警指标',
      subtitle: 'Risk Warning Indicators',
      description: '识别企业潜在风险的关键指标',
      indicators: apiIndicators
    };
  }

  else if (selectedItem === 'growth-efficiency') {
    const indicatorsMap: Record<string, { formula: string; meaning: string; values: string[]; unit: string }> = {};

    dataArray.forEach((dataItem, index) => {
      const growthEfficiencyData = dataItem.growthEfficiency?.data || {};
      Object.entries(growthEfficiencyData).forEach(([key, value]) => {

        const meta = indicatorMetadata['growth-efficiency'][key] || {};

        if (!indicatorsMap[key]) {
          indicatorsMap[key] = {
            formula: meta.formula || '暂无公式',
            meaning: meta.meaning || '暂无说明',
            values: Array(dataArray.length).fill('--'),
            unit: meta.unit || ''
          };
        }
        const processedValue = Array.isArray(value) ? (value[0] !== undefined ? String(value[0]) : '--') : String(value);
        indicatorsMap[key].values[index] = formatIndicatorValue(processedValue);
      });
    });

    const apiIndicators = Object.entries(indicatorsMap).map(([name, data]) => ({
      name,
      formula: data.formula,
      meaning: data.meaning,
      values: data.values,
      unit: data.unit
    })).filter(indicator => !indicator.values.every(value => value === '0.00'));;

    return {
      title: '成长与效率指标',
      subtitle: 'Growth & Efficiency Indicators',
      description: '评估企业成长潜力和运营效率的关键指标',
      indicators: apiIndicators
    };
  }

  else if (selectedItem === 'valuation-value') {
    const indicatorsMap: Record<string, { formula: string; meaning: string; values: string[]; unit: string }> = {};

    dataArray.forEach((dataItem, index) => {
      const valuationData = dataItem.valuation?.data || {};
      Object.entries(valuationData).forEach(([key, value]) => {

        const meta = indicatorMetadata['valuation-value'][key] || {};

        if (!indicatorsMap[key]) {
          indicatorsMap[key] = {
            formula: meta.formula || '暂无公式',
            meaning: meta.meaning || '暂无说明',
            values: Array(dataArray.length).fill('--'),
            unit: meta.unit || ''
          };
        }
        const processedValue = Array.isArray(value) ? (value[0] !== undefined ? String(value[0]) : '--') : String(value);
        indicatorsMap[key].values[index] = formatIndicatorValue(processedValue);
      });
    });

    const apiIndicators = Object.entries(indicatorsMap).map(([name, data]) => ({
      name,
      formula: data.formula,
      meaning: data.meaning,
      values: data.values,
      unit: data.unit
    })).filter(indicator => !indicator.values.every(value => value === '0.00'));;

    return {
      title: '估值与性价比指标',
      subtitle: 'Valuation & Value Indicators',
      description: '评估企业估值水平和投资价值的关键指标',
      indicators: apiIndicators
    };
  }

  return apiData;
};

const generateFinancialData = (taskType: 'search' | 'upload') => {
  if (taskType === 'upload') {
    return {
      periods: [{
        label: '上传财报',
        date: '2024/12/31'
      }]
    };
  }

  const currentYear = new Date().getFullYear();
  const periods = [];
  for (let i = 0; i < 5; i++) {
    const year = currentYear - i;
    periods.push({
      label: '年份',
      date: `${year}/12/31`
    });
  }

  return { periods };
};

interface IndicatorCardProps {
  indicator: {
    name: string;
    formula: string;
    meaning: string;
  };
  onClose: () => void;
}

const IndicatorCard: React.FC<IndicatorCardProps> = ({ indicator, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-xl border border-orange-500/20 max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-orange-500/20">
          <h3 className="text-xl font-bold text-white">{indicator.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h4 className="text-orange-400 font-medium mb-2">计算公式</h4>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-orange-500/20">
              <code className="text-cyan-400 text-lg">{indicator.formula}</code>
            </div>
          </div>

          <div>
            <h4 className="text-orange-400 font-medium mb-2">含义与场景价值</h4>
            <div className="bg-gray-800/50 rounded-lg p-4 border border-orange-500/20">
              <p className="text-gray-300 leading-relaxed">{indicator.meaning}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
interface FinancialTableProps {
  taskType?: 'search' | 'upload';
  selectedItem?: string;
  companyId?: number;
  companyName?: string;
  industry?: string;
  reportTime?: string;
  financialReportId?: number;
}

export default function FinancialTable({
  taskType = 'search',
  selectedItem = 'balance-sheet',
  companyId,
  companyName,
  industry,
  reportTime = '4',
  financialReportId
}: FinancialTableProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [realFinancialData, setRealFinancialData] = useState<unknown>(null);
  const [realIndicatorData, setRealIndicatorData] = useState<unknown>(null);
  const [apiPeriods, setApiPeriods] = useState<Array<{label: string, date: string}>>([]);
  const [industryData, setIndustryData] = useState<{
    current?: unknown;
    average?: unknown;
    top?: unknown;
  } | null>(null);
  const [selectedIndicator, setSelectedIndicator] = useState<{
    name: string;
    formula: string;
    meaning: string;
  } | null>(null);

  const fetchFinancialData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (taskType === 'search' && !companyId) {
        setError('缺少公司ID，无法加载财务数据');
        setLoading(false);

        return;
      }

      const actualCompanyId = companyId || 1;
      const scope = 6;
      const actualReportTime = Number(reportTime) || 4;
      const currentYear = new Date().getFullYear();
      const startReportYear = currentYear - 4;

      if (taskType === 'upload') {
        if (!financialReportId) {
          setError('上传任务缺少财报ID');
          setLoading(false);
          return;
        }

        const [dataResponse, indicatorResponse] = await Promise.all([
          getUploadedFinancialReportData(financialReportId),
          getUploadedFinancialReportIndicators(financialReportId)
        ]);

        if (dataResponse.code === 1 && dataResponse.data) {
          const data = dataResponse.data;
          const dataArray = Array.isArray(data) ? data : [data];

          const convertedData = convertApiDataToComponentFormat(dataArray, selectedItem);

          setRealFinancialData(convertedData);
          const periods = dataArray.map((item: any) => ({
            label: item.reportTime || '报告期',
            date: String(item.reportYear) || '2024'
          }));
          setApiPeriods(periods);
        } else {
          setError(dataResponse.msg || '获取上传的财报数据失败');
        }

        if (indicatorResponse.code === 1 && indicatorResponse.data) {
          const indicatorData = indicatorResponse.data;
          const indicatorArray = Array.isArray(indicatorData) ? indicatorData : [indicatorData];
          const convertedIndicatorData = convertApiIndicatorDataToComponentFormat(indicatorArray, selectedItem);
          setRealIndicatorData(convertedIndicatorData);
          const periods = indicatorArray.map((item: any) => ({
            label: item.reportTime || '报告期',
            date: String(item.reportYear) || '2024'
          }));
          setApiPeriods(periods);
        } else {
          setError(indicatorResponse.msg || '获取上传的财报指标失败');
        }
      } else {

        if (selectedItem === 'balance-sheet' || selectedItem === 'income-statement' || selectedItem === 'cash-flow') {

          const dataResponse = await getFinancialReportData(scope, actualReportTime, actualCompanyId, startReportYear);

          if (dataResponse.code === 1 && dataResponse.data) {
            const convertedData = convertApiDataToComponentFormat(dataResponse.data, selectedItem);
            setRealFinancialData(convertedData);
            if (dataResponse.data && Array.isArray(dataResponse.data)) {
              const periods = dataResponse.data.map((item: any) => ({
                label: item.reportTime || '报告期',
                date: String(item.reportYear) || '2024'
              }));
              setApiPeriods(periods);
            }
          } else {
            setError(dataResponse.msg || '获取财报数据失败');
          }
        } else if (selectedItem === 'profit-quality' || selectedItem === 'risk-warning' ||
                   selectedItem === 'growth-efficiency' || selectedItem === 'valuation-value') {

          const indicatorResponse = await getFinancialReportIndicators(scope, actualCompanyId, startReportYear, actualReportTime);

          if (indicatorResponse.code === 1 && indicatorResponse.data) {
            const convertedIndicatorData = convertApiIndicatorDataToComponentFormat(indicatorResponse.data, selectedItem);
            setRealIndicatorData(convertedIndicatorData);
            if (indicatorResponse.data && Array.isArray(indicatorResponse.data)) {
              const periods = indicatorResponse.data.map((item: any) => ({
                label: item.reportTime || '报告期',
                date: String(item.reportYear) || '2024'
              }));
              setApiPeriods(periods);
            }
          } else {
            setError(indicatorResponse.msg || '获取财报指标失败');
          }
        }
      }

      if (selectedItem === 'industry comparison') {
        const industryMetricsData = {
          companyId: actualCompanyId,
          reportYear: currentYear - 1,
          reportTime: '年度报告',
          upload: taskType === 'upload',
          financialReportId: taskType === 'upload' ? financialReportId : undefined
        };

        const actualIndustry = industry || '其他';
        const reportYear = currentYear - 1;
        const reportTimeStr = '年度报告';

        const [currentMetrics, avgMetrics, topMetrics] = await Promise.all([
          getCurrentIndustryMetrics(industryMetricsData),
          getIndustryAvg(actualIndustry, reportYear, reportTimeStr),
          getIndustryTop(actualIndustry, reportYear, reportTimeStr)
        ]);

        setIndustryData({
          current: currentMetrics.data,
          average: avgMetrics.data,
          top: topMetrics.data
        });
      }

    } catch (error) {
      const errorInfo = handleApiError(error);
      setError(errorInfo.message);
    } finally {
      setLoading(false);
    }
  }, [companyId, taskType, selectedItem, industry, reportTime]);

  useEffect(() => {
    fetchFinancialData();
  }, [selectedItem, taskType, fetchFinancialData]);

  const { periods } = generateFinancialData(taskType);

  if (loading) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          <span className="ml-3 text-gray-400">加载财务数据中...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 p-6">
        <div className="text-center py-12">
          <div className="text-red-400 mb-4">加载失败</div>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={fetchFinancialData}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  if (selectedItem === 'industry comparison') {

    const indicatorMap = [
      {
        companyKey: 'grossProfitMargin',
        avgKey: 'avgGrossProfitMargin',
        topKey: 'maxGrossProfitMargin',
        displayName: '毛利率',
        unit: '%',
        formatter: (value: number) => (value * 100).toFixed(2),
        formula: '（营业收入 - 营业成本）÷ 营业收入 ×100%',
        meaning: '产品/服务基础盈利空间，越高说明成本覆盖能力强'
      },
      {
        companyKey: 'netProfitMargin',
        avgKey: 'avgNetProfitMargin',
        topKey: 'maxNetProfitMargin',
        displayName: '净利润率',
        unit: '%',
        formatter: (value: number) => (value * 100).toFixed(2),
        formula: '净利润 ÷ 营业收入 ×100%',
        meaning: '1元营收转化为净利润的比例，综合体现盈利效率'
      },
      {
        companyKey: 'debtToAssetRatio',
        avgKey: 'avgDebtToAssetRatio',
        topKey: 'maxDebtToAssetRatio',
        displayName: '资产负债率',
        unit: '%',
        formatter: (value: number) => (value * 100).toFixed(2),
        formula: '总负债 ÷ 总资产 ×100%',
        meaning: '债务占总资产比例，反映长期债务压力'
      },
      {
        companyKey: 'accountsReceivableTurnover',
        avgKey: 'avgAccountsReceivableTurnover',
        topKey: 'maxAccountsReceivableTurnover',
        displayName: '应收账款周转率',
        unit: '%',
        formatter: (value: number) => value.toFixed(2),
        formula: '营业收入 ÷ 平均应收账款余额',
        meaning: '回款效率：越高说明下游付款快'
      },
      {
        companyKey: 'inventoryTurnover',
        avgKey: 'avgInventoryTurnover',
        topKey: 'maxInventoryTurnover',
        displayName: '存货周转率',
        unit: '%',
        formatter: (value: number) => value.toFixed(2),
        formula: '营业成本 ÷ 平均存货余额',
        meaning: '库存管理效率：越高说明卖得快、不压货'
      },
      {
        companyKey: 'operatingIncomeGrowthRate',
        avgKey: 'avgOperatingIncomeGrowthRate',
        topKey: 'maxOperatingIncomeGrowthRate',
        displayName: '营业收入增长率',
        unit: '%',
        formatter: (value: number) => value.toFixed(2),
        formula: '（本期营业收入 - 上期营业收入）÷ 上期 ×100%',
        meaning: '业务扩张速度，反映市场需求与竞争力'
      },
      {
        companyKey: 'netProfitGrowthRate',
        avgKey: 'avgNetProfitGrowthRate',
        topKey: 'maxNetProfitGrowthRate',
        displayName: '净利润增长率',
        unit: '%',
        formatter: (value: number) => value.toFixed(2),
        formula: '（本期净利润 - 上期净利润）÷ 上期 ×100%',
        meaning: '盈利增长能力，与营收增速匹配更优质'
      },
      {
        companyKey: 'equityMultiplier',
        avgKey: 'avgEquityMultiplier',
        topKey: 'maxEquityMultiplier',
        displayName: '权益乘数',
        unit: '',
        formatter: (value: number) => value.toFixed(2),
        formula: '总资产 ÷ 股东权益',
        meaning: '财务杠杆倍数：1元股东权益撬动多少总资产'
      },
      {
        companyKey: 'netAssetPerShare',
        avgKey: 'avgNetAssetPerShare',
        topKey: 'maxNetAssetPerShare',
        displayName: '每股净资产',
        unit: '元',
        formatter: (value: number) => value.toFixed(2),
        formula: '股东权益总额 ÷ 当期发行在外普通股股数',
        meaning: '每股对应净资产价值，是股价的安全垫'
      },
      {
        companyKey: 'operatingCashFlowPerShare',
        avgKey: 'avgOperatingCashFlowPerShare',
        topKey: 'maxOperatingCashFlowPerShare',
        displayName: '每股经营现金流',
        unit: '元',
        formatter: (value: number) => value.toFixed(2),
        formula: '经营活动现金流量净额 ÷ 当期发行在外普通股股数',
        meaning: '每股对应经营现金流入，反映真金白银的创造能力'
      }
    ];
    const processData = (
        data: Record<string, number> | undefined,
        type: 'company' | 'avg' | 'top'
    ) => {
      if (!data) return {};
      const result: Record<string, string> = {};
      indicatorMap.forEach(indicator => {
        const field = type === 'company'
            ? indicator.companyKey
            : type === 'avg'
                ? indicator.avgKey
                : indicator.topKey;

        const rawValue = data[field] ?? null;
        if (rawValue === null) {
          result[indicator.displayName] = '--';
        } else {
          result[indicator.displayName] = `${indicator.formatter(rawValue)}${indicator.unit}`;
        }
      });
      return result;
    };

    const companyData = processData(industryData?.current as Record<string, number>, 'company');
    const averageData = processData(industryData?.average as Record<string, number>, 'avg');
    const topData = processData(industryData?.top as Record<string, number>, 'top');

    // 过滤掉所有数据都为 0.00 或 -- 的指标
    const filteredIndicators = indicatorMap.filter(indicator => {
      const companyValue = companyData[indicator.displayName];
      const avgValue = averageData[indicator.displayName];
      const topValue = topData[indicator.displayName];

      // 如果所有值都是 0.00 或 --，则过滤掉
      const allZeroOrEmpty = [companyValue, avgValue, topValue].every(value =>
          value === '0.00' || value === '0.00%' || value === '0.00元' || value === '--'
      );

      return !allZeroOrEmpty;
    });

    return (
        <div className="space-y-6">
          {[{ name: '核心指标对比' }].map((section, sectionIndex) => (
              <div key={sectionIndex} className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 overflow-hidden">
                <div className="p-6">
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-bold text-white">行业对比 - {section.name}</h3>
                      <span className="text-gray-400">—</span>
                      <span className="text-orange-400 font-medium">Industry Comparison</span>
                    </div>
                    <p className="text-gray-300 text-sm mb-4">企业自身 vs 行业平均 vs 行业头部（头部为行业内最高水平）</p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                      <tr className="border-b border-orange-500/20">
                        <th className="py-4 px-3 text-orange-400 font-medium">指标名称</th>
                        <th className="py-4 px-3 text-center text-orange-400 font-medium">企业自身</th>
                        <th className="py-4 px-3 text-center text-orange-400 font-medium">行业平均</th>
                        <th className="py-4 px-3 text-center text-orange-400 font-medium">行业头部（最高）</th>
                      </tr>
                      </thead>
                      <tbody>
                      {filteredIndicators.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-gray-400">
                              暂无有效的行业对比数据
                            </td>
                          </tr>
                      ) : (
                          filteredIndicators.map((indicator, index) => (
                              <tr
                                  key={index}
                                  className="border-b border-orange-500/10 hover:bg-orange-800/20 transition-colors"
                              >
                                <td className="py-4 px-3 text-white font-medium">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span>{indicator.displayName}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-3 text-center text-white font-medium">
                                  {companyData[indicator.displayName]}
                                </td>
                                <td className="py-4 px-3 text-center">
                          <span className={
                            companyData[indicator.displayName] !== '--' && averageData[indicator.displayName] !== '--'
                                ? parseFloat(companyData[indicator.displayName]) > parseFloat(averageData[indicator.displayName])
                                    ? 'text-green-400'
                                    : 'text-red-400'
                                : 'text-white'
                          }>
                            {averageData[indicator.displayName]}
                          </span>
                                </td>
                                <td className="py-4 px-3 text-center font-medium text-yellow-400">
                                  {topData[indicator.displayName]}
                                </td>
                              </tr>
                          ))
                      )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
          ))}
        </div>
    );
  }

  if (selectedItem === 'profit-quality' || selectedItem === 'risk-warning' ||
      selectedItem === 'growth-efficiency' || selectedItem === 'valuation-value') {

    const currentData = realIndicatorData as any;

    if (!currentData) {
      return (
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 p-6">
          <div className="text-center text-gray-400">
            <p>暂无数据</p>
          </div>
        </div>
      );
    }

    const displayPeriods = apiPeriods.length > 0 ? apiPeriods.slice(0, 5) : periods;

    const getTrend = (current: string, next: string) => {
      if (current === '--' || next === '--') return 'neutral';
      const curr = parseFloat(current.replace(/[%元次天倍]/g, ''));
      const nxt = parseFloat(next.replace(/[%元次天倍]/g, ''));
      if (curr > nxt) return 'up';  // 当前年比后一年高，显示下降
      if (curr < nxt) return 'down';    // 当前年比后一年低，显示上升
      return 'neutral';
    };

    const handleIndicatorClick = (indicator: { name: string; formula: string; meaning: string }) => {
      setSelectedIndicator(indicator);
    };

    return (
      <>
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 overflow-hidden">
          <div className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-white">{currentData.title}</h3>
                <span className="text-gray-400">—</span>
                <span className="text-orange-400 font-medium">{currentData.subtitle}</span>
              </div>
              <p className="text-gray-300 text-sm mb-4">{currentData.description}</p>
              <div className="text-right">
                <span className="text-yellow-400 text-sm">点击指标名称查看详细公式和含义</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-orange-500/20">
                    <th className="text-left py-4 text-orange-400 font-medium">指标名称</th>
                    {displayPeriods && displayPeriods.map((period, index) => (
                      <th key={index} className="text-center py-4 text-orange-400 font-medium">
                        <div>
                          <div className="text-sm text-gray-400">{period.label}</div>
                          <div className="text-white">{period.date}</div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
{currentData.indicators && currentData.indicators.map((indicator: any, index: number) => (
  <tr key={index} className="border-b border-orange-500/10 hover:bg-orange-800/20 transition-colors">
    <td className="py-4 text-white font-medium">
      <button
        onClick={() => handleIndicatorClick(indicator)}
        className="flex items-center gap-2 cursor-pointer hover:text-orange-400 transition-colors group"
      >
        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
        <span>{indicator.name}</span>
        <Info className="w-4 h-4 text-gray-400 group-hover:text-orange-400 transition-colors" />
      </button>
    </td>
    {indicator.values && indicator.values.slice(0, displayPeriods.length).map((value: string, valueIndex: number) => (
      <td key={valueIndex} className="text-center py-4 text-white">
        <div className="flex items-center justify-center gap-2">
          <span>{value}</span>
          {valueIndex < indicator.values.length - 1 && indicator.values && indicator.values[valueIndex + 1] && (
            <div className="ml-2">
              {getTrend(value, indicator.values[valueIndex + 1]) === 'up' && (
                <TrendingUp className="w-4 h-4 text-green-400" />
              )}
              {getTrend(value, indicator.values[valueIndex + 1]) === 'down' && (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              {getTrend(value, indicator.values[valueIndex + 1]) === 'neutral' && (
                <Minus className="w-4 h-4 text-gray-400" />
              )}
            </div>
          )}
        </div>
      </td>
    ))}
  </tr>
))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {selectedIndicator && (
          <IndicatorCard
            indicator={selectedIndicator}
            onClose={() => setSelectedIndicator(null)}
          />
        )}
      </>
    );
  }

  if (selectedItem === 'balance-sheet' || selectedItem === 'income-statement' || selectedItem === 'cash-flow' || selectedItem === 'financial statements') {
    const currentData = realFinancialData as any;

    if (!currentData) {
      return (
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 p-6">
          <div className="text-center text-gray-400">
            <p>暂无数据</p>
          </div>
        </div>
      );
    }

    const displayPeriods = apiPeriods.length > 0 ? apiPeriods.slice(0, 5) : periods;

    const getTrend = (current: string, previous: string) => {
      if (current === '--' || previous === '--') return 'neutral';
      const curr = parseFloat(current.replace(/[亿元万元]/g, ''));
      const prev = parseFloat(previous.replace(/[亿元万元]/g, ''));
      if (curr > prev) return 'up';
      if (curr < prev) return 'down';
      return 'neutral';
    };

    return (
      <div className="space-y-6">
        {currentData.sections && currentData.sections.map((section: any, sectionIndex: number) => (
          <div key={sectionIndex} className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 overflow-hidden">
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-6 h-6 bg-orange-500/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-orange-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{currentData.title} - {section.name}</h3>
                  <span className="text-gray-400">—</span>
                  <span className="text-orange-400 font-medium">{currentData.subtitle}</span>
                </div>
                {sectionIndex === 0 && (
                  <p className="text-gray-300 text-sm mb-4">{currentData.description}</p>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-orange-500/20">
                      <th className="text-left py-4 text-orange-400 font-medium">项目</th>
                      {displayPeriods && displayPeriods.map((period, index) => (
                        <th key={index} className="text-center py-4 text-orange-500 font-medium">
                          <div>
                            <div className="text-sm text-gray-400">{period.label}</div>
                            <div className="text-white">{period.date}</div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                  {section.items && section.items.map((item: any, index: number) => (
  <tr key={index} className="border-b border-orange-500/10 hover:bg-orange-800/20 transition-colors">
    <td className="py-4 text-white font-medium">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
        <span>{item.name}</span>
      </div>
    </td>
    {item.values && item.values.slice(0, displayPeriods.length).map((value: string, valueIndex: number) => (
      <td key={valueIndex} className="text-center py-4 text-white">
        <div className="flex items-center justify-center gap-2">
          <span>{value}</span>
          {valueIndex < item.values.length - 1 && item.values && item.values[valueIndex + 1] && (
            <div className="ml-2">
              {getTrend(value, item.values[valueIndex + 1]) === 'up' && (
                <TrendingUp className="w-4 h-4 text-green-400" />
              )}
              {getTrend(value, item.values[valueIndex + 1]) === 'down' && (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              {getTrend(value, item.values[valueIndex + 1]) === 'neutral' && (
                <Minus className="w-4 h-4 text-gray-400" />
              )}
            </div>
          )}
        </div>
      </td>
    ))}
  </tr>
))}

                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}

        <CozeChatWidget />
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl border border-orange-500/20 p-6">
      <div className="text-center text-gray-400">
        <p>暂无数据</p>
      </div>
    </div>
  );
}
