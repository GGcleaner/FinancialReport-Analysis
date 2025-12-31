package com.a11.utils;
import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class JsonUtils {

    /**
     * 安全解析 JSON，避免 null/非法字符串导致异常
     */
    public static JSONObject parseJson(String jsonStr) {
        if (jsonStr == null || jsonStr.isEmpty()) {
            return new JSONObject();
        }
        try {
            return JSON.parseObject(jsonStr);
        } catch (Exception e) {
            log.warn("JSON 解析失败: {}", jsonStr, e);
            return new JSONObject();
        }
    }
}

