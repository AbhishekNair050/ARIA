import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Hexagon, BarChart3, MessageSquare, Zap, Database, User, Bell, Settings,
  TrendingUp, Clock, Moon, Sun, Search, ChevronRight, Menu, X,
  AlertTriangle, Target, Activity, LayoutDashboard, Radar, Terminal
} from 'lucide-react';
import PipelineRadar from './components/PipelineRadar';
import ReasoningConsole from './components/ReasoningConsole';
import ActionWorkspace from './components/ActionWorkspace';
import CommandCenter from './components/CommandCenter';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { DataImporter } from './components/DataImporter';
import { useCRM } from './context/CRMProvider';
import { useTheme } from './context/ThemeContext';

// Navigation items
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Analytics & KPIs' },
  { id: 'pipeline', label: 'Pipeline', icon: Radar, description: 'Deal management' },
  { id: 'command', label: 'Command Center', icon: MessageSquare, description: 'AI Assistant' },
  { id: 'activity', label: 'Activity', icon: Terminal, description: 'Agent logs' },
];

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleTheme}
      className="relative w-14 h-7 rounded-full bg-slate-200 dark:bg-slate-700 transition-colors duration-300 flex items-center p-1"
    >
      <motion.div
        animate={{ x: isDark ? 26 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="w-5 h-5 rounded-full bg-white dark:bg-slate-900 shadow-md flex items-center justify-center"
      >
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.div
              key="moon"
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 90 }}
            >
              <Moon size={12} className="text-indigo-400" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ scale: 0, rotate: 90 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: -90 }}
            >
              <Sun size={12} className="text-amber-500" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
}

function Sidebar({ activeView, setActiveView, isCollapsed, setIsCollapsed }) {
  const { getPipelineMetrics } = useCRM();
  const metrics = getPipelineMetrics();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 relative z-20"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-100 dark:border-slate-800">
        <motion.div
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.5 }}
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0"
        >
          <Hexagon size={20} className="text-white" />
        </motion.div>
        <AnimatePresence>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col overflow-hidden"
            >
              <span className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                ARIA
                <span className="text-[8px] px-1.5 py-0.5 rounded bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold">PRO</span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                AI Revenue Intel
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-indigo-500'} />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-start overflow-hidden"
                  >
                    <span className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                      {item.label}
                    </span>
                    <span className={`text-[10px] ${isActive ? 'text-white/70' : 'text-slate-400 dark:text-slate-500'}`}>
                      {item.description}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {isActive && !isCollapsed && (
                <ChevronRight size={14} className="ml-auto text-white/60" />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Quick Stats (when expanded) */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 border-t border-slate-100 dark:border-slate-800"
          >
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pipeline</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">${(metrics.totalPipeline / 1000000).toFixed(1)}M</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">At Risk</span>
                <span className={`text-sm font-bold ${metrics.atRiskDeals > 3 ? 'text-red-500' : 'text-amber-500'}`}>
                  {metrics.atRiskDeals} deals
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Win Rate</span>
                <span className="text-sm font-bold text-emerald-500">{metrics.winRate}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow z-30"
      >
        <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }}>
          <ChevronRight size={12} className="text-slate-500" />
        </motion.div>
      </button>
    </motion.aside>
  );
}

function TopBar({ onOpenImporter }) {
  const { isProcessing } = useCRM();
  const [time, setTime] = useState(new Date());
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 z-10">
      {/* Left - Time & Status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          <Clock size={14} className="text-slate-400" />
          <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </span>
          <span className="w-px h-4 bg-slate-300 dark:bg-slate-600" />
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-3 h-3 border-2 border-indigo-300 border-t-indigo-600 rounded-full"
            />
            <span className="text-[10px] text-indigo-700 dark:text-indigo-300 font-bold uppercase tracking-wider">Processing</span>
          </motion.div>
        )}
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <motion.div
          animate={{ width: searchOpen ? 240 : 40 }}
          className="relative"
        >
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className={`p-2.5 rounded-xl transition-colors ${searchOpen ? 'bg-slate-100 dark:bg-slate-800' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
          >
            <Search size={18} className="text-slate-500" />
          </button>
          <AnimatePresence>
            {searchOpen && (
              <motion.input
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                type="text"
                placeholder="Search..."
                className="absolute left-10 top-1/2 -translate-y-1/2 w-44 bg-transparent text-sm text-slate-700 dark:text-slate-300 placeholder-slate-400 outline-none"
                autoFocus
                onBlur={() => setSearchOpen(false)}
              />
            )}
          </AnimatePresence>
        </motion.div>

        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />

        <ThemeToggle />

        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />

        {/* Import Data */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenImporter}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl transition-shadow"
        >
          <Database size={14} />
          <span>Import</span>
        </motion.button>

        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          <Bell size={18} className="text-slate-500" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
        </button>

        {/* Settings */}
        <button className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
          <Settings size={18} className="text-slate-500 group-hover:rotate-90 transition-transform duration-300" />
        </button>

        {/* User */}
        <button className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center">
          <User size={16} className="text-slate-600 dark:text-slate-300" />
        </button>
      </div>
    </header>
  );
}

// Page Components
function DashboardPage() {
  return (
    <div className="h-full p-6 overflow-auto">
      <AnalyticsDashboard />
    </div>
  );
}

function PipelinePage({ onDealSelect }) {
  return (
    <div className="h-full flex gap-6 p-6">
      <div className="w-[380px] flex-shrink-0 overflow-hidden">
        <PipelineRadar onDealSelect={onDealSelect} />
      </div>
      <div className="flex-1 overflow-hidden">
        <ActionWorkspace />
      </div>
    </div>
  );
}

function CommandPage({ selectedDeal }) {
  return (
    <div className="h-full flex gap-6 p-6">
      <div className="flex-1 overflow-hidden">
        <CommandCenter selectedDeal={selectedDeal} />
      </div>
      <div className="w-[420px] flex-shrink-0 overflow-hidden">
        <ActionWorkspace />
      </div>
    </div>
  );
}

function ActivityPage() {
  return (
    <div className="h-full flex gap-6 p-6">
      <div className="flex-1 overflow-hidden">
        <ReasoningConsole />
      </div>
      <div className="w-[420px] flex-shrink-0 overflow-hidden">
        <ActionWorkspace />
      </div>
    </div>
  );
}

export default function App() {
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderPage = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardPage />;
      case 'pipeline':
        return <PipelinePage onDealSelect={setSelectedDeal} />;
      case 'command':
        return <CommandPage selectedDeal={selectedDeal} />;
      case 'activity':
        return <ActivityPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-200/30 dark:bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200/20 dark:bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isCollapsed={sidebarCollapsed}
        setIsCollapsed={setSidebarCollapsed}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        <TopBar onOpenImporter={() => setIsImporterOpen(true)} />
        
        <main className="flex-1 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="flex items-center justify-between px-6 py-2 bg-white/60 dark:bg-slate-900/60 border-t border-slate-200/50 dark:border-slate-800/50 backdrop-blur-sm text-[10px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              System Online
            </span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span>ARIA v2.0</span>
          </div>
          <span className="text-indigo-500 dark:text-indigo-400 font-semibold">© 2024 ARIA Intelligence</span>
        </footer>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {isImporterOpen && <DataImporter onClose={() => setIsImporterOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
