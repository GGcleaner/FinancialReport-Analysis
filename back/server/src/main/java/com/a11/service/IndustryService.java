package com.a11.service;

import com.a11.dto.IndustryDTO;
import com.a11.vo.IndustryAvgVO;
import com.a11.vo.IndustryMaxVO;
import com.a11.vo.IndustryVO;

public interface IndustryService {

    IndustryMaxVO getIndustryTop(String industry, Integer reportYear, String reportTime);

    IndustryAvgVO getIndustryAvg(String industry, Integer reportYear, String reportTime);

    IndustryVO getCurrentIndustryMetrics(IndustryDTO industryDTO);
}
