from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from langchain_deepseek import ChatDeepSeek
from langchain_core.prompts import PromptTemplate
from langchain_community.utilities import SQLDatabase
import os
import json
import asyncio

# 添加CORS中间件导入
from fastapi.middleware.cors import CORSMiddleware

# 设置API Key - 注意：实际部署时不要硬编码密钥
os.environ["DEEPSEEK_API_KEY"] = "sk-0f2819a2c73d42fbadd56ca90694c788"

# 初始化FastAPI应用
app = FastAPI()

# 添加CORS中间件，允许所有来源、方法和头部
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 在生产环境中应该指定具体的域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 创建数据库连接
def get_db():
    try:
        db_password = os.getenv("DB_PASSWORD", "root")
        db_uri = f"mysql+mysqlconnector://root:{db_password}@localhost:3306/a11_admin"
        db = SQLDatabase.from_uri(db_uri)
        print("数据库连接成功")
        return db
    except Exception as e:
        print(f"数据库连接失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise


# 初始化DeepSeek模型
def get_llm():
    try:
        llm = ChatDeepSeek(
            model_name="deepseek-chat",  # 确保使用正确的模型名称
            temperature=0.5,
            max_tokens=None,
            max_retries=2,
        )
        print("模型初始化成功")
        return llm
    except Exception as e:
        print(f"模型初始化失败: {str(e)}")
        raise


# 财务分析函数
def analyze_finance(company_id: int = None, company_name: str = None, report_time: str = None, report_year: int = None, financial_report_id: int = None):
    db = get_db()

    try:
        # 如果提供了 financial_report_id，说明是上传任务，查询 financial_report_user 表
        if financial_report_id:
            print(f"查询上传财报ID {financial_report_id} 的财务数据...")
            query = f"""SELECT report_time, report_year, balance_sheet, income_statement, cash_flow,
                  profitability, risk_warning, growth_efficiency, valuation
           FROM financial_report_user
           WHERE id = {financial_report_id}
           LIMIT 1"""
            financial_data = db.run(query)
            
            if not financial_data or len(str(financial_data).strip()) == 0:
                print(f"未找到财报ID {financial_report_id} 的财务数据")
                return None
            
            print(f"数据库查询成功（上传财报），数据长度: {len(str(financial_data))}")
            print(f"数据预览: {str(financial_data)[:200]}...")
        else:
            # 否则是搜索任务，查询 financial_report 表
            if not company_id or not report_year or not report_time:
                print("缺少必要参数：company_id, report_year, report_time")
                return None
                
            print(f"查询公司ID {company_id} {report_year}{report_time}的财务数据...")
            query = f"""SELECT report_time, report_year, balance_sheet, income_statement, cash_flow,
                  profitability, risk_warning, growth_efficiency, valuation
           FROM financial_report
           WHERE company_id = {company_id}
           AND ((report_year < {report_year}) OR
                (report_year = {report_year} AND
                 CASE report_time
                     WHEN '一季度' THEN 1
                     WHEN '半年度' THEN 2
                     WHEN '三季度' THEN 3
                     WHEN '年度报告' THEN 4
                     ELSE 0
                 END <=
                 CASE '{report_time}'
                     WHEN '一季度' THEN 1
                     WHEN '半年度' THEN 2
                     WHEN '三季度' THEN 3
                     WHEN '年度报告' THEN 4
                     ELSE 0
                 END))
           ORDER BY report_year DESC,
                    CASE report_time
                        WHEN '一季度' THEN 1
                        WHEN '半年度' THEN 2
                        WHEN '三季度' THEN 3
                        WHEN '年度报告' THEN 4
                        ELSE 0
                    END DESC
           LIMIT 10"""
            financial_data = db.run(query)

            if not financial_data or len(str(financial_data).strip()) == 0:
                print(f"未找到公司ID {company_id} 的财务数据")
                return None

            print(f"数据库查询成功（搜索任务），数据长度: {len(str(financial_data))}")
            print(f"数据预览: {str(financial_data)[:200]}...")
    except Exception as e:
        print(f"数据库查询错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return None

    context = f"公司名称: {company_name}\n财务数据:\n{financial_data}"

    template = f"""要求：

分析框架：
一.财报核心点评
1.财务状况变化趋势
2.盈利能力表现
3.现金流健康度
4.资产负债结构

二.财报超预期或不及预期的判断

三.股价影响（要详细一点，不能每点一句话带过）
1.短期影响评估（1-4周）
2.中期影响评估（1-3个月）
3.长期影响评估（6个月以上）
每个时间段最后用一句话总结观点

四.风险提示

五.总结和投资建议

请使用清晰的小标题，语言专业、逻辑清晰，并引用财报数据支持分析。

上下文：{context}
问题：请分析 {company_name} {report_year}{report_time}的财报，依据是之前几年的财报数据
答案：
"""

    print(f"提示词准备完成，长度: {len(template)}")
    return template


# 流式响应生成器
async def generate_stream(company_id: int = None, company_name: str = None, report_year: int = None, report_time: str = None, financial_report_id: int = None):
    try:
        print(f"开始处理请求: company_id={company_id}, company_name={company_name}, report_year={report_year}, report_time={report_time}, financial_report_id={financial_report_id}")
        
        prompt = analyze_finance(company_id=company_id, company_name=company_name, report_time=report_time, report_year=report_year, financial_report_id=financial_report_id)
        if not prompt:
            error_msg = "无法获取分析所需数据，请确认该公司有对应的财务报告数据"
            print(error_msg)
            yield json.dumps({
                "code": 400,
                "data": "",
                "message": error_msg
            }) + "\n"
            return

        streaming_llm = ChatDeepSeek(
            model_name="deepseek-chat",
            streaming=True,
            temperature=0.5,
            max_retries=2
        )

        yield json.dumps({
            "code": 200,
            "data": "",
            "message": "开始分析"
        }) + "\n"

        print("开始模型流式输出...")
        full_response = ""
        chunk_count = 0
        
        try:
            async for chunk in streaming_llm.astream(prompt):
                if hasattr(chunk, 'content') and chunk.content:
                    full_response += chunk.content
                    chunk_count += 1
                    print(chunk.content, end="", flush=True)
                    
                    yield json.dumps({
                        "code": 200,
                        "data": chunk.content,
                        "message": "success"
                    }) + "\n"
                    
                    await asyncio.sleep(0.01)
        except Exception as stream_error:
            print(f"\n流式输出错误: {str(stream_error)}")
            import traceback
            traceback.print_exc()
            yield json.dumps({
                "code": 500,
                "data": "",
                "message": f"AI模型响应错误: {str(stream_error)}"
            }) + "\n"
            return

        print(f"\n模型输出完成，共 {chunk_count} 个chunk，总长度: {len(full_response)}")
        
        yield json.dumps({
            "code": 200,
            "data": "[DONE]",
            "message": "分析完成"
        }) + "\n"

    except Exception as e:
        error_msg = f"处理过程中出错: {str(e)}"
        print(error_msg)
        import traceback
        traceback.print_exc()
        yield json.dumps({
            "code": 500,
            "data": "",
            "message": error_msg
        }) + "\n"


# 定义请求模型
from pydantic import BaseModel


class QuestionRequest(BaseModel):
    company_id: int = None
    company_name: str = None
    report_year: int = None
    report_time: str = None
    financial_report_id: int = None


# 风险预警分析请求模型
class RiskAnalysisRequest(BaseModel):
    balance_sheet: dict
    income_statement: dict
    cash_flow: dict
    company_name: str
    report_year: int
    report_time: str

# 生成风险预警数据
async def analyze_risk_indicators(balance_sheet: dict, income_statement: dict, cash_flow: dict, 
                                  company_name: str, report_year: int, report_time: str):

        print(f"🔍 [AI风险分析] 开始分析 - 公司: {company_name}, 报告期: {report_year}年{report_time}")
        print(f"📊 [AI风险分析] 资产负债表数据项数: {len(balance_sheet)}")
        print(f"📊 [AI风险分析] 利润表数据项数: {len(income_statement)}")
        print(f"📊 [AI风险分析] 现金流量表数据项数: {len(cash_flow)}")
        
        llm = get_llm()
        
        balance_sheet_str = json.dumps(balance_sheet, ensure_ascii=False, indent=2)
        income_statement_str = json.dumps(income_statement, ensure_ascii=False, indent=2)
        cash_flow_str = json.dumps(cash_flow, ensure_ascii=False, indent=2)
        
        print(f"📝 [AI风险分析] 资产负债表JSON长度: {len(balance_sheet_str)} 字符")
        print(f"📝 [AI风险分析] 利润表JSON长度: {len(income_statement_str)} 字符")
        print(f"📝 [AI风险分析] 现金流量表JSON长度: {len(cash_flow_str)} 字符")
        
        prompt = f"""你是一位专业的财务风险分析师。请对以下财务数据进行深入的风险分析，生成详细的风险分析报告

财务数据：
公司名称：{company_name}
报告期：{report_year}年{report_time}

资产负债表：
{balance_sheet_str}

利润表：
{income_statement_str}

现金流量表：
{cash_flow_str}

请按照以下要求进行分析：

1. 对上面的指标是否有风险进行判断

2. **风险等级评估类型**：
   - **高风险**：
   - **中风险**：
   - **低风险**：

3. **输出格式要求**：
   请按照以下格式输出分析报告，每个指标都要明确标注风险等级（高风险/中风险/低风险）：

   ## 财务风险分析报告

   ### 一、xxx数据风险
   **数据值**：[xxx]
   **风险等级**：[高风险/中风险/低风险]
   **分析说明**：[简要说明该数据反映的财务状况]

   ### 二、xxx数据风险
   **数据值**：[xxx]
   **风险等级**：[高风险/中风险/低风险]
   **分析说明**：[简要说明该指标反映的财务状况]



   ### 十、综合风险评价
   **总结分析**：[对整体财务状况的综合评价，主要风险点总结]
   **风险原因**：[导致这些风险的主要原因分析]
   **应对措施**：[针对识别出的风险，提出具体的应对措施和建议]

例子：
   ### 一、资产总计风险
   **数据值**：40.02亿元
   **风险等级**：低风险
   **分析说明**：[简要说明该指标反映的财务状况]
   
   ### 二、净利润风险
   **数据值**：5780.71亿元
   **风险等级**：低风险
   **分析说明**：[简要说明该指标反映的财务状况]
注意：
- 一定要是具体的数据具有风险，不是一个大类具有风险，再分析该类里面多个数据
- 数据值只是一个数据，是标题里一个指标的数据
- 风险等级必须明确标注为"高风险"、"中风险"或"低风险"
- 分析说明要专业，能够帮助理解财务状况和风险水平
- 综合风险评价部分必须包含"总结分析"、"风险原因"和"应对措施"三个部分
- 分析的指标不超过八条
- 综合风险评价前是中文数字
"""
        
        print("🤖 [AI风险分析] 开始调用AI模型...")
        response = await llm.ainvoke(prompt)
        print(response)

        return response



# 风险分析流式生成器
async def generate_risk_stream(balance_sheet: dict, income_statement: dict, cash_flow: dict,
                               company_name: str, report_year: int, report_time: str):
    try:
        print(f"📨 [风险分析流式] 开始风险分析 - 公司: {company_name}, 报告期: {report_year}年{report_time}")
        
        balance_sheet_str = json.dumps(balance_sheet, ensure_ascii=False, indent=2)
        income_statement_str = json.dumps(income_statement, ensure_ascii=False, indent=2)
        cash_flow_str = json.dumps(cash_flow, ensure_ascii=False, indent=2)
        
        prompt = f"""你是一位专业的财务风险分析师。请对以下财务数据进行深入的风险分析，生成详细的风险分析报告。

财务数据：
公司名称：{company_name}
报告期：{report_year}年{report_time}

资产负债表：
{balance_sheet_str}

利润表：
{income_statement_str}

现金流量表：
{cash_flow_str}

请按照以下要求进行分析：

1. 对上面的指标是否有风险进行判断

2. **风险等级评估类型**：
   - **高风险**：
   - **中风险**：
   - **低风险**：

3. **输出格式要求**：
   请按照以下格式输出分析报告，每个指标都要明确标注风险等级（高风险/中风险/低风险）：

   ## 财务风险分析报告

   ### 一、xxx数据风险
   **数据值**：[xxx]
   **风险等级**：[高风险/中风险/低风险]
   **分析说明**：[简要说明该数据反映的财务状况]

   ### 二、xxx数据风险
   **数据值**：[xxx]
   **风险等级**：[高风险/中风险/低风险]
   **分析说明**：[简要说明该指标反映的财务状况]



   ### 十、综合风险评价
   **总结分析**：[对整体财务状况的综合评价，主要风险点总结]
   **风险原因**：[导致这些风险的主要原因分析]
   **应对措施**：[针对识别出的风险，提出具体的应对措施和建议]

例子：
   ### 一、资产总计风险
   **数据值**：40.02亿元
   **风险等级**：低风险
   **分析说明**：[简要说明该指标反映的财务状况]
   
   ### 二、净利润风险
   **数据值**：5780.71亿元
   **风险等级**：低风险
   **分析说明**：[简要说明该指标反映的财务状况]
注意：
- 一定要是具体的数据具有风险，不是一个大类具有风险，再分析该类里面多个数据
- 数据值只是一个数据，是标题里一个指标的数据
- 风险等级必须明确标注为"高风险"、"中风险"或"低风险"
- 分析说明要专业，能够帮助理解财务状况和风险水平
- 综合风险评价部分必须包含"总结分析"、"风险原因"和"应对措施"三个部分
- 分析的指标不超过八条
- 综合风险评价前是中文数字
"""

        streaming_llm = ChatDeepSeek(
            model_name="deepseek-chat",
            streaming=True,
            temperature=0.5,
            max_retries=2
        )

        yield json.dumps({
            "code": 200,
            "data": "",
            "message": "开始风险分析"
        }) + "\n"

        print("开始模型流式输出...")
        full_response = ""
        chunk_count = 0
        
        try:
            async for chunk in streaming_llm.astream(prompt):
                if hasattr(chunk, 'content') and chunk.content:
                    full_response += chunk.content
                    chunk_count += 1
                    print(chunk.content, end="", flush=True)
                    
                    yield json.dumps({
                        "code": 200,
                        "data": chunk.content,
                        "message": "success"
                    }) + "\n"
                    
                    await asyncio.sleep(0.01)
        except Exception as stream_error:
            print(f"\n流式输出错误: {str(stream_error)}")
            import traceback
            traceback.print_exc()
            yield json.dumps({
                "code": 500,
                "data": "",
                "message": f"AI模型响应错误: {str(stream_error)}"
            }) + "\n"
            return

        print(f"\n模型输出完成，共 {chunk_count} 个chunk，总长度: {len(full_response)}")
        
        yield json.dumps({
            "code": 200,
            "data": "[DONE]",
            "message": "风险分析完成"
        }) + "\n"

    except Exception as e:
        error_msg = f"处理过程中出错: {str(e)}"
        print(error_msg)
        import traceback
        traceback.print_exc()
        yield json.dumps({
            "code": 500,
            "data": "",
            "message": error_msg
        }) + "\n"

# 风险预警分析接口（保留旧接口用于兼容，但推荐使用流式接口）
@app.post("/analyze-risk")
async def analyze_risk(request: RiskAnalysisRequest):
    print(f"📨 [风险分析接口] 收到风险分析请求: {request.company_name} {request.report_year}{request.report_time}")
    print(f"📨 [风险分析接口] 请求参数 - 资产负债表键数量: {len(request.balance_sheet)}, 利润表键数量: {len(request.income_statement)}, 现金流量表键数量: {len(request.cash_flow)}")
    try:
        risk_data = await analyze_risk_indicators(
            request.balance_sheet,
            request.income_statement,
            request.cash_flow,
            request.company_name,
            request.report_year,
            request.report_time
        )

        return {"code": 200, "data": risk_data, "message": "风险分析完成"}
    except Exception as e:
        print(f"❌ [风险分析接口] 风险分析接口错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"code": 500, "data": {"data": {}}, "message": f"风险分析失败: {str(e)}"}

# 风险分析流式接口
@app.post("/analyze-risk-stream")
async def analyze_risk_stream(request: RiskAnalysisRequest):
    print(f"📨 [风险分析流式接口] 收到风险分析请求: {request.company_name} {request.report_year}{request.report_time}")
    return StreamingResponse(
        generate_risk_stream(
            request.balance_sheet,
            request.income_statement,
            request.cash_flow,
            request.company_name,
            request.report_year,
            request.report_time
        ),
        media_type="application/jsonlines"
    )

# PDF解析请求模型
from pydantic import BaseModel
from typing import Optional

class PDFParseRequest(BaseModel):
    pdf_path: str
    output_txt_path: Optional[str] = None

# PDF解析接口
@app.post("/parse-pdf")
async def parse_pdf(request: PDFParseRequest):
    """
    解析PDF财务报告文件
    返回JSON格式的财务数据
    """
    try:
        print(f"收到PDF解析请求: {request.pdf_path}")
        
        if not os.path.exists(request.pdf_path):
            raise HTTPException(status_code=404, detail=f"PDF文件不存在: {request.pdf_path}")
        
        # 导入PDF解析模块
        import sys
        pdf_parser_path = os.path.join(os.path.dirname(__file__), "pdf_parser.py")
        if not os.path.exists(pdf_parser_path):
            raise HTTPException(status_code=500, detail="PDF解析模块不存在")
        
        # 动态导入pdf_parser模块
        import importlib.util
        import sys
        spec = importlib.util.spec_from_file_location("pdf_parser", pdf_parser_path)
        pdf_parser = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(pdf_parser)
        
        # 调用解析函数
        extract_tables_from_pdf = pdf_parser.extract_tables_from_pdf
        parse_with_ai = pdf_parser.parse_with_ai
        parse_financial_data = pdf_parser.parse_financial_data
        
        tables_data, text_data = extract_tables_from_pdf(request.pdf_path)
        
        if tables_data is None or text_data is None:
            raise HTTPException(status_code=500, detail="无法从PDF提取数据")
        
        result = None
        try:
            result = parse_with_ai(tables_data, text_data)
        except Exception as ai_error:
            print(f"AI解析尝试失败: {str(ai_error)}")
        
        if result is None:
            print("使用传统规则解析方法")
            result = parse_financial_data(tables_data, text_data)
        
        # 如果指定了输出文件路径，保存结果
        if request.output_txt_path:
            try:
                with open(request.output_txt_path, 'w', encoding='utf-8') as f:
                    import json
                    f.write(json.dumps(result, ensure_ascii=False))
            except Exception as e:
                print(f"保存输出文件失败: {str(e)}")
        
        return {"code": 200, "data": result, "message": "PDF解析成功"}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"PDF解析失败: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"PDF解析失败: {str(e)}")

# 定义接口
@app.post("/chat")
async def answer_question(request: QuestionRequest):
    print(f"收到请求: company_id={request.company_id}, company_name={request.company_name}, report_year={request.report_year}, report_time={request.report_time}, financial_report_id={request.financial_report_id}")
    return StreamingResponse(
        generate_stream(company_id=request.company_id, company_name=request.company_name,
                      report_year=request.report_year, report_time=request.report_time,
                      financial_report_id=request.financial_report_id),
        media_type="application/jsonlines"
    )


# 启动服务
if __name__ == "__main__":
    import uvicorn

    print("启动财务分析API服务...")
    print("访问地址: http://0.0.0.0:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")