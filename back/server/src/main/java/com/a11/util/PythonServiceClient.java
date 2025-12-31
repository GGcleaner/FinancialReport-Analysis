package com.a11.util;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import lombok.extern.slf4j.Slf4j;

import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

/**
 * PDF解析服务客户端工具类
 * 支持使用main.exe进行PDF解析
 */
@Slf4j
public class PythonServiceClient {
    
    private static final String PYTHON_SERVICE_BASE_URL = "http://localhost:8000";
    private static final int CONNECT_TIMEOUT = 30000; // 30秒
    private static final int PROCESS_TIMEOUT = 300; // 5分钟（进程超时时间，秒）
    
    /**
     * 调用PDF解析服务（使用main.exe）
     * @param pdfPath PDF文件路径
     * @param outputTxtPath 输出文件路径（可选）
     * @return 解析结果JSON对象
     */
    public static JSONObject parsePDF(String pdfPath, String outputTxtPath) {
        try {
            String userDir = System.getProperty("user.dir");
            // Linux绝对路径：/home/hcj/Downloads/main.exe
            String mainExePath = "/home/hcj/dist/pdf_parser";
            File mainExeFile = new File(mainExePath);
            
            if (!mainExeFile.exists()) {
                throw new RuntimeException("main.exe文件不存在: " + mainExePath);
            }
            
            log.info("使用main.exe解析PDF，PDF路径: {}", pdfPath);
            
            ProcessBuilder processBuilder = new ProcessBuilder();
            processBuilder.command(mainExePath, pdfPath, outputTxtPath != null ? outputTxtPath : "");
            processBuilder.redirectErrorStream(false);
            
            Process process = processBuilder.start();
            
            StringBuilder output = new StringBuilder();
            StringBuilder errorOutput = new StringBuilder();
            
            Thread outputThread = new Thread(() -> {
                try (BufferedReader reader = new BufferedReader(
                        new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        output.append(line).append("\n");
                    }
                } catch (Exception e) {
                    log.error("读取进程标准输出异常", e);
                }
            });
            
            Thread errorThread = new Thread(() -> {
                try (BufferedReader errorReader = new BufferedReader(
                        new InputStreamReader(process.getErrorStream(), StandardCharsets.UTF_8))) {
                    String errorLine;
                    while ((errorLine = errorReader.readLine()) != null) {
                        errorOutput.append(errorLine).append("\n");
                    }
                } catch (Exception e) {
                    log.error("读取进程错误输出异常", e);
                }
            });
            
            outputThread.start();
            errorThread.start();
            
            boolean finished = process.waitFor(PROCESS_TIMEOUT, TimeUnit.SECONDS);
            if (!finished) {
                process.destroyForcibly();
                outputThread.interrupt();
                errorThread.interrupt();
                throw new RuntimeException("PDF解析超时，超过 " + PROCESS_TIMEOUT + " 秒");
            }
            
            outputThread.join(5000);
            errorThread.join(5000);
            
            int exitCode = process.exitValue();
            String outputStr = output.toString().trim();
            String errorStr = errorOutput.toString().trim();
            
            if (exitCode != 0) {
                log.error("main.exe执行失败，退出码: {}, 错误信息: {}", exitCode, errorStr);
                throw new RuntimeException("PDF解析失败，退出码: " + exitCode + ", 错误: " + errorStr);
            }
            
            if (outputStr.isEmpty()) {
                log.error("main.exe未返回任何输出。错误输出: {}", errorStr);
                throw new RuntimeException("main.exe未返回任何输出");
            }
            
            log.info("main.exe标准输出长度: {} 字符", outputStr.length());
            log.info("main.exe标准输出内容（前500字符）: {}", 
                outputStr.length() > 500 ? outputStr.substring(0, 500) + "..." : outputStr);
            if (!errorStr.isEmpty()) {
                log.warn("main.exe错误输出: {}", errorStr);
            } else {
                log.info("main.exe错误输出为空");
            }
            
            JSONObject result;
            try {
                result = JSON.parseObject(outputStr);
            } catch (Exception e) {
                log.error("解析main.exe输出JSON失败，输出内容: {}", outputStr);
                log.error("错误输出: {}", errorStr);
                throw new RuntimeException("解析main.exe输出失败: " + e.getMessage());
            }
            
            if (result.containsKey("error")) {
                String errorMsg = result.getString("error");
                log.error("main.exe返回错误: {}", errorMsg);
                throw new RuntimeException("PDF解析失败: " + errorMsg);
            }
            
            // 检查关键字段是否存在
            String[] requiredFields = {"text1_json", "text2_json", "text3_json"};
            for (String field : requiredFields) {
                if (!result.containsKey(field)) {
                    log.warn("main.exe输出缺少字段: {}", field);
                } else {
                    String fieldValue = result.getString(field);
                    if (fieldValue == null || fieldValue.isEmpty() || fieldValue.equals("{}")) {
                        log.warn("main.exe输出字段 {} 为空或无效: {}", field, fieldValue);
                    } else {
                        // 检查是否是 {"data": {}} 这种空数据格式
                        try {
                            JSONObject fieldJson = JSON.parseObject(fieldValue);
                            if (fieldJson.containsKey("data")) {
                                Object dataObj = fieldJson.get("data");
                                if (dataObj instanceof JSONObject) {
                                    JSONObject dataJson = (JSONObject) dataObj;
                                    if (dataJson.isEmpty()) {
                                        log.warn("main.exe输出字段 {} 的数据为空对象: {}", field, fieldValue);
                                    } else {
                                        log.info("main.exe输出字段 {} 包含 {} 个数据项", field, dataJson.size());
                                    }
                                }
                            }
                        } catch (Exception e) {
                            log.warn("无法解析字段 {} 的JSON内容: {}", field, e.getMessage());
                        }
                    }
                }
            }
            
            log.info("PDF解析成功，返回字段: {}", result.keySet());
            return result;
            
        } catch (Exception e) {
            log.error("调用PDF解析服务异常", e);
            throw new RuntimeException("调用PDF解析服务失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 调用AI风险分析服务
     * @param balanceSheetData 资产负债表数据
     * @param incomeStatementData 利润表数据
     * @param cashFlowData 现金流量表数据
     * @param companyName 公司名称
     * @param reportYear 报告年份
     * @param reportTime 报告期
     * @return 风险分析结果JSON字符串
     */
    public static String analyzeRisk(JSONObject balanceSheetData, JSONObject incomeStatementData,
                                     JSONObject cashFlowData, String companyName,
                                     Integer reportYear, String reportTime) {
        try {
            String url = PYTHON_SERVICE_BASE_URL + "/analyze-risk";
            URL serviceUrl = new URL(url);
            HttpURLConnection conn = (HttpURLConnection) serviceUrl.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setRequestProperty("Accept", "application/json");
            conn.setDoOutput(true);
            conn.setConnectTimeout(CONNECT_TIMEOUT);
            conn.setReadTimeout(60000);
            
            JSONObject requestBody = new JSONObject();
            requestBody.put("balance_sheet", balanceSheetData);
            requestBody.put("income_statement", incomeStatementData);
            requestBody.put("cash_flow", cashFlowData);
            requestBody.put("company_name", companyName);
            requestBody.put("report_year", reportYear);
            requestBody.put("report_time", reportTime);
            
            String requestJson = requestBody.toJSONString();
            log.info("调用AI风险分析服务，公司: {}", companyName);
            
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = requestJson.getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
            
            int responseCode = conn.getResponseCode();
            if (responseCode == HttpURLConnection.HTTP_OK) {
                try (BufferedReader br = new BufferedReader(
                        new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    StringBuilder response = new StringBuilder();
                    String responseLine;
                    while ((responseLine = br.readLine()) != null) {
                        response.append(responseLine.trim());
                    }
                    
                    JSONObject responseJson = JSON.parseObject(response.toString());
                    if (responseJson.getInteger("code") == 200) {
                        JSONObject data = responseJson.getJSONObject("data");
                        if (data != null) {
                            String riskJson = data.toJSONString();
                            log.info("AI风险分析成功");
                            return riskJson;
                        }
                    } else {
                        log.warn("AI风险分析服务返回错误: {}", responseJson.getString("message"));
                    }
                }
            } else {
                log.error("AI风险分析服务调用失败，HTTP状态码: {}", responseCode);
            }
        } catch (Exception e) {
            log.error("调用AI风险分析服务异常", e);
        }
        return null;
    }
}

