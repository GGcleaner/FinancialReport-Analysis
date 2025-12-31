package com.a11.constant;

/**
 * 信息提示常量类
 */
public class MessageConstant {

    public static final String PASSWORD_ERROR = "密码错误";
    public static final String ACCOUNT_NOT_FOUND = "账号不存在";

    public static final Integer MAX_ANALYSIS_TASKS = 10; // 每个用户最多创建的分析任务数
    public static final String ALREADY_EXISTS = "已存在";
    public static final String UNKNOWN_ERROR = "未知错误";
    public static final Integer COLLECTING = 1;//表示当前状态为采集数据中
    public static final Integer COLLECTING_SUCCESS = 2;//表示当前状态为采集数据完成，正在计算数据
    public static final Integer CALCULATE_SUCCESS = 3;//表示计算数据完成
    public static final Integer ANALYSIS_FAIL = 0;//表示当前状态为分析数据失败
}
