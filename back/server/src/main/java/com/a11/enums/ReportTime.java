package com.a11.enums;

public enum ReportTime {
    Q1(1, "一季度"),
    Q2(2, "半年度"),
    Q3(3, "三季度"),
    Q4(4, "年度报告");

    private final int code;
    private final String desc;

    ReportTime(int code, String desc) {
        this.code = code;
        this.desc = desc;
    }

    public static String fromCode(int code) {
        for (ReportTime rt : values()) {
            if (rt.code == code) return rt.desc;
        }
        return "";
    }
}

