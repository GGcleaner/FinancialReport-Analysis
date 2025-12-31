package com.a11.controller;

import com.a11.dto.FinancialAnalysisDTO;
import com.a11.dto.FinancialAnalysisDTO2;
import com.a11.entity.Company;
import com.a11.result.Result;
import com.a11.service.FinancialAnalysisService;
import com.a11.vo.FinancialAnalysisVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.io.IOException;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/financial-analysis")
@Slf4j
@Api(tags = "财务分析任务相关接口")
public class FinancialAnalysisController {
    @Resource
    private FinancialAnalysisService financialAnalysisService;
    @ApiOperation(value = "统计财报分析任务数量")
    @PostMapping("/count")
    public Result countFinancialAnalysisTasks() {
        log.info("统计财报分析任务数量");
        int taskCount = financialAnalysisService.countFinancialAnalysisTasks();
        return Result.success(taskCount);
    }
    @ApiOperation(value = "搜索公司详情")
    @PostMapping("/search")
    public Result<List<Company>> searchAndCreateFinancialAnalysisTasks(@RequestParam("query") String query) {
        log.info("搜索公司详情，用户输入：{}", query);
        String companyName = null;
        String stockCode = null;
        if (query.matches("\\d+")) { // 如果输入是纯数字，假设为股票编号
            stockCode = query;
        } else { // 否则假设为公司名称
            companyName = query;
        }
        return Result.success(financialAnalysisService.searchCompany(companyName, stockCode));
    }
    @ApiOperation(value = "获取财报分析任务列表")
    @PostMapping("/list")
    public Result<List<FinancialAnalysisVO>> listFinancialAnalysisTasks(@RequestParam("userId") Integer userId) {
        log.info("获取财报分析任务列表");
        List<FinancialAnalysisVO> tasks = financialAnalysisService.listsByUserId(userId);
        if (tasks == null) {
            tasks = Collections.emptyList();
        }
        return Result.success(tasks);
    }
    /*@ApiOperation(value = "上传并创建财报分析任务")
    @PostMapping("/createWithUpload")
    public Result<String> createWithUpload(@RequestBody FinancialAnalysisDTO dto) throws IOException, InterruptedException {
        log.info("上传财报文件并创建财报分析任务");
        financialAnalysisService.createFinancialAnalysisTasks(dto);
        return Result.success("财报分析任务创建成功");
    }*/
    @ApiOperation(value = "上传并创建财报分析任务")
    @PostMapping(value = "/createWithUpload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Result<FinancialAnalysisVO> createWithUpload(@ModelAttribute FinancialAnalysisDTO dto) {
        log.info("========== 收到上传财报文件请求 ==========");
        log.info("公司名称: {}", dto.getCompanyName());
        log.info("分析名称: {}", dto.getAnalysisName());
        log.info("PDF文件: {}", dto.getPdfFile() != null ? dto.getPdfFile().getOriginalFilename() : "null");
        log.info("用户ID: {}", dto.getUserId());
        try {
            if (dto.getPdfFile() == null || dto.getPdfFile().isEmpty()) {
                log.warn("PDF文件为空");
                return Result.error("请选择要上传的PDF文件");
            }
            if (dto.getCompanyName() == null || dto.getCompanyName().trim().isEmpty()) {
                log.warn("公司名称为空");
                return Result.error("公司名称不能为空");
            }
            if (dto.getAnalysisName() == null || dto.getAnalysisName().trim().isEmpty()) {
                log.warn("分析名称为空");
                return Result.error("分析任务名称不能为空");
            }
            
            log.info("开始调用 financialAnalysisService.createFinancialAnalysisTasks");
            FinancialAnalysisVO result = financialAnalysisService.createFinancialAnalysisTasks(dto);
            log.info("createFinancialAnalysisTasks 调用完成，返回结果ID: {}", result != null ? result.getId() : "null");
            return Result.success(result);
        } catch (RuntimeException e) {
            log.error("创建财报分析任务失败 (RuntimeException)", e);
            log.error("异常消息: {}", e.getMessage());
            return Result.error(e.getMessage());
        } catch (Exception e) {
            log.error("创建财报分析任务异常 (Exception)", e);
            log.error("异常类型: {}, 异常消息: {}", e.getClass().getName(), e.getMessage());
            return Result.error("创建财报分析任务失败: " + e.getMessage());
        }
    }

    @ApiOperation(value = "搜索之后创建财报分析任务")
    @PostMapping("/create")
    public Result create(@RequestBody FinancialAnalysisDTO2 dto) {
        log.info("创建财报分析任务");
        return financialAnalysisService.create(dto);
    }
    @ApiOperation(value = "删除财报分析任务")
    @DeleteMapping("/delete/{id}")
    public Result deleteFinancialAnalysisTask(@PathVariable("id") Integer financial_analysis_id) {
        log.info("删除财报分析任务，任务ID：{}", financial_analysis_id);
        return financialAnalysisService.delete(financial_analysis_id);
    }

    @ApiOperation(value = "获取财报分析任务详情")
    @GetMapping("/detail/{id}")
    public Result<FinancialAnalysisVO> getFinancialAnalysisTaskDetail(@PathVariable("id") Integer financial_analysis_id) {
        log.info("获取财报分析任务详情，任务ID：{}", financial_analysis_id);
        FinancialAnalysisVO task = financialAnalysisService.getFinancialAnalysisTaskDetail(financial_analysis_id);
        if (task == null) {
            return Result.error("任务不存在");
        }
        return Result.success(task);
    }
}
