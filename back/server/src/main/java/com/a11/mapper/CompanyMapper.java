package com.a11.mapper;

import com.a11.entity.Company;
import io.swagger.models.auth.In;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CompanyMapper {
    //根据公司id查询公司信息
    @Select("select * from company where id = #{CompanyId}")
    Company selectById(Integer CompanyId);

    List<Company> searchCompany(String companyName, String stockCode);
    // 根据公司名称查询公司信息
    @Select("select * from company where company_name = #{companyName}")
    Company existsByName(String companyName);
    // 根据股票代码查询公司信息
    @Select("select * from company where stock_code = #{stockCode}")
    Company existsByStockCode(String stockCode);
    // 根据行业查询公司ID列表
    @Select("select id from company where industry = #{industry}")
    List<Integer> selectByIndustry(String industry);
    @Insert("insert into company (company_name, stock_code, industry) values (#{companyName}, #{stockCode}, #{industry})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
    void insert(Company company);
    //

}
