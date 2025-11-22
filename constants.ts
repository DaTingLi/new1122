import { Movie } from './types';

export const MOCK_MOVIES: Movie[] = [
  { movie_id: 1, title: '霸王别姬', rating: 9.6, year: '1993', director: '陈凯歌', crawled_date: '202511' },
  { movie_id: 2, title: '我不是药神', rating: 9.0, year: '2018', director: '文牧野', crawled_date: '202511' },
  { movie_id: 3, title: '卧虎藏龙', rating: 8.3, year: '2000', director: '李安', crawled_date: '202511' },
  { movie_id: 4, title: '流浪地球', rating: 7.5, year: '2019', director: '郭帆', crawled_date: '202511' },
  { movie_id: 5, title: '让子弹飞', rating: 8.9, year: '2010', director: '姜文', crawled_date: '202511' },
];

export const INITIAL_SYSTEM_PROMPT = `你是专业的电影信息查询机器人。
你有一个名为 'movies' 的数据库表，包含以下字段：
- movie_id (int)
- title (varchar)
- rating (float)
- YEAR (varchar)
- director (varchar)
- crawled_date (varchar)

当用户询问电影信息时，你需要生成 SQL 语句来查询数据库。只返回 SQL 语句，不要返回其他内容。`;

export const PYTHON_TEMPLATE = `from langchain_openai import ChatOpenAI
from langchain.schema import HumanMessage, SystemMessage, AIMessage

# ==========================================
# 1. 环境配置 (模拟 .env)
# ==========================================
# 在实际项目中，这些通常存储在 .env 文件中
# DEEPSEEK_API_KEY1=sk-94964817377749b393f206984f758725
# base_url1="https://api.deepseek.com"

API_KEY = "sk-94964817377749b393f206984f758725"
API_URL = "https://api.deepseek.com"
MODEL = "deepseek-chat"

# ==========================================
# 2. 初始化 LangChain 客户端
# ==========================================
# 使用 ChatOpenAI 类兼容 DeepSeek API
llm = ChatOpenAI(
    model=MODEL,
    api_key=API_KEY,
    base_url=API_URL,
    temperature=0.7,
    max_tokens=150
)

# ==========================================
# 3. 构建上下文 (Context Construction)
# ==========================================
# 上下文是 LLM 理解任务的关键，包含：系统指令 + 历史记录 + 外部工具数据 + 用户请求
messages = [
    # --- 系统提示词 (System Prompt) ---
    # 设定 AI 的角色和行为准则
    SystemMessage(content="""{system_prompt}"""),

    # --- 历史对话 (Conversation History) ---
    # 维持对话连贯性
    HumanMessage(content="{history_user}"),
    AIMessage(content="{history_ai}"),

    # --- 外部工具/数据库上下文 (Tool Context) ---
    # 将 SQL 执行结果注入 Prompt，让 AI 能"看到"数据
    SystemMessage(content=f"""[外部工具数据]
执行SQL: {sql_query}
查询结果: {tool_output}
"""),

    # --- 当前用户输入 (User Input) ---
    HumanMessage(content="{user_input}")
]

# ==========================================
# 4. 执行模型调用
# ==========================================
print(">>> 正在发送请求到 DeepSeek API...")
response = llm.invoke(messages)

# ==========================================
# 5. 输出最终结果
# ==========================================
print(">>> 模型回复:")
print(response.content)
`;