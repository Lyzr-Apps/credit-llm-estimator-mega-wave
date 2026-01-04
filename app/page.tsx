'use client'

import { useState, useMemo } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Download,
  RefreshCw,
  Loader2,
  Info,
  ChevronDown,
  Plus,
  Minus,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const AGENT_ID = '695ac0e3457887dd859fa027'

interface Architecture {
  pattern: string
  agents_count: number
  reasoning: string
}

interface Components {
  agents: number
  knowledge_bases: number
  rai_instances: number
  tools: string[]
  memory_enabled: boolean
}

interface TokenEstimation {
  input_tokens_per_session: number
  output_tokens_per_session: number
  reasoning: string
}

interface SetupCosts {
  agents: number
  knowledge_bases: number
  rai: number
  tools: number
  memory: number
  total_setup: number
}

interface PerSessionCosts {
  model_used: string
  input_cost: number
  output_cost: number
  total_per_session: number
}

interface MonthlyProjection {
  monthly_sessions: number
  total_monthly_cost: number
  breakdown: string
}

interface CostBreakdown {
  setup_costs: SetupCosts
  per_session_costs: PerSessionCosts
  monthly_projection: MonthlyProjection
}

interface AgentResult {
  architecture: Architecture
  components: Components
  token_estimation: TokenEstimation
  cost_breakdown: CostBreakdown
  recommendations: string
}

interface AgentResponse {
  status: string
  result: AgentResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

const MODEL_COSTS: Record<string, { input: number; output: number }> = {
  'GPT-5': { input: 0.003, output: 0.006 },
  'GPT-5-Mini': { input: 0.00015, output: 0.0006 },
  'GPT-5-Nano': { input: 0.00005, output: 0.0002 },
}

function ArchitectureDiagram({
  architecture,
}: {
  architecture: Architecture | null
}) {
  if (!architecture) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400">
        <p>Architecture diagram will appear here</p>
      </div>
    )
  }

  const pattern = architecture.pattern

  if (pattern === 'Single Agent') {
    return (
      <svg className="w-full h-48" viewBox="0 0 400 150">
        <rect
          x="50"
          y="50"
          width="120"
          height="60"
          fill="#3b82f6"
          stroke="#1e40af"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="110"
          y="85"
          textAnchor="middle"
          fill="white"
          fontSize="14"
          fontWeight="bold"
        >
          Single Agent
        </text>

        <line
          x1="170"
          y1="80"
          x2="230"
          y2="80"
          stroke="#3b82f6"
          strokeWidth="2"
          markerEnd="url(#arrowhead)"
        />

        <rect
          x="230"
          y="50"
          width="120"
          height="60"
          fill="#10b981"
          stroke="#047857"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="290"
          y="85"
          textAnchor="middle"
          fill="white"
          fontSize="14"
          fontWeight="bold"
        >
          Output
        </text>

        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
          </marker>
        </defs>
      </svg>
    )
  }

  if (pattern === 'Manager + Sub-agents') {
    return (
      <svg className="w-full h-48" viewBox="0 0 400 200">
        <rect
          x="150"
          y="10"
          width="100"
          height="50"
          fill="#3b82f6"
          stroke="#1e40af"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="200"
          y="40"
          textAnchor="middle"
          fill="white"
          fontSize="13"
          fontWeight="bold"
        >
          Manager
        </text>

        <line x1="170" y1="60" x2="120" y2="110" stroke="#3b82f6" strokeWidth="2" />
        <line x1="200" y1="60" x2="200" y2="110" stroke="#3b82f6" strokeWidth="2" />
        <line x1="230" y1="60" x2="280" y2="110" stroke="#3b82f6" strokeWidth="2" />

        <rect
          x="70"
          y="110"
          width="100"
          height="50"
          fill="#6366f1"
          stroke="#4f46e5"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="120"
          y="140"
          textAnchor="middle"
          fill="white"
          fontSize="12"
          fontWeight="bold"
        >
          Sub-Agent 1
        </text>

        <rect
          x="150"
          y="110"
          width="100"
          height="50"
          fill="#6366f1"
          stroke="#4f46e5"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="200"
          y="140"
          textAnchor="middle"
          fill="white"
          fontSize="12"
          fontWeight="bold"
        >
          Sub-Agent 2
        </text>

        <rect
          x="230"
          y="110"
          width="100"
          height="50"
          fill="#6366f1"
          stroke="#4f46e5"
          strokeWidth="2"
          rx="4"
        />
        <text
          x="280"
          y="140"
          textAnchor="middle"
          fill="white"
          fontSize="12"
          fontWeight="bold"
        >
          Sub-Agent 3
        </text>
      </svg>
    )
  }

  return (
    <svg className="w-full h-48" viewBox="0 0 400 200">
      {[
        { x: 50, y: 30 },
        { x: 150, y: 30 },
        { x: 250, y: 30 },
        { x: 100, y: 110 },
        { x: 200, y: 110 },
        { x: 300, y: 110 },
      ].map((pos, i) => (
        <g key={i}>
          <circle cx={pos.x} cy={pos.y} r="25" fill="#3b82f6" stroke="#1e40af" strokeWidth="2" />
          <text
            x={pos.x}
            y={pos.y + 5}
            textAnchor="middle"
            fill="white"
            fontSize="11"
            fontWeight="bold"
          >
            Agent
          </text>
          {i < 3 && (
            <>
              <line
                x1={pos.x}
                y1={pos.y + 25}
                x2={100 + i * 100}
                y2="85"
                stroke="#3b82f6"
                strokeWidth="1"
              />
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

function ComponentsBreakdown({ components }: { components: Components | null }) {
  if (!components) return null

  const componentsList = [
    { label: 'Agents', value: components.agents, cost: 2.0 },
    { label: 'Knowledge Bases', value: components.knowledge_bases, cost: 5.0 },
    {
      label: 'RAI Instances',
      value: components.rai_instances,
      cost: 3.0,
    },
    { label: 'Tools', value: components.tools.length, cost: 1.5 },
    {
      label: 'Memory',
      value: components.memory_enabled ? 1 : 0,
      cost: 2.0,
    },
  ]

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent border-gray-700">
          <TableHead className="text-gray-300">Component</TableHead>
          <TableHead className="text-gray-300 text-right">Quantity</TableHead>
          <TableHead className="text-gray-300 text-right">Unit Cost</TableHead>
          <TableHead className="text-gray-300 text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {componentsList.map((item) => (
          <TableRow key={item.label} className="border-gray-700 hover:bg-gray-800">
            <TableCell className="text-gray-200">{item.label}</TableCell>
            <TableCell className="text-right text-gray-300">{item.value}</TableCell>
            <TableCell className="text-right text-gray-400">
              ${item.cost.toFixed(2)}
            </TableCell>
            <TableCell className="text-right font-semibold text-blue-400">
              ${(item.value * item.cost).toFixed(2)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function CostSummary({
  costBreakdown,
  sessions,
}: {
  costBreakdown: CostBreakdown | null
  sessions: number
}) {
  if (!costBreakdown) return null

  const {
    setup_costs,
    per_session_costs,
    monthly_projection,
  } = costBreakdown

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-gray-700 bg-gray-800">
          <CardContent className="pt-6">
            <p className="text-sm text-gray-400 mb-2">Setup Costs</p>
            <p className="text-3xl font-bold text-white">
              ${setup_costs.total_setup.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 mt-2">One-time investment</p>
          </CardContent>
        </Card>

        <Card className="border-gray-700 bg-gray-800">
          <CardContent className="pt-6">
            <p className="text-sm text-gray-400 mb-2">Per-Session Cost</p>
            <p className="text-3xl font-bold text-white">
              ${per_session_costs.total_per_session.toFixed(5)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {per_session_costs.model_used}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-700 bg-blue-900/30 border-blue-700">
          <CardContent className="pt-6">
            <p className="text-sm text-gray-400 mb-2">Monthly Projection</p>
            <p className="text-3xl font-bold text-blue-400">
              ${monthly_projection.total_monthly_cost.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500 mt-2">{sessions.toLocaleString()} sessions</p>
          </CardContent>
        </Card>
      </div>

      <Collapsible defaultOpen className="border border-gray-700 rounded-lg">
        <CollapsibleTrigger className="w-full p-4 flex justify-between items-center hover:bg-gray-800 transition">
          <span className="font-semibold text-gray-200">Setup Cost Breakdown</span>
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-2 border-t border-gray-700 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Agents</span>
              <span className="text-gray-300">
                ${setup_costs.agents.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Knowledge Bases</span>
              <span className="text-gray-300">
                ${setup_costs.knowledge_bases.toFixed(2)}
              </span>
            </div>
            {setup_costs.rai > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">RAI Instances</span>
                <span className="text-gray-300">${setup_costs.rai.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Tools</span>
              <span className="text-gray-300">
                ${setup_costs.tools.toFixed(2)}
              </span>
            </div>
            {setup_costs.memory > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Memory</span>
                <span className="text-gray-300">
                  ${setup_costs.memory.toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible className="border border-gray-700 rounded-lg">
        <CollapsibleTrigger className="w-full p-4 flex justify-between items-center hover:bg-gray-800 transition">
          <span className="font-semibold text-gray-200">Monthly Breakdown</span>
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="px-4 pb-4 border-t border-gray-700 pt-4">
            <p className="text-sm text-gray-400 whitespace-pre-wrap">
              {monthly_projection.breakdown}
            </p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

export default function HomePage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [monthlySessions, setMonthlySessions] = useState([1000])
  const [queriesPerSession, setQueriesPerSession] = useState(5)
  const [modelPreference, setModelPreference] = useState('GPT-5-Mini')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<AgentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const charCount = problemStatement.length
  const isValid = charCount >= 20
  const sessions = monthlySessions[0]

  const handleCalculate = async () => {
    setLoading(true)
    setError(null)

    try {
      const message = `Problem Statement: ${problemStatement}\n\nUsage Parameters:\n- Monthly Sessions: ${sessions}\n- Avg Queries per Session: ${queriesPerSession}\n- Model Preference: ${modelPreference}`

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          agent_id: AGENT_ID,
        }),
      })

      const data = await res.json()

      if (data.success && data.response) {
        setResponse(data.response)
      } else {
        setError(data.error || 'Failed to calculate costs')
      }
    } catch (err) {
      setError('Network error: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement('')
    setMonthlySessions([1000])
    setQueriesPerSession(5)
    setModelPreference('GPT-5-Mini')
    setResponse(null)
    setError(null)
  }

  const handleExport = () => {
    if (!response?.result) return

    const result = response.result
    const setupCost = result.cost_breakdown.setup_costs.total_setup
    const perSessionCost = result.cost_breakdown.per_session_costs.total_per_session
    const monthlyCost = result.cost_breakdown.monthly_projection.total_monthly_cost

    const exportText = `Lyzr Credit Cost Calculator - Estimate
=====================================

Problem Statement:
${problemStatement}

Architecture: ${result.architecture.pattern}
Components: ${result.components.agents} Agent(s), ${result.components.knowledge_bases} Knowledge Base(s)

Setup Cost: $${setupCost.toFixed(2)}
Per-Session Cost: $${perSessionCost.toFixed(5)}
Monthly Projection (${sessions} sessions): $${monthlyCost.toFixed(2)}

Token Estimation:
- Input: ${result.token_estimation.input_tokens_per_session} tokens/session
- Output: ${result.token_estimation.output_tokens_per_session} tokens/session

Recommendations:
${result.recommendations}

Generated: ${new Date().toISOString()}
`

    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(exportText)
    )
    element.setAttribute(
      'download',
      `lyzr-cost-estimate-${Date.now()}.txt`
    )
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="min-h-screen bg-[#1a1f36] text-white p-6">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent mb-2">
          Lyzr Credit Cost Calculator
        </h1>
        <p className="text-gray-400">
          Estimate architecture costs and token usage for your AI solution
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-7xl mx-auto">
        {/* Left Panel - Input Section (40% on lg) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Problem Statement Card */}
          <Card className="border-gray-700 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-white">Problem Statement</CardTitle>
              <CardDescription className="text-gray-400">
                Describe your use case
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Describe your use case... e.g., 'AI assistant that answers questions from company documentation and creates support tickets'"
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                rows={6}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              />
              <div className="flex justify-between items-center">
                <p
                  className={cn(
                    'text-sm',
                    charCount < 20 ? 'text-red-400' : 'text-green-400'
                  )}
                >
                  {charCount} / 20 characters (min)
                </p>
                {charCount < 20 && (
                  <Badge variant="outline" className="border-red-600 text-red-400">
                    Minimum required
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Usage Parameters Card */}
          <Card className="border-gray-700 bg-gray-900">
            <CardHeader>
              <CardTitle className="text-white">Usage Parameters</CardTitle>
              <CardDescription className="text-gray-400">
                Configure your usage metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Monthly Sessions Slider */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label className="text-gray-300">Monthly Sessions</Label>
                  <span className="text-xl font-bold text-blue-400">
                    {sessions.toLocaleString()}
                  </span>
                </div>
                <Slider
                  value={monthlySessions}
                  onValueChange={setMonthlySessions}
                  min={100}
                  max={10000}
                  step={100}
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-2">Range: 100 - 10,000</p>
              </div>

              {/* Avg Queries per Session */}
              <div>
                <Label className="text-gray-300 block mb-3">
                  Avg Queries per Session
                </Label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-700 hover:bg-gray-800"
                    onClick={() =>
                      setQueriesPerSession(Math.max(1, queriesPerSession - 1))
                    }
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    value={queriesPerSession}
                    onChange={(e) =>
                      setQueriesPerSession(
                        Math.min(50, Math.max(1, parseInt(e.target.value) || 1))
                      )
                    }
                    min="1"
                    max="50"
                    className="bg-gray-800 border-gray-700 text-center text-white w-24"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-700 hover:bg-gray-800"
                    onClick={() =>
                      setQueriesPerSession(Math.min(50, queriesPerSession + 1))
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Range: 1 - 50</p>
              </div>

              {/* Model Preference */}
              <div>
                <Label htmlFor="model" className="text-gray-300 block mb-3">
                  Model Preference
                </Label>
                <Select value={modelPreference} onValueChange={setModelPreference}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="GPT-5">GPT-5</SelectItem>
                    <SelectItem value="GPT-5-Mini">GPT-5-Mini</SelectItem>
                    <SelectItem value="GPT-5-Nano">GPT-5-Nano</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-2">
                  Selected: {modelPreference}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Calculate Button */}
          <Button
            onClick={handleCalculate}
            disabled={!isValid || loading}
            className={cn(
              'w-full h-12 text-base font-semibold',
              isValid
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            )}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Calculating...
              </>
            ) : (
              'Calculate Costs'
            )}
          </Button>

          {error && (
            <Card className="border-red-700 bg-red-900/20">
              <CardContent className="pt-6">
                <p className="text-sm text-red-400">{error}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Results Section (60% on lg) */}
        <div className="lg:col-span-3 space-y-6">
          {!response ? (
            <Card className="border-gray-700 bg-gray-900">
              <CardContent className="pt-12 pb-12 text-center">
                <Info className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">
                  Enter your problem statement and click "Calculate Costs" to see results
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Architecture Diagram */}
              <Card className="border-gray-700 bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-white">Architecture Pattern</CardTitle>
                  <CardDescription className="text-gray-400">
                    {response.result.architecture.pattern}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ArchitectureDiagram
                    architecture={response.result.architecture}
                  />
                  <p className="text-sm text-gray-400 mt-4">
                    {response.result.architecture.reasoning}
                  </p>
                </CardContent>
              </Card>

              {/* Components Table */}
              <Card className="border-gray-700 bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-white">Components Breakdown</CardTitle>
                  <CardDescription className="text-gray-400">
                    Required infrastructure components
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ComponentsBreakdown components={response.result.components} />
                </CardContent>
              </Card>

              {/* Token Estimation */}
              <Card className="border-gray-700 bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-white">Token Estimation</CardTitle>
                  <CardDescription className="text-gray-400">
                    Per-session token usage
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">Input Tokens</p>
                      <p className="text-2xl font-bold text-white">
                        {response.result.token_estimation.input_tokens_per_session}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">per session</p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">Output Tokens</p>
                      <p className="text-2xl font-bold text-white">
                        {response.result.token_estimation.output_tokens_per_session}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">per session</p>
                    </div>
                  </div>
                  <Separator className="bg-gray-700" />
                  <p className="text-sm text-gray-400">
                    {response.result.token_estimation.reasoning}
                  </p>
                </CardContent>
              </Card>

              {/* Cost Summary */}
              <Card className="border-gray-700 bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-white">Cost Summary</CardTitle>
                  <CardDescription className="text-gray-400">
                    Complete cost breakdown
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <CostSummary
                    costBreakdown={response.result.cost_breakdown}
                    sessions={sessions}
                  />
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="border-gray-700 bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-white">Recommendations</CardTitle>
                  <CardDescription className="text-gray-400">
                    Optimization suggestions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300 leading-relaxed">
                    {response.result.recommendations}
                  </p>
                </CardContent>
              </Card>

              {/* Export and Reset Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="flex-1 border-gray-700 hover:bg-gray-800 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Estimate
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  className="flex-1 border-gray-700 hover:bg-gray-800 text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
