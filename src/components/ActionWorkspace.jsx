import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Copy, CheckCircle, Zap, Mail, Shield, AlertTriangle, TrendingDown, Sparkles, Download, Share2 } from 'lucide-react';
import { useCRM } from '../context/CRMProvider';

function MarkdownRenderer({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeContent = '';
  let codeLanguage = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${i}`} className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-xl p-4 my-3 overflow-x-auto text-[11px] font-mono text-slate-200 border border-slate-700 shadow-lg">
            <code>{codeContent}</code>
          </pre>
        );
        codeContent = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLanguage = line.slice(3);
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += (codeContent ? '\n' : '') + line;
      continue;
    }

    // Headers
    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={i} className="text-sm font-bold text-indigo-700 dark:text-indigo-400 mt-5 mb-2 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          {line.slice(4)}
        </h4>
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3 key={i} className="text-base font-bold text-slate-900 dark:text-slate-100 mt-5 mb-2 border-b-2 border-slate-100 dark:border-slate-700 pb-2">
          {line.slice(3)}
        </h3>
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        <h2 key={i} className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-4 mb-3 tracking-tight">
          {line.slice(2)}
        </h2>
      );
    }
    // Horizontal rules
    else if (line.match(/^---+$/)) {
      elements.push(<hr key={i} className="border-slate-200 dark:border-slate-700 my-5" />);
    }
    // Bullet points
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      const content = line.slice(2);
      elements.push(
        <div key={i} className="flex items-start gap-3 py-1 text-sm text-slate-600 dark:text-slate-300 ml-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
          <span dangerouslySetInnerHTML={{ __html: formatInline(content) }} />
        </div>
      );
    }
    // Numbered lists
    else if (line.match(/^\d+\.\s/)) {
      const match = line.match(/^(\d+)\.\s(.*)/);
      if (match) {
        elements.push(
          <div key={i} className="flex items-start gap-3 py-1 text-sm text-slate-600 dark:text-slate-300 ml-2">
            <span className="w-5 h-5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">{match[1]}</span>
            <span dangerouslySetInnerHTML={{ __html: formatInline(match[2]) }} />
          </div>
        );
      }
    }
    // Blockquotes
    else if (line.startsWith('> ')) {
      elements.push(
        <div key={i} className="border-l-4 border-indigo-300 dark:border-indigo-600 pl-4 py-2 my-3 text-sm text-slate-600 dark:text-slate-300 italic bg-gradient-to-r from-indigo-50 dark:from-indigo-900/20 to-transparent rounded-r-xl">
          {line.slice(2)}
        </div>
      );
    }
    // Table rows
    else if (line.includes('|') && line.trim().startsWith('|')) {
      const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
      if (line.includes('---')) continue;
      elements.push(
        <div key={i} className="grid gap-2 py-1.5 text-xs" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
          {cells.map((cell, j) => (
            <span key={j} className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300 truncate shadow-sm font-medium">
              {cell}
            </span>
          ))}
        </div>
      );
    }
    // Empty lines
    else if (line.trim() === '') {
      elements.push(<div key={i} className="h-3" />);
    }
    // Regular paragraphs
    else {
      elements.push(
        <p key={i} className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInline(line) }} />
      );
    }
  }

  return <div className="space-y-1">{elements}</div>;
}

function formatInline(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900 dark:text-slate-100 font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="text-slate-500 dark:text-slate-400">$1</em>')
    .replace(/`(.*?)`/g, '<code class="px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[11px] font-mono border border-indigo-100 dark:border-indigo-800">$1</code>')
    .replace(/⚠️/g, '<span class="text-amber-500">⚠️</span>')
    .replace(/✅/g, '<span class="text-emerald-500">✅</span>')
    .replace(/🔴/g, '<span class="text-red-500">🔴</span>')
    .replace(/🟡/g, '<span class="text-amber-500">🟡</span>')
    .replace(/🟢/g, '<span class="text-emerald-500">🟢</span>');
}

export default function ActionWorkspace() {
  const { actionOutput, activeAgent, isProcessing } = useCRM();
  const scrollRef = useRef(null);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [actionOutput]);

  const handleCopy = () => {
    if (actionOutput?.content) {
      navigator.clipboard.writeText(actionOutput.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const agentIcons = {
    prospecting: Mail,
    dealIntelligence: AlertTriangle,
    revenueRetention: TrendingDown,
    competitiveIntel: Shield,
  };

  const agentLabels = {
    prospecting: 'Prospecting Agent',
    dealIntelligence: 'Deal Intelligence',
    revenueRetention: 'Revenue Retention',
    competitiveIntel: 'Competitive Intel',
  };

  const agentColors = {
    prospecting: 'from-sky-500 to-blue-600',
    dealIntelligence: 'from-amber-500 to-orange-600',
    revenueRetention: 'from-rose-500 to-red-600',
    competitiveIntel: 'from-emerald-500 to-teal-600',
  };

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header flex-shrink-0">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={actionOutput ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5 }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
              actionOutput 
                ? `bg-gradient-to-br ${agentColors[actionOutput.agent] || 'from-indigo-500 to-purple-600'} shadow-indigo-500/30` 
                : 'bg-gradient-to-br from-slate-400 to-slate-500 dark:from-slate-600 dark:to-slate-700 shadow-slate-500/30'
            }`}
          >
            <Zap size={18} className="text-white" />
          </motion.div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Action Workspace</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              {actionOutput ? agentLabels[actionOutput.agent] || 'Agent Output' : 'Awaiting results'}
            </p>
          </div>
        </div>
        {actionOutput && (
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm ${
                copied 
                  ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300'
              }`}
            >
              {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </motion.button>
          </div>
        )}
      </div>

      {/* Content - Scrollable */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 pb-8 relative min-h-0">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-gradient-to-br from-indigo-100/50 dark:from-indigo-500/10 to-purple-100/50 dark:to-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-32 h-32 bg-gradient-to-tr from-emerald-100/30 dark:from-emerald-500/10 to-sky-100/30 dark:to-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <AnimatePresence mode="wait">
          {isProcessing && !actionOutput ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full"
            >
              <div className="relative w-24 h-24 mb-6">
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-200 dark:from-indigo-600 to-purple-200 dark:to-purple-600"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                />
                <motion.div
                  className="absolute inset-2 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow-lg"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Brain className="w-10 h-10 text-indigo-500" />
                  </motion.div>
                </motion.div>
                <motion.div
                  className="absolute -inset-2 rounded-full border-4 border-indigo-200 dark:border-indigo-700 border-t-indigo-500"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">ARIA is analyzing...</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Results will appear here shortly</p>
            </motion.div>
          ) : actionOutput ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative"
            >
              {/* Agent badge */}
              <div className="flex items-center gap-3 mb-6">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r ${agentColors[actionOutput.agent] || 'from-indigo-500 to-purple-600'} shadow-lg`}>
                  {(() => {
                    const AgentIcon = agentIcons[actionOutput.agent] || Zap;
                    return <AgentIcon size={14} className="text-white" />;
                  })()}
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    {agentLabels[actionOutput.agent] || 'Agent'}
                  </span>
                </div>
                <div className="flex-1 h-px bg-gradient-to-r from-slate-200 dark:from-slate-700 to-transparent" />
                <span className="text-[10px] text-slate-400 font-medium">
                  {new Date(actionOutput.timestamp).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="prose prose-slate dark:prose-invert prose-sm max-w-none">
                <MarkdownRenderer content={actionOutput.content} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500"
            >
              <div className="w-24 h-24 mb-6 rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center">
                <FileText size={36} className="text-slate-300 dark:text-slate-600" />
              </div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No output yet</p>
              <p className="text-xs mt-1.5 text-slate-400 dark:text-slate-500 text-center max-w-[200px]">
                Run an action from the Command Center to see AI-generated insights here
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      {actionOutput && (
        <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex-shrink-0">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
            Generated by {agentLabels[actionOutput.agent] || 'ARIA'}
          </span>
          <div className="flex items-center gap-2">
            <Sparkles size={12} className="text-indigo-400" />
            <span className="text-[10px] font-medium text-indigo-500 dark:text-indigo-400">AI Generated</span>
          </div>
        </div>
      )}
    </div>
  );
}

const Brain = ({ className, size }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/>
    <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/>
    <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>
    <path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/>
    <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/>
    <path d="M3.477 10.896a4 4 0 0 1 .585-.396"/>
    <path d="M19.938 10.5a4 4 0 0 1 .585.396"/>
    <path d="M6 18a4 4 0 0 1-1.967-.516"/>
    <path d="M19.967 17.484A4 4 0 0 1 18 18"/>
  </svg>
);
