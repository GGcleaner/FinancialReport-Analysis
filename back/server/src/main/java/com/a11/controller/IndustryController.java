package com.a11.controller;

import com.a11.dto.IndustryDTO;
import com.a11.result.Result;
import com.a11.service.IndustryService;
import com.a11.vo.IndustryAvgVO;
import com.a11.vo.IndustryMaxVO;
import com.a11.vo.IndustryVO;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;

@RestController
@RequestMapping("/industry")
@Slf4j
@Api(tags="行业指标相关接口")
public class IndustryController {
    @Resource
    private IndustryService industryService;
    @ApiOperation(value = "获取行业指标最高")
    @PostMapping("/getIndustryTop")
    public Result<IndustryMaxVO> getIndustryTop(@RequestParam String industry,
                                                @RequestParam Integer reportYear,
                                                @RequestParam String reportTime) {
        log.info("获取行业最高，行业：{},汇报期:{},汇报年份:{}", industry,reportTime,reportYear);
        // 这里可以调用服务层方法来获取任务数量
        IndustryMaxVO industryMaxVo = industryService.getIndustryTop(industry,reportYear,reportTime);
        return Result.success(industryMaxVo);
    }
    @ApiOperation(value="获取行业指标平均")
    @PostMapping("getIndustryAvg")
    public Result<IndustryAvgVO> getIndustryAvg(@RequestParam String industry,
                                                @RequestParam Integer reportYear,
                                                @RequestParam String reportTime) {
        log.info("获取行业平均，行业：{},汇报期:{},汇报年份:{}", industry,reportTime,reportYear);
        // 这里可以调用服务层方法来获取任务数量
        IndustryAvgVO industryAvgVo = industryService.getIndustryAvg(industry,reportYear,reportTime);
        return Result.success(industryAvgVo);
    }
    @ApiOperation(value="查询当前公司财报行业指标")
    @PostMapping("getCurrentIndustryMetrics1")
    public Result<IndustryVO> getCurrentIndustryMetrics(@RequestBody IndustryDTO industryDTO) {
        log.info("查询当前行业指标:{}", industryDTO);
        // 这里可以调用服务层方法来获取任务数量
        IndustryVO industryVo = industryService.getCurrentIndustryMetrics(industryDTO);
        return Result.success(industryVo);
    }
}
