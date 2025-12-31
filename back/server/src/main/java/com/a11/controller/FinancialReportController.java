package com.a11.controller;

import com.a11.result.Result;

import com.a11.service.FinancialReportService;
import com.a11.vo.FinancialIndicatorsVO;
import com.a11.vo.FinancialReportVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.List;

@RestController
@RequestMapping("/financial-report")
@Slf4j
@Api(tags = "财务报表相关接口")
public class FinancialReportController {
    @Resource
    private FinancialReportService financialReportService;

    /**
     * 查询财报数据
     *
     * @param CompanyId 公司ID
     * @param ReportTime 报告期
     * @param scope 查询范围
     * @return 财报数据列表
     */
    @ApiOperation(value = "查询财报数据-搜索公司")
    @PostMapping("/getFinancialReportData")
    public Result<List<FinancialReportVO>> getFinancialReportData(@RequestParam("scope") Integer scope, @RequestParam("ReportTime") Integer ReportTime, @RequestParam("CompanyId") Integer CompanyId) {
        log.info("查询财报数据");
        List<FinancialReportVO> financialReportData = financialReportService.getFinancialReportData(scope, ReportTime, CompanyId);
        if (financialReportData == null || financialReportData.isEmpty()) {
            return Result.error("没有查询到财报数据");
        }
        return Result.success(financialReportData);
    }
    /**
     * 查询财报指标
     * @param scope 查询范围
     * @param CompanyId 公司ID
     * @return 财报数据列表
     */
    @ApiOperation(value = "查询财报指标-搜索公司")
    @PostMapping("/getFinancialReportIndicators")
    public Result<List<FinancialIndicatorsVO>> getFinancialReportIndicators(@RequestParam("scope") Integer scope, @RequestParam("reportTime")Integer reportTime,@RequestParam("CompanyId") Integer CompanyId) {
        log.info("查询财报指标");
        List<FinancialIndicatorsVO> financialReportIndicators = financialReportService.getFinancialReportIndicators(scope,reportTime,CompanyId);
        if (financialReportIndicators == null || financialReportIndicators.isEmpty()) {
            return Result.error("没有查询到财报指标");
        }
        return Result.success(financialReportIndicators);
    }
    /**
     * 查询上传的财报数据
     *
     * @param financialReportId 财报ID
     * @return 财报数据列表
     */
    @ApiOperation(value = "查询上传的财报数据")
    @GetMapping("/uploadFinancialReports/{financialReportId}/data")
    public Result<FinancialReportVO> getReportData(@PathVariable Integer financialReportId) {
        log.info("查询上传的财报数据: {}", financialReportId);
        if (financialReportId == null || financialReportId <= 0) {
            return Result.error("无效的财报ID");
        }
        FinancialReportVO financialReportData = financialReportService.getUploadData(financialReportId);
        if (financialReportData == null) {
            return Result.error("没有查询到财报数据");
            // 或者抛出 NotFoundException，让全局异常处理器转成 404
        }
        return Result.success(financialReportData);
    }
    @ApiOperation(value = "查询上传的财报指标")
    @GetMapping("/uploadFinancialReports/{financialReportId}/indicators")
    public Result<FinancialIndicatorsVO> getReportIndicators(@PathVariable Integer financialReportId) {
        log.info("查询上传的财报指标: {}", financialReportId);
        if (financialReportId == null || financialReportId <= 0) {
            return Result.error("无效的财报ID");
        }
        FinancialIndicatorsVO indicators = financialReportService.getUploadIndicators(financialReportId);
        if (indicators == null) {
            return Result.error("没有查询到财报指标");
        }
        return Result.success(indicators);
    }
}
