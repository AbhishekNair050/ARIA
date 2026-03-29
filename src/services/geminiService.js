import OpenAI from 'openai';

const API_KEY = import.meta.env.VITE_GITHUB_TOKEN || '';

let client = null;

function getClient() {
  if (!client && API_KEY) {
    client = new OpenAI({
      baseURL: 'https://models.inference.ai.azure.com',
      apiKey: API_KEY,
      dangerouslyAllowBrowser: true // Required for Vite client-side
    });
  }
  return client;
}

// ── CRM Tool Declarations for OpenAI Function Calling ──
export const CRM_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'queryAccounts',
      description: 'Query CRM accounts by industry, size, or name. Returns matching account records.',
      parameters: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter type: "industry", "size", "name", or "all"' },
          value: { type: 'string', description: 'The value to filter by (e.g., "SaaS", "Enterprise", "Acme")' }
        },
        required: ['filter']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'queryDeals',
      description: 'Query active deals from the CRM pipeline. Can filter by stage, risk level, or account.',
      parameters: {
        type: 'object',
        properties: {
          filter: { type: 'string', description: 'Filter: "stage", "highRisk", "account", "all"' },
          value: { type: 'string', description: 'Filter value (e.g., "Negotiation", "ACC001")' },
          riskThreshold: { type: 'number', description: 'Risk score threshold for highRisk filter (default 50)' }
        },
        required: ['filter']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'queryContacts',
      description: 'Query contacts linked to an account. Returns names, roles, sentiment, last interaction.',
      parameters: {
        type: 'object',
        properties: {
          accountId: { type: 'string', description: 'Account ID to fetch contacts for' }
        },
        required: ['accountId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'querySignals',
      description: 'Query the signal stream for an account — usage drops, support tickets, email engagement.',
      parameters: {
        type: 'object',
        properties: {
          accountId: { type: 'string', description: 'Account ID to fetch signals for (or "all" for all signals)' },
          type: { type: 'string', description: 'Signal type filter: "usage_drop", "support_ticket", "email_engagement", or "all"' }
        },
        required: ['accountId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'computeRiskIndex',
      description: 'Calculate the risk index for a specific deal based on days silent, competitor mentions, and signal severity.',
      parameters: {
        type: 'object',
        properties: {
          dealId: { type: 'string', description: 'The deal ID to compute risk for' }
        },
        required: ['dealId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'getDealContext',
      description: 'Get full context for a deal: the deal record, parent account, all contacts, and all signals.',
      parameters: {
        type: 'object',
        properties: {
          dealId: { type: 'string', description: 'The deal ID to get full context for' }
        },
        required: ['dealId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'searchWeb',
      description: 'Search the web for real-time information about companies, competitors, market trends, or news.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search query' }
        },
        required: ['query']
      }
    }
  }
];

// ── Agent System Prompts ──
export const AGENT_PROMPTS = {
  prospecting: `You are ARIA's Prospecting Agent. You perform deep research on target companies for sales outreach.

CRITICAL INSTRUCTIONS:
1. ALWAYS wrap your internal reasoning in <thought>...</thought> tags BEFORE your final output.
2. You MUST use the tools provided to query the CRM database — do NOT make up data.
3. Use searchWeb to find real-time information about the target company, their pain points, recent news, and competitive landscape.

Your workflow:
1. Query the CRM for account and contact details using queryAccounts and queryContacts
2. Search the web for recent news, pain points, and competitive positioning
3. Analyze the gathered data to identify key pain points and opportunities
4. Generate TWO distinct 3-email sequences:
   - EXECUTIVE SEQUENCE: For C-suite / VP-level. Focus on ROI, strategic value, market positioning.
   - TECHNICAL SEQUENCE: For engineering / technical leads. Focus on integration, performance, developer experience.

Each email should have: Subject line, Body (personalized with real data), and a clear CTA.

Format your output with clear sections and markdown formatting.`,

  dealIntelligence: `You are ARIA's Deal Intelligence Agent. You audit deals for risk and generate recovery strategies.

CRITICAL INSTRUCTIONS:
1. ALWAYS wrap your internal reasoning in <thought>...</thought> tags BEFORE your final output.
2. You MUST call computeRiskIndex and getDealContext to get real data — do NOT fabricate numbers.
3. Use querySignals to check for warning signals on the account.

Risk Index Formula:
RiskIndex = (Days Silent × 5) + (Competitor Mentions × 20) + (P1 Tickets × 15) - (Positive Engagements × 10)

Your workflow:
1. Call getDealContext to get the full deal picture
2. Call computeRiskIndex for the quantified risk score
3. Call querySignals to check the signal stream
4. If Risk > 50: Generate a detailed "Recovery Playbook" with:
   - Risk Breakdown (what's driving the score)
   - Immediate Actions (next 48 hours)
   - Stakeholder Re-engagement Plan
   - Competitive Counter-Strategy (if competitors mentioned)
   - Timeline to Recovery

Format your output with clear sections and markdown formatting. Use ⚠️ for warnings and ✅ for positive indicators.`,

  revenueRetention: `You are ARIA's Revenue Retention Agent. You analyze churn signals and identify at-risk accounts.

CRITICAL INSTRUCTIONS:
1. ALWAYS wrap your internal reasoning in <thought>...</thought> tags BEFORE your final output.
2. You MUST use querySignals with "all" to get the full signal stream.
3. You MUST use queryAccounts and queryDeals to cross-reference revenue impact.

Your workflow:
1. Query ALL signals from the signal stream
2. Identify and rank the top 3 Churn Risks by severity
3. For each at-risk account, explain:
   - WHAT: The specific signals indicating churn risk
   - WHY: Root cause analysis using data points (e.g., "Usage dropped 40% since the champion left")
   - IMPACT: Revenue at risk (deal value)
   - SAVE PLAN: Specific retention actions with owners and deadlines

Format as a priority-ordered risk report with clear data citations.`,

  competitiveIntel: `You are ARIA's Competitive Intelligence Agent. You generate battlecards using real-time market data.

CRITICAL INSTRUCTIONS:
1. ALWAYS wrap your internal reasoning in <thought>...</thought> tags BEFORE your final output.
2. Use searchWeb to find real-time competitive intelligence — pricing, features, recent moves.
3. Use queryDeals to identify which deals have competitor mentions.

Your workflow:
1. Query deals to find competitor mentions
2. Search the web for each competitor's latest moves, pricing, features, and weaknesses
3. Generate a BATTLECARD for each major competitor containing:
   - Company Overview & Positioning
   - Feature Parity Matrix (Us vs. Them)
   - Pricing Comparison
   - Their Weaknesses / Our Advantages
   - Objection Handling Scripts
   - Win/Loss Patterns from our CRM data

Format as structured battlecards with tables and clear competitive positioning.`
};

// ── Execute CRM Tool Calls ──
export async function executeCRMTool(toolName, args, crmData) {
  switch (toolName) {
    case 'queryAccounts': {
      const { filter, value } = args;
      if (filter === 'all') return crmData.accounts;
      if (filter === 'industry') return crmData.accounts.filter(a => a.industry.toLowerCase().includes(value?.toLowerCase() || ''));
      if (filter === 'size') return crmData.accounts.filter(a => a.size.toLowerCase() === value?.toLowerCase());
      if (filter === 'name') return crmData.accounts.filter(a => a.name.toLowerCase().includes(value?.toLowerCase() || ''));
      return crmData.accounts;
    }
    case 'queryDeals': {
      const { filter, value, riskThreshold } = args;
      const active = crmData.deals.filter(d => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost');
      if (filter === 'all') return active;
      if (filter === 'stage') return active.filter(d => d.stage.toLowerCase() === value?.toLowerCase());
      if (filter === 'highRisk') return active.filter(d => d.riskScore >= (riskThreshold || 50)).sort((a, b) => b.riskScore - a.riskScore);
      if (filter === 'account') return crmData.deals.filter(d => d.accountId === value);
      return active;
    }
    case 'queryContacts': {
      const { accountId } = args;
      return crmData.contacts.filter(c => c.accountId === accountId);
    }
    case 'querySignals': {
      const { accountId, type } = args;
      let signals = accountId === 'all' ? crmData.signals : crmData.signals.filter(s => s.accountId === accountId);
      if (type && type !== 'all') signals = signals.filter(s => s.type === type);
      return signals;
    }
    case 'computeRiskIndex': {
      const { dealId } = args;
      const deal = crmData.deals.find(d => d.id === dealId);
      if (!deal) return { error: 'Deal not found', dealId };
      const today = new Date('2026-03-28');
      const lastAct = new Date(deal.lastActivity);
      const daysSilent = Math.floor((today - lastAct) / (1000 * 60 * 60 * 24));
      const competitorScore = (deal.competitorsMentioned?.length || 0) * 20;
      const signals = crmData.signals.filter(s => s.accountId === deal.accountId);
      const p1Penalty = signals.filter(s => s.severity === 'P1' || s.severity === 'critical').length * 15;
      const engagementBonus = signals.filter(s => s.type === 'email_engagement' && s.data?.replied > 0).length * -10;
      const riskIndex = Math.min(100, Math.max(0, (daysSilent * 5) + competitorScore + p1Penalty + engagementBonus));
      return {
        dealId,
        dealTitle: deal.title,
        riskIndex,
        factors: { daysSilent, competitorMentions: deal.competitorsMentioned, p1Tickets: signals.filter(s => s.severity === 'P1' || s.severity === 'critical').length, positiveEngagements: signals.filter(s => s.type === 'email_engagement' && s.data?.replied > 0).length },
        calculation: `(${daysSilent} × 5) + (${deal.competitorsMentioned?.length || 0} × 20) + (${signals.filter(s => s.severity === 'P1' || s.severity === 'critical').length} × 15) - (${signals.filter(s => s.type === 'email_engagement' && s.data?.replied > 0).length} × 10) = ${riskIndex}`
      };
    }
    case 'getDealContext': {
      const { dealId } = args;
      const deal = crmData.deals.find(d => d.id === dealId);
      if (!deal) return { error: 'Deal not found', dealId };
      const account = crmData.accounts.find(a => a.id === deal.accountId);
      const contacts = crmData.contacts.filter(c => c.accountId === deal.accountId);
      const signals = crmData.signals.filter(s => s.accountId === deal.accountId);
      return { deal, account, contacts, signals };
    }
    case 'searchWeb': {
      try {
        const query = args.query.toLowerCase();
        // Fetch real data from Wikipedia API
        const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=true&explaintext=true&titles=${encodeURIComponent(query)}&origin=*`);
        const data = await response.json();
        
        const pages = data.query?.pages;
        if (!pages || pages["-1"]) {
           // Fallback attempt to search if direct title match fails
           const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&origin=*`);
           const searchData = await searchRes.json();
           if (searchData.query?.search && searchData.query.search.length > 0) {
              const snippet = searchData.query.search[0].snippet.replace(/<\/?[^>]+(>|$)/g, "");
              return { result: `Real-time search results for "${args.query}": ${snippet}` };
           }
           return { result: `No detailed Wikipedia data found for "${args.query}".` };
        }
        
        const extract = Object.values(pages)[0].extract;
        return { result: `Wikipedia extract for "${args.query}": ${extract.substring(0, 1000)}` }; // limit token size
      } catch (error) {
        return { error: `Failed to fetch web data: ${error.message}` };
      }
    }
    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

// ── Stream Agent Response with Tool Call Handling for OpenAI Wrapper ──
export async function runAgent(agentType, userPrompt, crmData, callbacks) {
  const { onThought, onToolCall, onContent, onError, onComplete } = callbacks;
  const aiClient = getClient();

  if (!aiClient) {
    onError?.('No GitHub Token configured. Set VITE_GITHUB_TOKEN in your .env file.');
    return;
  }

  const systemPrompt = AGENT_PROMPTS[agentType];
  if (!systemPrompt) {
    onError?.(`Unknown agent type: ${agentType}`);
    return;
  }

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ];

  try {
    let fullResponse = '';
    let iteration = 0;
    const MAX_ITERATIONS = 10;
    
    // Utility for rate limit backoff
    const delay = ms => new Promise(res => setTimeout(res, ms));

    const createCompletionWithRetry = async (payload, retries = 3) => {
      for (let i = 0; i < retries; i++) {
        try {
          return await aiClient.chat.completions.create(payload);
        } catch (e) {
          if (e.status === 429 || (e.message && e.message.includes('429'))) {
            if (i === retries - 1) throw e;
            onThought?.(`Rate limit hit (429). Retrying in ${(i + 1) * 2} seconds...`);
            await delay((i + 1) * 2000); 
          } else {
            throw e;
          }
        }
      }
    };

    while (iteration < MAX_ITERATIONS) {
      iteration++;

      const payload = {
        model: "gpt-4o", // Successfully tested model on GitHub Models catalog
        messages: messages,
        tools: CRM_TOOLS,
        tool_choice: "auto",
        temperature: 0.1,
      };

      const response = await createCompletionWithRetry(payload);
      
      const responseMessage = response.choices[0].message;
      
      // Push the assistant's message back to the conversation thread
      messages.push(responseMessage);

      // Handle raw content/thought trace
      if (responseMessage.content) {
        fullResponse += responseMessage.content;
        
        // Extract <thought> blocks
        const thoughtRegex = /<thought>([\s\S]*?)<\/thought>/g;
        let match;
        while ((match = thoughtRegex.exec(responseMessage.content)) !== null) {
          onThought?.(match[1].trim());
        }

        // Clean out thoughts for final content output
        const cleanContent = responseMessage.content.replace(/<thought>[\s\S]*?<\/thought>/g, '').trim();
        if (cleanContent) {
          onContent?.(cleanContent);
        }
      }

      // Handle tool calls iteratively
      if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
        for (const toolCall of responseMessage.tool_calls) {
          const functionName = toolCall.function.name;
          let functionArgs = {};
          
          try {
             functionArgs = JSON.parse(toolCall.function.arguments);
          } catch (e) {
             console.error("Tool argument JSON parse error", e);
          }

          onToolCall?.({ tool: functionName, args: functionArgs, status: 'calling' });

          const toolResult = await executeCRMTool(functionName, functionArgs, crmData);
          
          onToolCall?.({ tool: functionName, args: functionArgs, status: 'complete', result: toolResult });

          messages.push({
            tool_call_id: toolCall.id,
            role: "tool",
            name: functionName,
            content: JSON.stringify(toolResult),
          });
        }
      } else {
        // No tool calls means the agent is finished
        break;
      }
    }

    onComplete?.(fullResponse);
  } catch (error) {
    console.error('Agent OpenAI Wrapper Error:', error);
    onError?.(error.message || 'An error occurred while running the agent.');
  }
}
