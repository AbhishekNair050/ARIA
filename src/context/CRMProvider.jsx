import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import mockDatabase from '../data/mockDatabase.json';

const EMPTY_DATA = {
  accounts: [],
  contacts: [],
  deals: [],
  signals: [],
  scenarioPack: [
    {
      id: 'scenario-1',
      title: 'Competitor Funding Alert',
      impact: 'high'
    } // Minimal fallback to prevent crash
  ]
};
const CRMContext = createContext(null);

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be used within CRMProvider');
  return ctx;
}

const STORAGE_KEY = 'aria_crm_data';

function loadPersistedData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Check if stored data has actual content
      if (parsed.accounts?.length > 0 || parsed.deals?.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load persisted CRM data:', e);
  }
  // Fall back to mock database if no valid stored data
  return mockDatabase;
}

export function CRMProvider({ children }) {
  const [data, setData] = useState(() => loadPersistedData() || EMPTY_DATA);
  const [reasoningLogs, setReasoningLogs] = useState([]);
  const [activeAgent, setActiveAgent] = useState(null);
  const [actionOutput, setActionOutput] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [injectedScenarios, setInjectedScenarios] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to persist CRM data:', e);
    }
  }, [data]);

  const getAccount = useCallback((id) => data.accounts.find(a => a.id === id), [data]);
  const getContact = useCallback((id) => data.contacts.find(c => c.id === id), [data]);
  const getDeal = useCallback((id) => data.deals.find(d => d.id === id), [data]);

  const getAccountContacts = useCallback((accountId) =>
    data.contacts.filter(c => c.accountId === accountId), [data]);

  const getAccountDeals = useCallback((accountId) =>
    data.deals.filter(d => d.accountId === accountId), [data]);

  const getAccountSignals = useCallback((accountId) =>
    data.signals.filter(s => s.accountId === accountId), [data]);

  const getDealWithContext = useCallback((dealId) => {
    const deal = data.deals.find(d => d.id === dealId);
    if (!deal) return null;
    const account = data.accounts.find(a => a.id === deal.accountId);
    const contacts = data.contacts.filter(c => c.accountId === deal.accountId);
    const signals = data.signals.filter(s => s.accountId === deal.accountId);
    return { deal, account, contacts, signals };
  }, [data]);

  const getHighRiskDeals = useCallback((threshold = 50) =>
    data.deals
      .filter(d => d.riskScore >= threshold && d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
      .sort((a, b) => b.riskScore - a.riskScore),
    [data]
  );

  const getActiveDeals = useCallback(() =>
    data.deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost'),
    [data]
  );

  const getPipelineMetrics = useCallback(() => {
    const active = data.deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost');
    const totalValue = active.reduce((sum, d) => sum + d.value, 0);
    const weightedValue = active.reduce((sum, d) => sum + (d.value * d.probability / 100), 0);
    const avgRisk = active.length > 0 ? active.reduce((sum, d) => sum + d.riskScore, 0) / active.length : 0;
    const atRiskCount = active.filter(d => d.riskScore >= 50).length;
    const closedWon = data.deals.filter(d => d.stage === 'Closed Won');
    const closedLost = data.deals.filter(d => d.stage === 'Closed Lost');

    return {
      totalPipeline: totalValue,
      weightedPipeline: weightedValue,
      activeDeals: active.length,
      avgRiskScore: Math.round(avgRisk),
      atRiskDeals: atRiskCount,
      closedWon: closedWon.length,
      closedLost: closedLost.length,
      winRate: closedWon.length + closedLost.length > 0
        ? Math.round((closedWon.length / (closedWon.length + closedLost.length)) * 100)
        : 0
    };
  }, [data]);

  const computeRiskIndex = useCallback((dealId) => {
    const ctx = getDealWithContext(dealId);
    if (!ctx) return 0;
    const { deal, signals } = ctx;
    const today = new Date('2026-03-28');
    const lastAct = new Date(deal.lastActivity);
    const daysSilent = Math.floor((today - lastAct) / (1000 * 60 * 60 * 24));
    const competitorScore = (deal.competitorsMentioned?.length || 0) * 20;
    const signalPenalty = signals.filter(s => s.severity === 'P1' || s.severity === 'critical').length * 15;
    const engagementBonus = signals.filter(s => s.type === 'email_engagement' && s.data?.replied > 0).length * -10;
    return Math.min(100, Math.max(0, (daysSilent * 5) + competitorScore + signalPenalty + engagementBonus));
  }, [getDealWithContext]);

  const addReasoningLog = useCallback((log) => {
    setReasoningLogs(prev => [...prev, {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString()
    }]);
  }, []);

  const clearReasoningLogs = useCallback(() => setReasoningLogs([]), []);

  const injectScenario = useCallback((scenarioId) => {
    const scenario = data.scenarioPack.find(s => s.id === scenarioId);
    if (!scenario || injectedScenarios.includes(scenarioId)) return scenario;

    setInjectedScenarios(prev => [...prev, scenarioId]);

    if (scenario.affectedDeals) {
      setData(prev => ({
        ...prev,
        deals: prev.deals.map(d => {
          if (scenario.affectedDeals.includes(d.id)) {
            const riskIncrease = scenario.impact === 'critical' ? 30 : scenario.impact === 'high' ? 20 : 10;
            return {
              ...d,
              riskScore: Math.min(100, d.riskScore + riskIncrease),
              lastActivity: d.lastActivity
            };
          }
          return d;
        })
      }));
    }

    return scenario;
  }, [data.scenarioPack, injectedScenarios]);

  const importData = useCallback((newDataPayload) => {
    setData(prev => {
      return {
        ...prev,
        accounts: newDataPayload.accounts?.length > 0 ? newDataPayload.accounts : prev.accounts,
        deals: newDataPayload.deals?.length > 0 ? newDataPayload.deals : prev.deals,
        contacts: newDataPayload.contacts?.length > 0 ? newDataPayload.contacts : prev.contacts,
        signals: newDataPayload.signals?.length > 0 ? newDataPayload.signals : prev.signals,
      };
    });
  }, []);

  const resetData = useCallback(() => {
    setData(mockDatabase); // Reset to mock data, not empty
    setInjectedScenarios([]);
    setReasoningLogs([]);
    setActionOutput(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = {
    data,
    getAccount,
    getContact,
    getDeal,
    getAccountContacts,
    getAccountDeals,
    getAccountSignals,
    getDealWithContext,
    getHighRiskDeals,
    getActiveDeals,
    getPipelineMetrics,
    computeRiskIndex,
    reasoningLogs,
    addReasoningLog,
    clearReasoningLogs,
    activeAgent,
    setActiveAgent,
    actionOutput,
    setActionOutput,
    isProcessing,
    setIsProcessing,
    injectedScenarios,
    injectScenario,
    importData,
    resetData,
    scenarioPack: data.scenarioPack || [],
  };

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
}
