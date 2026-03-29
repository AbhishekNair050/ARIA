import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, AlertTriangle, TrendingDown, TrendingUp, ChevronRight, 
  Building2, DollarSign, Clock, Users, Shield, Filter, ArrowUpDown,
  Flame, Zap, Search
} from 'lucide-react';
import { useCRM } from '../context/CRMProvider';
import { ProgressRing } from './UIComponents';

const stageColors = {
  'Discovery': { bg: 'bg-sky-50 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300', border: 'border-sky-200 dark:border-sky-800', dot: 'bg-sky-500' },
  'Qualification': { bg: 'bg-violet-50 dark:bg-violet-900/30', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-200 dark:border-violet-800', dot: 'bg-violet-500' },
  'Proposal': { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' },
  'Negotiation': { bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800', dot: 'bg-indigo-500' },
  'Closed Won': { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
  'Closed Lost': { bg: 'bg-slate-50 dark:bg-slate-800/50', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700', dot: 'bg-slate-400' },
  'At Risk': { bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', border: 'border-red-200 dark:border-red-800', dot: 'bg-red-500' },
};

function RiskMeter({ score }) {
  const getColor = (s) => {
    if (s >= 70) return { color: '#ef4444', label: 'Critical' };
    if (s >= 50) return { color: '#f59e0b', label: 'High' };
    if (s >= 30) return { color: '#eab308', label: 'Medium' };
    return { color: '#22c55e', label: 'Low' };
  };

  const riskInfo = getColor(score);

  return (
    <div className="flex items-center gap-2">
      <ProgressRing 
        progress={score} 
        size={32} 
        strokeWidth={3}
        showLabel={false}
      />
      <div className="flex flex-col">
        <span className="text-[10px] font-bold" style={{ color: riskInfo.color }}>
          {score}
        </span>
        <span className="text-[8px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {riskInfo.label}
        </span>
      </div>
    </div>
  );
}

function DealCard({ deal, index, onSelect, isSelected }) {
  const { getAccount } = useCRM();
  const account = getAccount(deal.accountId);
  const colors = stageColors[deal.stage] || stageColors['Discovery'];
  const isHighRisk = deal.riskScore >= 70;
  const isUrgent = deal.riskScore >= 50;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      onClick={() => onSelect(deal)}
      whileHover={{ scale: 1.01, y: -2 }}
      className={`group relative p-4 rounded-2xl cursor-pointer transition-all duration-300 border-2 overflow-hidden ${
        isSelected
          ? 'bg-indigo-50/80 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-600 shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/20'
          : isHighRisk
          ? 'bg-gradient-to-r from-red-50/50 to-white dark:from-red-900/20 dark:to-slate-900 border-red-200 dark:border-red-800 hover:border-red-300 dark:hover:border-red-700 hover:shadow-lg hover:shadow-red-500/10'
          : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-600 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50'
      }`}
    >
      {/* Urgency Indicator */}
      {isHighRisk && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute top-0 right-0 w-20 h-20 -mr-10 -mt-10 bg-gradient-to-br from-red-500/10 to-transparent rounded-full"
        />
      )}

      <div className="relative">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 pr-3">
            <div className="flex items-center gap-2 mb-1">
              {isHighRisk && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Flame size={14} className="text-red-500" />
                </motion.div>
              )}
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {deal.title}
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <Building2 size={12} className="text-slate-400 dark:text-slate-500 flex-shrink-0" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{account?.name || 'Unknown Account'}</span>
            </div>
          </div>
          
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 90 }}
            className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 group-hover:border-indigo-100 dark:group-hover:border-indigo-800 transition-all flex-shrink-0"
          >
            <ChevronRight size={14} className="text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
          </motion.div>
        </div>

        {/* Value & Stage Row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${colors.bg} ${colors.text} ${colors.border}`}>
              {deal.stage}
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-100 dark:border-slate-700">
            <DollarSign size={12} className="text-emerald-500" />
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {deal.value >= 1000000 
                ? `${(deal.value / 1000000).toFixed(1)}M` 
                : `${(deal.value / 1000).toFixed(0)}K`}
            </span>
          </div>
        </div>

        {/* Risk & Probability Row */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
          <RiskMeter score={deal.riskScore} />
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={12} className="text-emerald-500" />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{deal.probability || 50}%</span>
            </div>
            {deal.daysInStage && (
              <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                <Clock size={11} />
                <span className="text-[10px] font-medium">{deal.daysInStage}d</span>
              </div>
            )}
          </div>
        </div>

        {/* Competitors Badge */}
        {deal.competitorsMentioned?.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700"
          >
            <Shield size={12} className="text-amber-500 flex-shrink-0" />
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate">
              Evaluating <span className="font-bold text-amber-700 dark:text-amber-400">{deal.competitorsMentioned.join(', ')}</span>
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default function PipelineRadar({ onDealSelect }) {
  const { data, getActiveDeals, getPipelineMetrics } = useCRM();
  const [stageFilter, setStageFilter] = useState('all');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [sortBy, setSortBy] = useState('risk');
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = getPipelineMetrics();
  const activeDeals = getActiveDeals();

  const filteredDeals = useMemo(() => {
    let deals = stageFilter === 'all'
      ? data.deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
      : data.deals.filter(d => d.stage === stageFilter);

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      deals = deals.filter(d => 
        d.title.toLowerCase().includes(query) ||
        data.accounts.find(a => a.id === d.accountId)?.name.toLowerCase().includes(query)
      );
    }

    if (sortBy === 'risk') deals.sort((a, b) => b.riskScore - a.riskScore);
    else if (sortBy === 'value') deals.sort((a, b) => b.value - a.value);
    else deals.sort((a, b) => new Date(a.lastActivity) - new Date(b.lastActivity));

    return deals;
  }, [data.deals, data.accounts, stageFilter, sortBy, searchQuery]);

  const stages = ['all', 'Discovery', 'Qualification', 'Proposal', 'Negotiation', 'At Risk'];

  const handleSelect = (deal) => {
    setSelectedDeal(deal.id);
    onDealSelect?.(deal);
  };

  const highRiskCount = activeDeals.filter(d => d.riskScore >= 70).length;
  const urgentCount = activeDeals.filter(d => d.riskScore >= 50).length;

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header flex-shrink-0">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30"
          >
            <Target size={18} className="text-white" strokeWidth={2} />
          </motion.div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Pipeline Radar</h2>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {activeDeals.length} active • {highRiskCount} critical
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {urgentCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-800"
            >
              <Flame size={12} className="text-red-500" />
              <span className="text-[10px] font-bold text-red-600">{urgentCount}</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search deals or accounts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 dark:focus:border-indigo-600 transition-all"
          />
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-4 gap-2 px-4 py-3 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        {[
          { label: 'Total', value: `$${(metrics.totalPipeline / 1000000).toFixed(1)}M`, icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-900/30' },
          { label: 'Weighted', value: `$${(metrics.weightedPipeline / 1000000).toFixed(1)}M`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
          { label: 'At Risk', value: metrics.atRiskDeals, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/30' },
          { label: 'Avg Risk', value: metrics.avgRiskScore, icon: Zap, color: metrics.avgRiskScore >= 50 ? 'text-amber-600' : 'text-emerald-600', bg: metrics.avgRiskScore >= 50 ? 'bg-amber-50 dark:bg-amber-900/30' : 'bg-emerald-50 dark:bg-emerald-900/30' },
        ].map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.05 }}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-all"
          >
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center mb-1 ${m.bg}`}>
              <m.icon size={12} className={m.color} />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">{m.value}</div>
            <div className="text-[8px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">{m.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 overflow-x-auto flex-shrink-0 no-scrollbar">
        <div className="flex items-center gap-1.5 flex-1">
          {stages.map(s => (
            <button
              key={s}
              onClick={() => setStageFilter(s)}
              className={`text-[10px] px-3 py-1.5 rounded-lg whitespace-nowrap transition-all font-semibold ${
                stageFilter === s
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg shadow-slate-900/20 dark:shadow-slate-100/20'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
          {[
            { key: 'risk', icon: AlertTriangle },
            { key: 'value', icon: DollarSign },
            { key: 'activity', icon: Clock },
          ].map(s => (
            <button
              key={s.key}
              onClick={() => setSortBy(s.key)}
              className={`p-1.5 rounded-md transition-all ${
                sortBy === s.key 
                  ? 'text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-700 shadow-sm' 
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              title={`Sort by ${s.key}`}
            >
              <s.icon size={12} />
            </button>
          ))}
        </div>
      </div>

      {/* Deal List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredDeals.map((deal, i) => (
            <DealCard
              key={deal.id}
              deal={deal}
              index={i}
              onSelect={handleSelect}
              isSelected={selectedDeal === deal.id}
            />
          ))}
        </AnimatePresence>
        {filteredDeals.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 py-12"
          >
            <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center mb-4">
              <Target size={28} className="text-slate-300 dark:text-slate-600" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No deals found</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try adjusting your filters</p>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 text-[10px] font-semibold text-slate-400 dark:text-slate-500 flex-shrink-0">
        <span>Showing {filteredDeals.length} of {activeDeals.length}</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Live updates
        </span>
      </div>
    </div>
  );
}
