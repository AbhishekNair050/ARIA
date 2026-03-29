# ARIA - AI Revenue Intelligence Agent

**Live Demo**: [https://aria-mauve.vercel.app/](https://aria-mauve.vercel.app/)

ARIA is an AI-powered sales intelligence platform that helps revenue teams identify at-risk deals, generate personalized outreach sequences, and surface actionable insights from CRM data in real-time.

## What it does

- **Deal Intelligence**: Computes risk scores using a weighted formula based on days silent, competitor mentions, support tickets, and engagement signals. Generates recovery playbooks for at-risk deals.
- **Prospecting Agent**: Researches target accounts and generates dual-track email sequences (executive and technical) using real CRM data and web search.
- **Revenue Retention**: Analyzes churn signals across the pipeline and prioritizes accounts by revenue impact.
- **Competitive Intelligence**: Builds battlecards with feature comparisons, pricing intel, and objection handling scripts.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Frontend                           │
│  (Vite + Tailwind + Framer Motion + Recharts)                  │
├─────────────────────────────────────────────────────────────────┤
│                      Agent Orchestration                        │
│  CRM Tools → OpenAI Function Calling → Response Streaming      │
├─────────────────────────────────────────────────────────────────┤
│                    GitHub Models API                            │
│               (GPT-4o via Azure endpoint)                       │
└─────────────────────────────────────────────────────────────────┘
```

The system uses OpenAI-compatible function calling to query a local CRM database. Agents receive tool definitions (queryAccounts, queryDeals, querySignals, computeRiskIndex, etc.) and autonomously decide which tools to invoke based on the user's request.

## Tech Stack

- React 18 + Vite
- Tailwind CSS with dark mode
- Framer Motion for animations
- Recharts for data visualization
- OpenAI SDK (pointed at GitHub Models endpoint)
- PapaParse for CSV import

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your GitHub token:
   ```
   VITE_GITHUB_TOKEN=your_github_pat_here
   ```
   The token needs access to GitHub Models (models.inference.ai.azure.com).

4. Run the development server:
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── components/
│   ├── ActionWorkspace.jsx    # Agent output display
│   ├── AnalyticsDashboard.jsx # Charts and KPIs
│   ├── CommandCenter.jsx      # AI chat interface
│   ├── DataImporter.jsx       # CSV import modal
│   ├── PipelineRadar.jsx      # Deal list with filters
│   ├── ReasoningConsole.jsx   # Agent execution logs
│   └── UIComponents.jsx       # Shared UI primitives
├── context/
│   ├── CRMProvider.jsx        # CRM data state
│   └── ThemeContext.jsx       # Dark mode state
├── services/
│   └── geminiService.js       # Agent definitions + tool execution
├── data/
│   └── mockDatabase.json      # Sample CRM data
└── App.jsx                    # Main layout + routing
```

## CRM Tools

The AI agents have access to:

| Tool | Description |
|------|-------------|
| `queryAccounts` | Filter accounts by industry, size, or name |
| `queryDeals` | Query deals by stage, risk level, or account |
| `queryContacts` | Get contacts for a specific account |
| `querySignals` | Fetch activity signals (usage drops, tickets, engagement) |
| `computeRiskIndex` | Calculate deal risk using weighted formula |
| `getDealContext` | Get complete context for a deal |
| `searchWeb` | Real-time web search via Wikipedia API |

## Risk Index Formula

```
RiskIndex = (Days Silent × 5) + (Competitor Mentions × 20) + (P1 Tickets × 15) - (Positive Engagements × 10)
```

Deals scoring above 50 are flagged as high-risk and trigger recovery playbook generation.

## License

MIT

---

**Team AP_Warriors** | ET GenAI Hackathon 2026  
Abhishek Nair and Priyanshi Furiya
