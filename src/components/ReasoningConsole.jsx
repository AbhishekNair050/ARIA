import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, Search, Database, Calculator, Brain, ChevronDown, Trash2, Activity, Zap, CheckCircle } from 'lucide-react';
import { useCRM } from '../context/CRMProvider';

const toolIcons = {
  queryAccounts: Database,
  queryDeals: Database,
  queryContacts: Database,
  querySignals: Activity,
  computeRiskIndex: Calculator,
  getDealContext: Database,
  searchWeb: Search,
  thinking: Brain,
};

const toolColors = {
  queryAccounts: { icon: 'text-sky-500', bg: 'bg-sky-50 dark:bg-sky-900/30', border: 'border-sky-100 dark:border-sky-800' },
  queryDeals: { icon: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/30', border: 'border-violet-100 dark:border-violet-800' },
  queryContacts: { icon: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-100 dark:border-blue-800' },
  querySignals: { icon: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-100 dark:border-amber-800' },
  computeRiskIndex: { icon: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/30', border: 'border-rose-100 dark:border-rose-800' },
  getDealContext: { icon: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-100 dark:border-emerald-800' },
  searchWeb: { icon: 'text-teal-500', bg: 'bg-teal-50 dark:bg-teal-900/30', border: 'border-teal-100 dark:border-teal-800' },
  thinking: { icon: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/30', border: 'border-indigo-100 dark:border-indigo-800' },
};

function LogEntry({ log, index }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = toolIcons[log.type] || Cpu;
  const colors = toolColors[log.type] || { icon: 'text-slate-500', bg: 'bg-slate-50', border: 'border-slate-100' };

  const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const getStatusConfig = () => {
    switch (log.status) {
      case 'calling':
        return { color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-400', label: 'RUNNING' };
      case 'complete':
        return { color: 'text-emerald-600', bg: 'bg-emerald-50', dot: 'bg-emerald-500', label: 'DONE' };
      case 'error':
        return { color: 'text-red-600', bg: 'bg-red-50', dot: 'bg-red-500', label: 'ERROR' };
      default:
        return { color: 'text-slate-500', bg: 'bg-slate-50', dot: 'bg-slate-400', label: log.status?.toUpperCase() };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      className="group"
    >
      <div
        className={`flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-all ${
          log.status === 'error' ? 'bg-red-50/50 dark:bg-red-900/20' : ''
        }`}
        onClick={() => log.details && setExpanded(!expanded)}
      >
        {/* Timeline dot */}
        <div className="flex flex-col items-center gap-1 pt-1">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colors.bg} border ${colors.border} shadow-sm`}>
            <Icon size={14} className={colors.icon} strokeWidth={2.5} />
          </div>
          {index < 10 && (
            <div className="w-px h-full bg-gradient-to-b from-slate-200 to-transparent min-h-[20px]" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-medium text-slate-400 dark:text-slate-500">
              {time}
            </span>
            {log.type !== 'thinking' && (
              <span className={`text-[9px] font-bold uppercase tracking-wider ${colors.icon}`}>
                {log.type?.replace(/([A-Z])/g, ' $1').trim()}
              </span>
            )}
          </div>

          <div className={`text-sm font-medium ${log.type === 'thinking' ? 'text-slate-600 dark:text-slate-400 italic' : 'text-slate-700 dark:text-slate-200'}`}>
            {log.message}
          </div>

          {/* Status indicator */}
          {log.status && log.type !== 'thinking' && (
            <div className="flex items-center gap-2 mt-2">
              <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${statusConfig.bg}`}>
                {log.status === 'calling' ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`}
                  />
                ) : log.status === 'complete' ? (
                  <CheckCircle size={10} className={statusConfig.color} />
                ) : (
                  <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                )}
                <span className={`text-[9px] font-bold ${statusConfig.color}`}>
                  {statusConfig.label}
                </span>
              </div>
              {log.duration && (
                <span className="text-[10px] font-medium text-slate-400">
                  {log.duration}ms
                </span>
              )}
            </div>
          )}
        </div>

        {/* Expand indicator */}
        {log.details && (
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            className="mt-2"
          >
            <ChevronDown size={14} className="text-slate-300" />
          </motion.div>
        )}
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && log.details && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden ml-11 mb-3"
          >
            <pre className="text-[10px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 overflow-x-auto max-h-40 overflow-y-auto shadow-inner">
              {typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function ReasoningConsole() {
  const { reasoningLogs, clearReasoningLogs, activeAgent, isProcessing } = useCRM();
  const scrollRef = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [reasoningLogs, autoScroll]);

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    setAutoScroll(scrollHeight - scrollTop - clientHeight < 50);
  };

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header flex-shrink-0">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={isProcessing ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
              isProcessing 
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-orange-500/30' 
                : 'bg-gradient-to-br from-slate-600 to-slate-700 shadow-slate-500/30'
            }`}
          >
            <Terminal size={18} className="text-white" />
          </motion.div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Activity Console</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              {isProcessing ? (
                <span className="text-amber-600 flex items-center gap-1.5 font-semibold">
                  <motion.span 
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"
                  />
                  {activeAgent || 'Processing'}...
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  {reasoningLogs.length} events logged
                </span>
              )}
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={clearReasoningLogs}
          className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 transition-all border border-slate-100 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-800"
          title="Clear console"
        >
          <Trash2 size={14} />
        </motion.button>
      </div>

      {/* Terminal Body */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-3 bg-white dark:bg-slate-900"
      >
        {reasoningLogs.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500"
          >
            <div className="w-20 h-20 mb-5 rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-inner">
              <Terminal size={32} className="text-slate-300 dark:text-slate-500" />
            </div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Console Ready</p>
            <p className="text-xs mt-1.5 text-slate-400 dark:text-slate-500 text-center max-w-[180px]">
              Agent execution logs will appear here in real-time
            </p>
          </motion.div>
        ) : (
          <div className="space-y-1">
            {reasoningLogs.map((log, i) => (
              <LogEntry key={log.id} log={log} index={i} />
            ))}
          </div>
        )}

        {/* Processing indicator */}
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 py-4 px-3 ml-11"
          >
            <div className="flex gap-1">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-indigo-500"
                  animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
            <span className="text-xs text-indigo-500 font-semibold">
              Processing request...
            </span>
          </motion.div>
        )}
      </div>

      {/* Footer status bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-amber-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-600'}`} />
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {isProcessing ? 'Active' : 'Idle'}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
          {reasoningLogs.length} events
        </span>
      </div>
    </div>
  );
}
