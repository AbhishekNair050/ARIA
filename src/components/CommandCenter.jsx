import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Sparkles, AlertTriangle, RotateCcw, Zap, 
  Search, Shield, TrendingDown, Mail, ChevronRight,
  MessageSquare, Bot, User, Clock, ArrowRight
} from 'lucide-react';
import { useCRM } from '../context/CRMProvider';
import { runAgent } from '../services/geminiService';

const QUICK_ACTIONS = [
  {
    id: 'audit-risk',
    label: 'Risk Audit',
    description: 'Analyze deal risks',
    icon: AlertTriangle,
    agent: 'dealIntelligence',
    prompt: (deal) => `Perform a comprehensive risk audit on the deal "${deal || 'all high-risk deals'}". Analyze all risk factors, compute the risk index, check signal streams, and generate a recovery playbook if needed.`,
    gradient: 'from-red-500 to-rose-600',
    shadow: 'shadow-red-500/25',
  },
  {
    id: 'prospect-research',
    label: 'Deep Research',
    description: 'Research prospects',
    icon: Search,
    agent: 'prospecting',
    prompt: (account) => `Perform deep research on "${account || 'our top prospects'}". Search for recent news, identify pain points, and generate personalized Executive and Technical email sequences.`,
    gradient: 'from-sky-500 to-blue-600',
    shadow: 'shadow-sky-500/25',
  },
  {
    id: 'churn-analysis',
    label: 'Churn Analysis',
    description: 'Identify churn risks',
    icon: TrendingDown,
    agent: 'revenueRetention',
    prompt: () => `Analyze the entire signal stream to identify the top 3 churn risks across all accounts. For each, explain what signals indicate risk, why (root cause), the revenue impact, and a detailed save plan.`,
    gradient: 'from-amber-500 to-orange-600',
    shadow: 'shadow-amber-500/25',
  },
  {
    id: 'battlecards',
    label: 'Battlecards',
    description: 'Competitive intel',
    icon: Shield,
    agent: 'competitiveIntel',
    prompt: () => `Generate competitive battlecards for all competitors mentioned across our active deals. Include feature comparisons, pricing intelligence, and objection handling scripts.`,
    gradient: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/25',
  },
];

const SCENARIO_ICONS = {
  competitive: Shield,
  personnel: AlertTriangle,
  regulatory: AlertTriangle,
  financial: TrendingDown,
  market: Zap,
};

export default function CommandCenter() {
  const {
    data, addReasoningLog, clearReasoningLogs,
    setActiveAgent, setActionOutput,
    isProcessing, setIsProcessing,
    injectScenario, injectedScenarios, scenarioPack,
    resetData
  } = useCRM();

  const [input, setInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [showScenarios, setShowScenarios] = useState(false);
  const inputRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const parseAgentType = (msg) => {
    const lower = msg.toLowerCase();
    if (lower.includes('prospect') || lower.includes('outreach') || lower.includes('email sequence') || lower.includes('cold email')) return 'prospecting';
    if (lower.includes('risk') || lower.includes('audit') || lower.includes('deal')) return 'dealIntelligence';
    if (lower.includes('churn') || lower.includes('retention') || lower.includes('save') || lower.includes('signal')) return 'revenueRetention';
    if (lower.includes('compet') || lower.includes('battlecard') || lower.includes('versus') || lower.includes('vs')) return 'competitiveIntel';
    return 'dealIntelligence'; // default
  };

  const handleSubmit = async (agentType, prompt) => {
    if (isProcessing) return;
    if (!prompt?.trim()) return;

    const resolvedAgent = agentType || parseAgentType(prompt);

    setChatHistory(prev => [...prev, { role: 'user', content: prompt, timestamp: new Date() }]);
    setInput('');
    setIsProcessing(true);
    setActiveAgent(resolvedAgent);
    clearReasoningLogs();
    setActionOutput(null);

    addReasoningLog({
      type: 'thinking',
      message: `Initializing ${resolvedAgent} agent...`,
      status: 'system'
    });

    let contentBuffer = '';

    try {
      await runAgent(resolvedAgent, prompt, data, {
        onThought: (thought) => {
          addReasoningLog({
            type: 'thinking',
            message: thought,
            status: 'thinking',
          });
        },
        onToolCall: ({ tool, args, status, result }) => {
          const messages = {
            queryAccounts: `Querying CRM accounts ${args.value ? `(${args.filter}: "${args.value}")` : ''}...`,
            queryDeals: `Searching deal pipeline ${args.value ? `(${args.filter}: "${args.value}")` : '(all active)'}...`,
            queryContacts: `Fetching contacts for account ${args.accountId}...`,
            querySignals: `Scanning signal stream${args.accountId !== 'all' ? ` for ${args.accountId}` : ''}...`,
            computeRiskIndex: `Calculating Risk Index for deal ${args.dealId}...`,
            getDealContext: `Loading full context for deal ${args.dealId}...`,
            searchWeb: `Searching web for "${args.query}"...`,
          };

          addReasoningLog({
            type: tool,
            message: messages[tool] || `Calling ${tool}...`,
            status,
            details: status === 'complete' ? result : undefined,
          });
        },
        onContent: (content) => {
          contentBuffer += content;
          setActionOutput({
            agent: resolvedAgent,
            content: contentBuffer,
            timestamp: new Date().toISOString()
          });
        },
        onError: (error) => {
          addReasoningLog({
            type: 'thinking',
            message: `Error: ${error}`,
            status: 'error',
          });
          setChatHistory(prev => [...prev, {
            role: 'system',
            content: `⚠️ Error: ${error}`,
            timestamp: new Date(),
            isError: true
          }]);
        },
        onComplete: (fullResponse) => {
          setChatHistory(prev => [...prev, {
            role: 'assistant',
            content: `✅ ${resolvedAgent} agent completed analysis. View results in the Action Workspace.`,
            timestamp: new Date()
          }]);
          addReasoningLog({
            type: 'thinking',
            message: 'Analysis complete. Output ready.',
            status: 'complete',
          });
        }
      });
    } catch (err) {
      setChatHistory(prev => [...prev, {
        role: 'system',
        content: `⚠️ Unexpected error: ${err.message}`,
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsProcessing(false);
      setActiveAgent(null);
    }
  };

  const handleScenarioInject = async (scenarioId) => {
    const scenario = injectScenario(scenarioId);
    if (!scenario) return;

    addReasoningLog({
      type: 'thinking',
      message: `🚨 SCENARIO INJECTED: ${scenario.title}`,
      status: 'system',
    });

    setChatHistory(prev => [...prev, {
      role: 'system',
      content: `🚨 **Scenario Injected:** ${scenario.title}\n\n${scenario.description}`,
      timestamp: new Date(),
      isScenario: true
    }]);

    // Auto-trigger analysis
    const prompt = `URGENT: A critical scenario has just occurred: "${scenario.title}" — ${scenario.description}. 
    
Immediately analyze the impact on our pipeline:
1. Which deals are affected and how does this change their risk scores?
2. What immediate actions should our team take?
3. Provide a revised pipeline forecast considering this event.

Affected deals: ${scenario.affectedDeals?.join(', ') || 'Unknown'}`;

    await handleSubmit('dealIntelligence', prompt);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSubmit(null, input);
  };

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header flex-shrink-0">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30"
          >
            <Sparkles size={18} className="text-white" />
          </motion.div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Command Center</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
              <MessageSquare size={10} />
              Talk to ARIA
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowScenarios(!showScenarios)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide uppercase transition-all shadow-sm ${
              showScenarios
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-rose-500/30'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
            }`}
          >
            <Zap size={12} />
            Scenarios
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, rotate: -180 }}
            whileTap={{ scale: 0.95 }}
            onClick={resetData}
            className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300 transition-all border border-slate-100 dark:border-slate-700"
            title="Reset CRM data"
          >
            <RotateCcw size={14} />
          </motion.button>
        </div>
      </div>

      {/* Scenario Injector */}
      <AnimatePresence>
        {showScenarios && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 dark:from-slate-800/50 to-white dark:to-slate-900/50"
          >
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-lg bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
                  <Zap size={12} className="text-rose-600 dark:text-rose-400" />
                </div>
                <span className="text-xs text-rose-700 dark:text-rose-400 font-bold uppercase tracking-wider">
                  Scenario Injector
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {scenarioPack.map((scenario) => {
                  const Icon = SCENARIO_ICONS[scenario.type] || Zap;
                  const isInjected = injectedScenarios.includes(scenario.id);
                  return (
                    <motion.button
                      key={scenario.id}
                      whileHover={!isInjected ? { scale: 1.02, y: -1 } : {}}
                      whileTap={!isInjected ? { scale: 0.98 } : {}}
                      onClick={() => !isInjected && handleScenarioInject(scenario.id)}
                      disabled={isInjected || isProcessing}
                      className={`text-left p-3 rounded-xl transition-all flex items-start gap-3 ${
                        isInjected
                          ? 'opacity-50 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                          : 'cursor-pointer bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-800 hover:shadow-lg hover:shadow-rose-500/10'
                      }`}
                    >
                      <div className={`mt-0.5 w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                        isInjected ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'
                      }`}>
                        <Icon size={14} strokeWidth={2.5} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <span className="truncate">{scenario.title}</span>
                          {isInjected && (
                            <span className="text-[8px] bg-slate-300 dark:bg-slate-600 px-1.5 py-0.5 rounded font-bold text-slate-600 dark:text-slate-300">DONE</span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {scenario.description}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3 px-4 py-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
        {QUICK_ACTIONS.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSubmit(action.agent, action.prompt())}
            disabled={isProcessing}
            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-gradient-to-br ${action.gradient} text-white shadow-lg ${action.shadow} transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group`}
          >
            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
            <action.icon size={20} strokeWidth={2} />
            <div className="text-center relative z-10">
              <span className="text-xs font-bold block">{action.label}</span>
              <span className="text-[9px] opacity-80">{action.description}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Chat History */}
      <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-50/50 dark:from-slate-800/50 to-white dark:to-slate-900">
        {chatHistory.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-100 dark:from-indigo-900/50 to-purple-100 dark:to-purple-900/50 border border-indigo-200 dark:border-indigo-800 shadow-lg flex items-center justify-center mb-5">
              <Bot size={36} className="text-indigo-500 dark:text-indigo-400" strokeWidth={1.5} />
            </div>
            <p className="text-base font-bold text-slate-800 dark:text-slate-200 mb-2">Welcome to ARIA</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[280px] leading-relaxed mb-6">
              Your AI-powered revenue intelligence assistant. Use quick actions or ask anything about your pipeline.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {['Audit Acme Corp', 'Top 3 churn risks', 'Generate battlecard'].map((suggestion, i) => (
                <motion.button
                  key={suggestion}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setInput(suggestion)}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all shadow-sm"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          chatHistory.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className="flex items-start gap-2 max-w-[85%]">
                {msg.role !== 'user' && (
                  <div className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center ${
                    msg.isError ? 'bg-red-100 dark:bg-red-900/30' : msg.isScenario ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-indigo-100 dark:bg-indigo-900/30'
                  }`}>
                    <Bot size={14} className={
                      msg.isError ? 'text-red-600 dark:text-red-400' : msg.isScenario ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                    } />
                  </div>
                )}
                <div className={`px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl rounded-tr-md shadow-lg shadow-indigo-500/20'
                    : msg.isError
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200 border border-red-200 dark:border-red-800 rounded-2xl rounded-tl-md'
                    : msg.isScenario
                    ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 rounded-2xl rounded-tl-md'
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-tl-md shadow-sm'
                }`}>
                  <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                  <div className={`text-[9px] font-medium mt-2 flex items-center gap-1.5 ${
                    msg.role === 'user' ? 'text-indigo-200 justify-end' : 'text-slate-400 dark:text-slate-500'
                  }`}>
                    <Clock size={9} />
                    {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center bg-slate-200 dark:bg-slate-700">
                    <User size={14} className="text-slate-600 dark:text-slate-300" />
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleFormSubmit} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
        <div className={`flex items-center gap-3 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4 py-3 border-2 transition-all ${
          isProcessing 
            ? 'border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/20' 
            : 'border-slate-200 dark:border-slate-700 focus-within:border-indigo-400 dark:focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:shadow-lg focus-within:shadow-indigo-500/10'
        }`}>
          <Sparkles size={18} className={isProcessing ? 'text-amber-500' : 'text-indigo-400'} />
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isProcessing ? 'ARIA is analyzing...' : 'Ask ARIA anything about your pipeline...'}
            disabled={isProcessing}
            className="flex-1 bg-transparent text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none disabled:opacity-50"
          />
          <motion.button
            type="submit"
            disabled={isProcessing || !input.trim()}
            whileHover={!isProcessing && input.trim() ? { scale: 1.05 } : {}}
            whileTap={!isProcessing && input.trim() ? { scale: 0.95 } : {}}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
              isProcessing || !input.trim()
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40'
            }`}
          >
            {isProcessing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-4 h-4 border-2 border-slate-300 dark:border-slate-600 border-t-slate-500 dark:border-t-slate-400 rounded-full"
              />
            ) : (
              <Send size={16} />
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}

function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\n/g, '<br/>');
}
