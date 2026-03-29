import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Tooltip as RechartsTooltip, Legend, RadialBarChart, RadialBar
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, Target, AlertTriangle,
  BarChart3, PieChartIcon, Activity, Calendar, ChevronRight,
  ArrowUpRight, ArrowDownRight, Zap, Users, Briefcase
} from 'lucide-react';
import { useCRM } from '../context/CRMProvider';
import { AnimatedNumber, ProgressRing, Sparkline } from './UIComponents';

const COLORS = {
  primary: '#4f46e5',
  secondary: '#06b6d4',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  muted: '#64748b',
  stages: {
    'Discovery': '#0ea5e9',
    'Qualification': '#8b5cf6',
    'Proposal': '#f59e0b',
    'Negotiation': '#4f46e5',
    'Closed Won': '#22c55e',
    'Closed Lost': '#94a3b8',
    'At Risk': '#ef4444',
  }
};

const CustomTooltip = ({ active, payload, label, format = 'currency' }) => {
  if (!active || !payload || !payload.length) return null;
  
  return (
    <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div 
            className="w-2.5 h-2.5 rounded-full" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-slate-600 dark:text-slate-400">{entry.name}:</span>
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {format === 'currency' ? `$${(entry.value / 1000).toFixed(0)}K` : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

function MetricCard({ title, value, change, changeType, icon: Icon, color, sparklineData, format = 'currency' }) {
  const isPositive = changeType === 'positive' || (change && change > 0);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 relative overflow-hidden group transition-all duration-300"
    >
      <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 bg-gradient-to-br from-slate-50 dark:from-slate-800 to-transparent rounded-full opacity-60" />
      
      <div className="flex items-start justify-between relative">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color || 'bg-indigo-50 dark:bg-indigo-900/50'}`}>
              <Icon size={18} className={color ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'} />
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</span>
          </div>
          
          <div className="flex items-end gap-3">
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              <AnimatedNumber value={value} format={format} prefix={format === 'currency' ? '$' : ''} />
            </span>
            {change !== undefined && (
              <div className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
                isPositive ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30' : 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/30'
              }`}>
                {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {Math.abs(change)}%
              </div>
            )}
          </div>
        </div>
        
        {sparklineData && (
          <div className="absolute bottom-4 right-4 opacity-60 group-hover:opacity-100 transition-opacity">
            <Sparkline 
              data={sparklineData} 
              width={60} 
              height={24} 
              color={isPositive ? COLORS.success : COLORS.danger}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PipelineFunnelChart({ data }) {
  const stages = ['Discovery', 'Qualification', 'Proposal', 'Negotiation'];
  
  const funnelData = useMemo(() => {
    return stages.map(stage => {
      const dealsInStage = data.deals.filter(d => d.stage === stage);
      return {
        stage,
        count: dealsInStage.length,
        value: dealsInStage.reduce((sum, d) => sum + d.value, 0),
      };
    });
  }, [data.deals]);

  const maxValue = Math.max(...funnelData.map(d => d.value));

  return (
    <div className="space-y-3">
      {funnelData.map((item, index) => (
        <motion.div
          key={item.stage}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="group"
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: COLORS.stages[item.stage] }}
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{item.stage}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">{item.count} deals</span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                ${(item.value / 1000).toFixed(0)}K
              </span>
            </div>
          </div>
          <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden relative">
            <motion.div
              className="h-full rounded-lg relative overflow-hidden"
              style={{ backgroundColor: COLORS.stages[item.stage] }}
              initial={{ width: 0 }}
              animate={{ width: `${(item.value / maxValue) * 100}%` }}
              transition={{ duration: 0.8, delay: index * 0.1, ease: 'easeOut' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </motion.div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function RiskDistributionChart({ data }) {
  const riskData = useMemo(() => {
    const activeDeals = data.deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost');
    const low = activeDeals.filter(d => d.riskScore < 30).length;
    const medium = activeDeals.filter(d => d.riskScore >= 30 && d.riskScore < 50).length;
    const high = activeDeals.filter(d => d.riskScore >= 50 && d.riskScore < 70).length;
    const critical = activeDeals.filter(d => d.riskScore >= 70).length;
    
    return [
      { name: 'Low Risk', value: low, color: COLORS.success, range: '0-29' },
      { name: 'Medium Risk', value: medium, color: '#eab308', range: '30-49' },
      { name: 'High Risk', value: high, color: COLORS.warning, range: '50-69' },
      { name: 'Critical', value: critical, color: COLORS.danger, range: '70-100' },
    ].filter(d => d.value > 0);
  }, [data.deals]);

  const total = riskData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex items-center gap-6">
      <div className="relative">
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie
              data={riskData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={65}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={800}
            >
              {riskData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{total}</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Deals</div>
          </div>
        </div>
      </div>
      
      <div className="flex-1 space-y-2">
        {riskData.map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-xs text-slate-600 dark:text-slate-300">{item.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 dark:text-slate-500">({item.range})</span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{item.value}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function StageConversionChart({ data }) {
  const conversionData = useMemo(() => {
    const stages = ['Discovery', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won'];
    return stages.map((stage, index) => {
      const count = data.deals.filter(d => d.stage === stage).length;
      const prevCount = index > 0 
        ? data.deals.filter(d => stages.slice(0, index + 1).includes(d.stage)).length 
        : count;
      return {
        stage: stage.replace('Closed ', ''),
        deals: count,
        conversion: index === 0 ? 100 : Math.round((count / Math.max(prevCount, 1)) * 100),
      };
    });
  }, [data.deals]);

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={conversionData} barCategoryGap="20%">
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis 
          dataKey="stage" 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
        />
        <RechartsTooltip content={<CustomTooltip format="number" />} />
        <Bar 
          dataKey="deals" 
          fill={COLORS.primary}
          radius={[6, 6, 0, 0]}
          animationDuration={800}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

function RevenueTimelineChart({ data }) {
  const timelineData = useMemo(() => {
    // Generate mock timeline data based on deal activities
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const baseValue = data.deals.reduce((sum, d) => sum + d.value, 0) / 6;
    
    return months.map((month, index) => ({
      month,
      closed: Math.round(baseValue * (0.7 + Math.random() * 0.6) / 1000),
      pipeline: Math.round(baseValue * (1.2 + Math.random() * 0.4) / 1000),
      forecast: Math.round(baseValue * (0.9 + Math.random() * 0.3) / 1000),
    }));
  }, [data.deals]);

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={timelineData}>
        <defs>
          <linearGradient id="colorClosed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={COLORS.success} stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="colorPipeline" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
            <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis 
          dataKey="month" 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value) => `$${value}K`}
        />
        <RechartsTooltip content={<CustomTooltip />} />
        <Area 
          type="monotone" 
          dataKey="pipeline" 
          stroke={COLORS.primary}
          strokeWidth={2}
          fillOpacity={1} 
          fill="url(#colorPipeline)"
          animationDuration={1000}
        />
        <Area 
          type="monotone" 
          dataKey="closed" 
          stroke={COLORS.success}
          strokeWidth={2}
          fillOpacity={1} 
          fill="url(#colorClosed)"
          animationDuration={1000}
          animationBegin={200}
        />
        <Line 
          type="monotone" 
          dataKey="forecast" 
          stroke={COLORS.warning}
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
          animationDuration={1000}
          animationBegin={400}
        />
        <Legend 
          wrapperStyle={{ paddingTop: 15 }}
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span className="text-xs text-slate-600 capitalize">{value}</span>
          )}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function TopDealsTable({ data }) {
  const topDeals = useMemo(() => {
    return data.deals
      .filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [data.deals]);

  return (
    <div className="space-y-2">
      {topDeals.map((deal, index) => {
        const account = data.accounts.find(a => a.id === deal.accountId);
        return (
          <motion.div
            key={deal.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-sm font-bold text-slate-400 dark:text-slate-500">
                {index + 1}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {deal.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{account?.name || 'Unknown'}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ${(deal.value / 1000).toFixed(0)}K
                </div>
                <div className={`text-[10px] font-semibold ${
                  deal.riskScore >= 70 ? 'text-red-600 dark:text-red-400' : 
                  deal.riskScore >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}>
                  Risk: {deal.riskScore}
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function AnalyticsDashboard() {
  const { data, getPipelineMetrics, getActiveDeals } = useCRM();
  const metrics = getPipelineMetrics();
  const activeDeals = getActiveDeals();
  const [activeTab, setActiveTab] = useState('overview');

  // Generate sparkline data
  const pipelineSparkline = [85, 90, 88, 95, 92, 100, 98, 105];
  const riskSparkline = [45, 42, 48, 52, 50, 55, 58, 52];
  const conversionSparkline = [62, 65, 60, 68, 72, 70, 75, 78];

  return (
    <div className="glass-panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="panel-header flex-shrink-0 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <BarChart3 size={16} className="text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Analytics Hub</h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Real-time pipeline intelligence</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          {['overview', 'trends', 'deals'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-[10px] px-3 py-1.5 rounded-md font-semibold capitalize transition-all ${
                activeTab === tab 
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  title="Total Pipeline"
                  value={metrics.totalPipeline}
                  change={12}
                  changeType="positive"
                  icon={DollarSign}
                  sparklineData={pipelineSparkline}
                  format="currency"
                />
                <MetricCard
                  title="Weighted Value"
                  value={metrics.weightedPipeline}
                  change={8}
                  changeType="positive"
                  icon={Target}
                  sparklineData={conversionSparkline}
                  format="currency"
                />
                <MetricCard
                  title="At Risk Deals"
                  value={metrics.atRiskDeals}
                  change={-15}
                  changeType="negative"
                  icon={AlertTriangle}
                  color="bg-red-500"
                  sparklineData={riskSparkline}
                  format="number"
                />
                <MetricCard
                  title="Win Rate"
                  value={metrics.winRate}
                  change={5}
                  changeType="positive"
                  icon={Zap}
                  color="bg-emerald-500"
                  format="percent"
                />
              </div>

              {/* Pipeline Funnel */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Pipeline Funnel</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{activeDeals.length} active deals</span>
                </div>
                <PipelineFunnelChart data={data} />
              </div>

              {/* Risk Distribution */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Risk Distribution</h3>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Activity size={12} />
                    Live
                  </div>
                </div>
                <RiskDistributionChart data={data} />
              </div>
            </motion.div>
          )}

          {activeTab === 'trends' && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Revenue Timeline */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Revenue Timeline</h3>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Closed</span>
                    <span className="w-2 h-2 rounded-full bg-indigo-500 ml-2" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Pipeline</span>
                    <span className="w-2 h-2 rounded-full bg-amber-500 ml-2" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">Forecast</span>
                  </div>
                </div>
                <RevenueTimelineChart data={data} />
              </div>

              {/* Stage Conversion */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Stage Distribution</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">By deal count</span>
                </div>
                <StageConversionChart data={data} />
              </div>
            </motion.div>
          )}

          {activeTab === 'deals' && (
            <motion.div
              key="deals"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {/* Top Deals */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Top Pipeline Deals</h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">By value</span>
                </div>
                <TopDealsTable data={data} />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    <AnimatedNumber value={metrics.activeDeals} format="number" />
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                    Active Deals
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    <AnimatedNumber value={metrics.avgRiskScore} format="number" />
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                    Avg Risk Score
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    <AnimatedNumber value={metrics.closedWon} format="number" />
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mt-1">
                    Closed Won
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
