package com.a11.service.serviceimpl;

import com.a11.dto.FinancialAnalysisDTO;
import com.a11.dto.FinancialAnalysisDTO2;
import com.a11.entity.Company;
import com.a11.entity.FinancialAnalysis;
import com.a11.entity.FinancialReport;
import com.a11.mapper.CompanyMapper;
import com.a11.mapper.FinancialAnalysisTasksMapper;
import com.a11.mapper.FinancialReportMapper;
import com.a11.mapper.UserMapper;
import com.a11.result.Result;
import com.a11.service.FinancialAnalysisService;
import com.a11.vo.FinancialAnalysisVO;
import com.alibaba.fastjson2.JSONObject;
import com.alibaba.fastjson2.JSON;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.Resource;
import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import com.a11.constant.MessageConstant;
import com.a11.util.PythonServiceClient;

import static com.a11.constant.MessageConstant.*;

@Service
@Slf4j
public class FinancialAnalysisServiceImpl implements FinancialAnalysisService {

    @Resource
    private FinancialAnalysisTasksMapper financialAnalysisTasksMapper;
    @Resource
    private CompanyMapper companyMapper;
    @Resource FinancialReportMapper financialReportMapper;
    @Resource
    private UserMapper userMapper;

    /**
     * 生成唯一的股票代码，确保不超过数据库字段长度限制（20个字符）
     * 格式：UPL_时间戳后8位_哈希值后4位
     * 示例：UPL_45678901_A1B2（总长度17字符）
     */
    private String generateUniqueStockCode(String companyName) {
        // 获取时间戳后8位
        String timestamp = String.valueOf(System.currentTimeMillis());
        String timestampSuffix = timestamp.length() > 8 ? timestamp.substring(timestamp.length() - 8) : timestamp;

        // 获取公司名称哈希值的后4位（取绝对值，转为16进制）
        int hashCode = Math.abs(companyName.hashCode());
        String hashSuffix = String.format("%04X", hashCode % 0xFFFF); // 取后4位16进制

        // 组合：UPL_(8位时间戳)_(4位哈希) = 3 + 1 + 8 + 1 + 4 = 17字符，符合20字符限制
        String stockCode = "UPL_" + timestampSuffix + "_" + hashSuffix;

        // 确保不超过20个字符（虽然理论上不会超过，但作为安全措施）
        if (stockCode.length() > 20) {
            stockCode = stockCode.substring(0, 20);
        }

        return stockCode;
    }

    //计算财报分析数量
    public int countFinancialAnalysisTasks() {
        // 这里可以添加实际的业务逻辑
        return financialAnalysisTasksMapper.countFinancialAnalysisTasks();
    }

    @Override
    public List<FinancialAnalysisVO> listsByUserId(Integer userId) {
        List<FinancialAnalysis> analysisList = financialAnalysisTasksMapper.listsByUserId(userId);
        List<FinancialAnalysisVO> analysisVoList = new ArrayList<>();
        for (FinancialAnalysis vo : analysisList) {
            Integer companyId = vo.getCompanyId();
            FinancialAnalysisVO analysisVo = new FinancialAnalysisVO();
            BeanUtils.copyProperties(vo, analysisVo);
            if (companyId != null) {
                Company company = companyMapper.selectById(companyId);
                if (company != null) {
                    analysisVo.setCompanyName(company.getCompanyName());
                    analysisVo.setCompanyId(companyId);
                    analysisVo.setIndustry(company.getIndustry());
                }
            }
            analysisVoList.add(analysisVo);
        }
        return analysisVoList;
    }

    @Override
    public List<Company> searchCompany(String companyName, String stockCode) {
        List<Company> companies = companyMapper.searchCompany(companyName, stockCode);
        if (companies == null || companies.isEmpty()) {
            return new ArrayList<>();
        }
        return companies;
    }
    /*  用户上传财报文件并创建财报分析任务
        1.首先用户会选择公司名称、股票代码，填写分析任务名称、财报报告期、年份、行业
        2.创建一个财报对象，用来接收对应数据
        2.上传对应的PDF文件
        3.
    * */
    @Override
    public FinancialAnalysisVO createFinancialAnalysisTasks(FinancialAnalysisDTO dto) throws IOException, InterruptedException {
        String companyName = dto.getCompanyName();
        Integer companyId = null;
        //先根据用户输入的公司名称查询公司是否存在
        //如果不存在则创建一个公司数据存放进公司表
        Company company = companyMapper.existsByName(companyName);
        if (company == null) {
            // 如果不存在，先创建公司
            company = new Company();
            company.setCompanyName(companyName);
            String stockCode = dto.getStockCode();

            // 如果股票代码不为空且不是N/A/UPLOAD，检查是否已存在
            if (stockCode != null && !stockCode.trim().isEmpty() && !"N/A".equals(stockCode) && !"UPLOAD".equals(stockCode)) {
                Company existingCompany = companyMapper.existsByStockCode(stockCode);
                if (existingCompany != null) {
                    // 如果股票代码已存在，检查公司名称是否匹配
                    if (companyName.equals(existingCompany.getCompanyName())) {
                        // 公司名称匹配，使用现有公司
                        company = existingCompany;
                        log.info("股票代码已存在且公司名称匹配，使用现有公司: {}", company.getId());
                    } else {
                        // 公司名称不匹配，生成唯一代码避免冲突
                        log.warn("股票代码 {} 已被公司 {} 使用，为新公司 {} 生成唯一代码",
                                stockCode, existingCompany.getCompanyName(), companyName);
                        stockCode = generateUniqueStockCode(companyName);
                    }
                }
            } else {
                // 如果股票代码为空或为N/A/UPLOAD，生成唯一代码避免数据库唯一约束冲突
                stockCode = generateUniqueStockCode(companyName);
            }

            // 如果company还没有ID（说明是新创建的公司），设置股票代码并插入
            if (company.getId() == null) {
                company.setStockCode(stockCode);
            company.setIndustry(dto.getIndustry());
            companyMapper.insert(company);
                log.info("创建新公司: {}, 股票代码: {}", companyName, stockCode);
            }
        }
        //，获取公司id
        companyId = company.getId();
        log.info("公司id:{}",companyId);
        // 2. 初始化财报对象和财报分析任务对象（先设置为“解析中”）
        FinancialReport financialReport = new FinancialReport();
        FinancialAnalysis financialAnalysis = new FinancialAnalysis();
        financialReport.setCompanyId(companyId);
        financialReport.setReportYear(dto.getReportYear());
        financialReport.setReportTime(dto.getReportTime());
        log.info("财报对象:{}",financialReport);
        financialReportMapper.insert(financialReport);

        financialAnalysis.setFinancialReportId(financialReport.getId());
        log.info("财报id:{}",financialReport.getId());
        financialAnalysis.setUserId(dto.getUserId());
        financialAnalysis.setCompanyId(companyId);
        financialAnalysis.setAnalysisName(dto.getAnalysisName());
        financialAnalysis.setCreateTime(LocalDateTime.now());
        financialAnalysis.setStatus(COLLECTING); // 0：解析中
        financialAnalysis.setFinancialReportId(financialReport.getId());
        log.info("财报分析对象:{}",financialAnalysis);
        financialAnalysisTasksMapper.insert(financialAnalysis);
        log.info("财报分析任务插入成功");

        String pdfFileName = dto.getPdfFile().getOriginalFilename();
        if (pdfFileName == null || pdfFileName.isEmpty()) {
            throw new RuntimeException("文件名不能为空");
        }

        String userDir = System.getProperty("user.dir");
        String resourcePath = userDir + File.separator + "back" + File.separator + "work";
        File workDir = new File(resourcePath);
        if (!workDir.exists()) {
            workDir.mkdirs();
            log.info("创建工作目录: {}", resourcePath);
        }

        String safeFileName = pdfFileName.replaceAll("[^a-zA-Z0-9._-]", "_");
        File targetFile = new File(workDir, safeFileName);

        try {
            dto.getPdfFile().transferTo(targetFile);
            log.info("PDF文件保存成功: {}", targetFile.getAbsolutePath());
        } catch (IOException e) {
            log.error("保存PDF文件失败", e);
            throw new RuntimeException("保存PDF文件失败: " + e.getMessage());
        }

        String savedPdfPath = targetFile.getAbsolutePath();
        String txtFileName = safeFileName.substring(0, safeFileName.lastIndexOf(".")) + ".txt";
        String txtFilePath = workDir.getAbsolutePath() + File.separator + txtFileName;

        financialAnalysis.setStatus(2);
        financialAnalysisTasksMapper.updateById(financialAnalysis);

        log.info("开始使用main.exe解析PDF: {}", savedPdfPath);
        log.info("输出文件路径: {}", txtFilePath);

        try {
            // 使用main.exe进行PDF解析
            log.info("准备调用PythonServiceClient.parsePDF");
            JSONObject jsonObject = PythonServiceClient.parsePDF(savedPdfPath, txtFilePath);
            log.info("PythonServiceClient.parsePDF调用完成，返回结果: {}", jsonObject != null ? "非空" : "空");

            log.info("main.exe解析返回的JSON字段: {}", jsonObject.keySet());

            // 验证PDF解析结果的完整性
            String text1Json = jsonObject.getString("text1_json");
            String text2Json = jsonObject.getString("text2_json");
            String text3Json = jsonObject.getString("text3_json");
            String growJson = jsonObject.getString("grow_json");
            String profJson = jsonObject.getString("prof_json");
            String riskJson = jsonObject.getString("risk_json");
            String valueJson = jsonObject.getString("value_json");

            // 检查是否为空JSON对象
            boolean hasEmptyData = false;
            if (text1Json != null && (text1Json.isEmpty() || text1Json.equals("{}") || text1Json.equals("{\"data\": {}}"))) {
                log.warn("资产负债表数据为空: {}", text1Json);
                hasEmptyData = true;
            }
            if (text2Json != null && (text2Json.isEmpty() || text2Json.equals("{}") || text2Json.equals("{\"data\": {}}"))) {
                log.warn("利润表数据为空: {}", text2Json);
                hasEmptyData = true;
            }
            if (text3Json != null && (text3Json.equals("{}") || text3Json.equals("{\"data\": {}}"))) {
                log.warn("现金流量表数据为空: {}", text3Json);
                hasEmptyData = true;
            }

            if (hasEmptyData) {
                log.error("PDF解析结果包含空数据，可能解析失败。请检查main.exe是否正常工作，或PDF文件格式是否正确");
            }

            // 保存所有解析结果到数据库（即使为空也保存，以便后续排查问题）
            financialReport.setBalanceSheet(text1Json);
            financialReport.setIncomeStatement(text2Json);
            financialReport.setCashFlow(text3Json);
            financialReport.setGrowthEfficiency(growJson);
            financialReport.setProfitability(profJson);
            financialReport.setRiskWarning(riskJson);
            financialReport.setValuation(valueJson);
            financialReportMapper.updateById(financialReport);

            if (hasEmptyData) {
                log.warn("PDF解析完成，但部分数据为空，已保存到数据库。建议检查main.exe输出或重新解析PDF");
            } else {
                log.info("PDF解析完成，所有数据已保存到数据库");
            }

            // 确保数据已持久化后再更新状态
            financialAnalysis.setStatus(COLLECTING_SUCCESS);
            financialAnalysisTasksMapper.updateById(financialAnalysis);
            log.info("状态更新为：采集数据完成，准备开始异步AI分析");

            FinancialAnalysisVO vo = new FinancialAnalysisVO();
            BeanUtils.copyProperties(financialAnalysis, vo);
            vo.setCompanyName(companyName);

            financialAnalysis.setStatus(CALCULATE_SUCCESS);
            financialAnalysis.setEndTime(LocalDateTime.now());
            financialAnalysisTasksMapper.updateById(financialAnalysis);
            log.info("分析完成，状态更新为：计算数据完成");

            return vo;
        } catch (Exception e) {
            log.error("PDF解析失败", e);
            log.error("异常类型: {}, 异常消息: {}", e.getClass().getName(), e.getMessage());
            if (e.getCause() != null) {
                log.error("异常原因: {}", e.getCause().getMessage());
            }
            StackTraceElement[] stackTrace = e.getStackTrace();
            if (stackTrace.length > 0) {
                log.error("异常堆栈第一行: {}:{}", stackTrace[0].getClassName(), stackTrace[0].getLineNumber());
            }
            financialAnalysis.setStatus(MessageConstant.ANALYSIS_FAIL);
            financialAnalysis.setEndTime(LocalDateTime.now());
            financialAnalysisTasksMapper.updateById(financialAnalysis);
            throw new RuntimeException("PDF解析失败: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public Result create(FinancialAnalysisDTO2 dto) {
        if (dto == null || dto.getUserId() == null || dto.getCompanyId() == null) {
            return Result.error("参数不能为空");
        }
        Integer userId = dto.getUserId();
        Integer companyId = dto.getCompanyId();

        // 1. 检查用户任务数量是否超限
        int taskCount = financialAnalysisTasksMapper.countByUserId(userId);
        if (taskCount >= MAX_ANALYSIS_TASKS) {
            return Result.error("用户已达到最大财报分析任务数量(" + MAX_ANALYSIS_TASKS + ")");
        }

        try {
            // 2. 创建新任务
            FinancialAnalysis financialAnalysis = new FinancialAnalysis();
            financialAnalysis.setUserId(userId);
            financialAnalysis.setCompanyId(companyId);
            financialAnalysis.setAnalysisName(dto.getAnalysisName());
            financialAnalysis.setCreateTime(dto.getCreateTime());
            financialAnalysis.setStatus(COLLECTING_SUCCESS); // 先设置为数据采集完成
            financialAnalysisTasksMapper.insert(financialAnalysis);
            userMapper.incrementAnalysisCount(userId); // 更新用户的任务数量

            log.info("搜索任务创建成功，任务ID: {}, 公司ID: {}", financialAnalysis.getId(), companyId);
            financialAnalysis.setStatus(CALCULATE_SUCCESS);
            financialAnalysis.setEndTime(LocalDateTime.now());
            financialAnalysisTasksMapper.updateById(financialAnalysis);
            // 3. 获取公司信息
            Company company = companyMapper.selectById(companyId);
            String companyName = company != null ? company.getCompanyName() : dto.getCompanyName();

            // 4. 查询最新的财务数据并异步进行AI风险分析
            final Integer finalTaskId = financialAnalysis.getId();
            final Integer finalCompanyId = companyId;
            final String finalCompanyName = companyName != null ? companyName : "未知公司";

            CompletableFuture.runAsync(() -> {
                FinancialAnalysis taskAnalysis = null;
                try {
                    log.info("开始为搜索任务进行AI风险分析，任务ID: {}, 公司ID: {}", finalTaskId, finalCompanyId);

                    // 重新获取任务对象
                    taskAnalysis = financialAnalysisTasksMapper.selectById(finalTaskId);
                    if (taskAnalysis == null) {
                        log.error("无法找到任务，任务ID: {}", finalTaskId);
                        return;
                    }


                    // 查询最新的财务数据（尝试最近5年的年度报告）
                    FinancialReport latestReport = null;
                    int currentYear = java.time.Year.now().getValue();
                    String[] reportTimes = {"年度报告", "三季度", "半年度", "一季度"};

                    for (int yearOffset = 0; yearOffset < 5; yearOffset++) {
                        int year = currentYear - yearOffset;
                        for (String reportTime : reportTimes) {
                            latestReport = financialReportMapper.getFinancialReportByCompanyId(year, reportTime, finalCompanyId);
                            if (latestReport != null) {
                                log.info("找到财务数据: 年份={}, 报告期={}", year, reportTime);
                                break;
                            }
                        }
                        if (latestReport != null) {
                            break;
                        }
                    }

                    if (latestReport == null) {
                        log.warn("未找到公司ID {} 的财务数据，跳过AI风险分析", finalCompanyId);
                        taskAnalysis.setStatus(CALCULATE_SUCCESS);
                        taskAnalysis.setEndTime(LocalDateTime.now());
                        financialAnalysisTasksMapper.updateById(taskAnalysis);
                        return;
                    }

                    String balanceSheetStr = latestReport.getBalanceSheet();
                    String incomeStatementStr = latestReport.getIncomeStatement();
                    String cashFlowStr = latestReport.getCashFlow();

                    // 验证数据完整性
                    if (balanceSheetStr == null || balanceSheetStr.isEmpty() ||
                        incomeStatementStr == null || incomeStatementStr.isEmpty() ||
                        cashFlowStr == null || cashFlowStr.isEmpty()) {
                        log.warn("财务数据不完整，跳过AI风险分析。balanceSheet: {}, incomeStatement: {}, cashFlow: {}",
                                balanceSheetStr != null && !balanceSheetStr.isEmpty(),
                                incomeStatementStr != null && !incomeStatementStr.isEmpty(),
                                cashFlowStr != null && !cashFlowStr.isEmpty());
                        taskAnalysis.setStatus(CALCULATE_SUCCESS);
                        taskAnalysis.setEndTime(LocalDateTime.now());
                        financialAnalysisTasksMapper.updateById(taskAnalysis);
                        return;
                    }

                    JSONObject balanceSheetJson = JSON.parseObject(balanceSheetStr);
                    JSONObject incomeStatementJson = JSON.parseObject(incomeStatementStr);
                    JSONObject cashFlowJson = JSON.parseObject(cashFlowStr);

                    JSONObject balanceSheetData = balanceSheetJson.getJSONObject("data");
                    JSONObject incomeStatementData = incomeStatementJson.getJSONObject("data");
                    JSONObject cashFlowData = cashFlowJson.getJSONObject("data");

                    // 再次验证数据对象
                    if (balanceSheetData == null || incomeStatementData == null || cashFlowData == null) {
                        log.warn("财务数据对象为空，跳过AI风险分析");
                        taskAnalysis.setStatus(CALCULATE_SUCCESS);
                        taskAnalysis.setEndTime(LocalDateTime.now());
                        financialAnalysisTasksMapper.updateById(taskAnalysis);
                        return;
                    }

                    // 验证数据不为空
                    if (balanceSheetData.isEmpty() && incomeStatementData.isEmpty() && cashFlowData.isEmpty()) {
                        log.warn("财务数据全部为空，跳过AI风险分析");
                        taskAnalysis.setStatus(CALCULATE_SUCCESS);
                        taskAnalysis.setEndTime(LocalDateTime.now());
                        financialAnalysisTasksMapper.updateById(taskAnalysis);
                        return;
                    }

                    log.info("财务数据验证通过，开始调用AI服务进行风险分析...");
                    String aiRiskJson = PythonServiceClient.analyzeRisk(
                        balanceSheetData,
                        incomeStatementData,
                        cashFlowData,
                        finalCompanyName,
                        latestReport.getReportYear(),
                        latestReport.getReportTime()
                    );

                    if (aiRiskJson != null && !aiRiskJson.isEmpty()) {
                        latestReport.setRiskWarning(aiRiskJson);
                        financialReportMapper.updateById(latestReport);
                        log.info("AI风险预警数据生成成功并已保存");
                    } else {
                        log.warn("AI风险预警数据生成失败");
                    }

                    taskAnalysis.setStatus(CALCULATE_SUCCESS);
                    taskAnalysis.setEndTime(LocalDateTime.now());
                    financialAnalysisTasksMapper.updateById(taskAnalysis);
                    log.info("搜索任务AI分析完成，状态更新为：计算数据完成");
                } catch (Exception e) {
                    log.error("搜索任务异步AI分析失败", e);
                    // 即使AI分析失败，也更新状态为完成
                    if (taskAnalysis != null) {
                        taskAnalysis.setStatus(CALCULATE_SUCCESS);
                        taskAnalysis.setEndTime(LocalDateTime.now());
                        financialAnalysisTasksMapper.updateById(taskAnalysis);
                    }
                }
            });

            return Result.success("财报分析任务创建成功");
        } catch (DataAccessException dae) {
            // 数据库异常
            return Result.error("数据库操作失败：" + dae.getMessage());
        } catch (Exception e) {
            // 兜底异常
            return Result.error("创建财报分析任务失败：" + e.getMessage());
        }
    }


    @Override
    @Transactional
    public Result delete(Integer financialAnalysisId) {
        if (financialAnalysisId == null) {
            throw new IllegalArgumentException("财报分析任务ID不能为空");
        }
        try {
            //2.判断该财报分析任务是否存在对应的用户自己上传的财报数据
            //2.1.如果有删除财报分析任务对应的财报数据
            Integer financialReportId = financialAnalysisTasksMapper.getFinancialReportIdByAnalysisId(financialAnalysisId);
            if(financialReportId!=null){
                financialReportMapper.deleteById(financialReportId);
            }
            //3.删除财报分析任务
            financialAnalysisTasksMapper.deleteById(financialAnalysisId);
            return Result.success("财报分析任务删除成功");
        } catch (Exception e) {
            return Result.error("财报分析任务删除失败：" + e.getMessage());
        }

    }

    @Override
    public FinancialAnalysisVO getFinancialAnalysisTaskDetail(Integer financialAnalysisId) {
        if (financialAnalysisId == null) {
            return null;
        }
        FinancialAnalysis financialAnalysis = financialAnalysisTasksMapper.selectById(financialAnalysisId);
        if (financialAnalysis == null) {
            return null;
        }

        FinancialAnalysisVO analysisVo = new FinancialAnalysisVO();
        BeanUtils.copyProperties(financialAnalysis, analysisVo);

        if (financialAnalysis.getCompanyId() != null) {
            String companyName = companyMapper.selectById(financialAnalysis.getCompanyId()).getCompanyName();
            analysisVo.setCompanyName(companyName);
        }

        return analysisVo;
    }
}
