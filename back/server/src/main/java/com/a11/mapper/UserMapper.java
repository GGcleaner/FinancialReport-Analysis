package com.a11.mapper;

import com.a11.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface UserMapper  {
    /**
     * 根据用户名查询用户
     * @param username
     * @return
     */
    @Select("select * from user where username = #{username}")
    User getByUsername(String username);
    @Update("update user set count = count + 1 where id = #{userId}")
    void incrementAnalysisCount(Integer userId);
}
