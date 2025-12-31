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
public class Company  implements Serializable {
    //公司id
    private Integer id;
    //公司名称
    private String companyName;
    //公司股票编号
    private String stockCode;
    //行业
    private String industry;



}
