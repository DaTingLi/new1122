import React, { useState, useEffect, useRef } from 'react';
import { 
  INITIAL_SYSTEM_PROMPT, 
  MOCK_MOVIES, 
  PYTHON_TEMPLATE 
} from './constants';
import { generateSqlFromIntent, generateFinalResponse } from './services/geminiService';
import { executeMockSql } from './services/mockDbService';
import { StepStatus } from './types';

const App: React.FC = () => {
  const [systemPrompt, setSystemPrompt] = useState(INITIAL_SYSTEM_PROMPT);
  const [userQuery, setUserQuery] = useState("请找出评分最高的电影");
  const [status, setStatus] = useState<StepStatus>(StepStatus.IDLE);
  
  // State for visualization steps
  const [generatedSql, setGeneratedSql] = useState("");
  const [sqlResult, setSqlResult] = useState("");
  const [pythonCode, setPythonCode] = useState("");
  const [finalAnswer, setFinalAnswer] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleRun = async () => {
    setStatus(StepStatus.LOADING);
    setGeneratedSql("");
    setSqlResult("");
    setPythonCode("");
    setFinalAnswer("");

    try {
      // 1. Generate SQL
      const sql = await generateSqlFromIntent(userQuery, systemPrompt);
      setGeneratedSql(sql);

      // 2. Execute SQL (Mock)
      const resultJson = executeMockSql(sql);
      // Format JSON for display
      const resultString = JSON.stringify(JSON.parse(resultJson), null, 2);
      setSqlResult(resultString);

      // 3. Generate Python Code Representation
      // Replace placeholders in template
      const historyUser = "请找出评分最高的电影。"; // Simulated history match
      const historyAi = "评分最高的电影是《霸王别姬》，导演是陈凯歌，评分9.6分。";
      
      const code = PYTHON_TEMPLATE
        .replace('{system_prompt}', systemPrompt)
        .replace('{history_user}', historyUser)
        .replace('{history_ai}', historyAi)
        .replace('{sql_query}', sql)
        .replace('{tool_output}', resultString)
        .replace('{user_input}', userQuery);
      
      setPythonCode(code);

      // 4. Final Response (Simulated via Gemini or just static for the demo if we want strictly code)
      // The prompt asks for the code as the context explanation. 
      // We will still generate a natural language response for completeness.
      const finalResp = await generateFinalResponse(
        userQuery,
        systemPrompt,
        sql,
        resultString,
        `User: ${historyUser}\nAI: ${historyAi}`
      );
      setFinalAnswer(finalResp);

      setStatus(StepStatus.SUCCESS);

    } catch (e) {
      console.error(e);
      setStatus(StepStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6 font-sans">
      <header className="max-w-7xl mx-auto mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-blue-400 tracking-tight">Prompt Context Visualizer</h1>
          <p className="text-gray-400 mt-1 text-sm">LLM 上下文与 Prompt 工程教学演示</p>
        </div>
        <div className="text-xs text-gray-500 font-mono bg-gray-900 p-2 rounded border border-gray-800">
          ENV: DEEPSEEK_API_KEY1=sk-94... | MODEL=deepseek-chat
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Inputs & Context Config */}
        <section className="lg:col-span-4 space-y-6">
          {/* 1. System Prompt */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm">
            <h2 className="text-sm font-bold text-purple-400 uppercase mb-3 flex items-center">
              <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
              1. 系统提示词 (System Prompt)
            </h2>
            <textarea 
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full h-40 bg-gray-950 border border-gray-700 rounded-lg p-3 text-sm font-mono text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
            />
          </div>

          {/* 2. Conversation History (Mock) */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm">
             <h2 className="text-sm font-bold text-indigo-400 uppercase mb-3 flex items-center">
              <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
              3. 对话历史 (Memory)
            </h2>
            <div className="bg-gray-950 border border-gray-700 rounded-lg p-3 text-xs font-mono text-gray-400 space-y-2">
              <div className="flex gap-2">
                <span className="text-indigo-400 font-bold">[User]:</span>
                <span>请找出评分最高的电影。</span>
              </div>
              <div className="flex gap-2">
                <span className="text-green-400 font-bold">[AI]:</span>
                <span>评分最高的电影是《霸王别姬》，导演是陈凯歌，评分9.6分。</span>
              </div>
            </div>
          </div>

          {/* 3. User Input */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm">
            <h2 className="text-sm font-bold text-blue-400 uppercase mb-3 flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              2. 用户输入 (Current Request)
            </h2>
            <textarea 
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              className="w-full h-24 bg-gray-950 border border-gray-700 rounded-lg p-3 text-sm font-medium text-white focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
            />
            <button 
              onClick={handleRun}
              disabled={status === StepStatus.LOADING}
              className={`mt-4 w-full py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${
                status === StepStatus.LOADING 
                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30'
              }`}
            >
              {status === StepStatus.LOADING ? '生成中 (Processing)...' : '生成上下文与代码 (Generate Context & Code)'}
            </button>
          </div>
        </section>

        {/* MIDDLE COLUMN: Tool Execution Flow */}
        <section className="lg:col-span-3 space-y-6">
          {/* 4. External Context / Tool Output */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm h-full flex flex-col">
            <h2 className="text-sm font-bold text-orange-400 uppercase mb-3 flex items-center">
              <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
              4. 外部上下文 (Tool Output)
            </h2>
            
            <div className="flex-1 space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-mono">Generated SQL</label>
                <div className={`p-3 rounded-lg font-mono text-xs border ${generatedSql ? 'bg-gray-950 border-orange-500/30 text-orange-300' : 'bg-gray-950 border-gray-800 text-gray-600'}`}>
                  {generatedSql || "// 等待生成 SQL..."}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-mono">Execution Result (JSON)</label>
                <div className={`p-3 rounded-lg font-mono text-xs border overflow-auto max-h-[300px] ${sqlResult ? 'bg-gray-950 border-green-500/30 text-green-300' : 'bg-gray-950 border-gray-800 text-gray-600'}`}>
                  <pre>{sqlResult || "// 等待执行结果..."}</pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Internal Context (The Code) */}
        <section className="lg:col-span-5 flex flex-col h-full">
           <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 shadow-sm flex-1 flex flex-col overflow-hidden">
            <h2 className="text-sm font-bold text-pink-400 uppercase mb-3 flex items-center justify-between">
              <div className="flex items-center">
                <span className="w-2 h-2 bg-pink-500 rounded-full mr-2"></span>
                5. 内部上下文 (Python Code & Context)
              </div>
              {pythonCode && <span className="text-xs bg-pink-500/10 text-pink-400 px-2 py-1 rounded">Python Generated</span>}
            </h2>
            
            <div className="relative flex-1 bg-gray-950 rounded-lg border border-gray-700 overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-full overflow-auto p-4 scrollbar-thin">
                 <pre className="font-mono text-xs leading-relaxed text-gray-300 whitespace-pre-wrap">
                   {pythonCode || <span className="text-gray-600"># 点击生成按钮以查看完整的 Prompt 构建与代码实现流程...</span>}
                 </pre>
              </div>
            </div>

             {/* Final Output Simulation */}
             <div className="mt-4 pt-4 border-t border-gray-800">
                <h3 className="text-xs font-bold text-gray-400 mb-2">最终回复 (Final Response):</h3>
                <p className="text-sm text-white bg-gray-800/50 p-3 rounded-lg border border-gray-700/50 min-h-[60px]">
                  {finalAnswer || "等待模型回复..."}
                </p>
             </div>
           </div>
        </section>

      </main>
      
      {/* Available Data Peek */}
      <footer className="max-w-7xl mx-auto mt-8 p-4 bg-gray-900 rounded-xl border border-gray-800">
        <h3 className="text-xs font-bold text-gray-500 mb-2 uppercase">Mock Database Data</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {MOCK_MOVIES.map(m => (
            <div key={m.movie_id} className="text-xs p-2 bg-gray-950 rounded border border-gray-800 text-gray-400">
              <div className="font-bold text-gray-200">{m.title} ({m.year})</div>
              <div>Rating: {m.rating}</div>
              <div>Director: {m.director}</div>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
};

export default App;
