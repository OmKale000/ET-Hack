import crypto from "crypto";

export function generateHash(data: string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

export const CAUSAL_CHAINS = [
  {
    id: "cc-001",
    title: "Vendor X Delivery Lag → SLA Breach → Q3 Penalty",
    severity: "critical",
    financialImpact: 340000,
    timeToImpact: "18 days",
    confidence: 0.94,
    domain: "Procurement → Logistics → SLA",
    status: "active",
    detectedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    hopCount: 4,
    rootCause: "Vendor X invoice processing delay causing cascading delivery failures",
  },
  {
    id: "cc-002",
    title: "Cloud Deployment Cadence → 34% Overspend",
    severity: "high",
    financialImpact: 225900,
    timeToImpact: "45 days",
    confidence: 0.87,
    domain: "Engineering → FinOps → Cloud",
    status: "active",
    detectedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    hopCount: 3,
    rootCause: "Team X deployment cadence driving emergency re-provisioning",
  },
  {
    id: "cc-003",
    title: "Procurement Duplicate → Cash Flow Risk",
    severity: "high",
    financialImpact: 87500,
    timeToImpact: "30 days",
    confidence: 0.91,
    domain: "Procurement → Finance",
    status: "monitoring",
    detectedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    hopCount: 2,
    rootCause: "Duplicate invoice approval workflow in procurement ERP",
  },
  {
    id: "cc-004",
    title: "SLA Score Deterioration → Contract Renegotiation Risk",
    severity: "medium",
    financialImpact: 140000,
    timeToImpact: "60 days",
    confidence: 0.78,
    domain: "Operations → Legal → Finance",
    status: "monitoring",
    detectedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    hopCount: 3,
    rootCause: "Cumulative SLA score decline triggering penalty clauses",
  },
  {
    id: "cc-005",
    title: "FinOps Close Cycle Delay → Reporting Gap",
    severity: "medium",
    financialImpact: 45000,
    timeToImpact: "7 days",
    confidence: 0.82,
    domain: "Finance → Operations",
    status: "active",
    detectedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    hopCount: 2,
    rootCause: "Manual variance analysis creating 15-day close cycle backlog",
  },
  {
    id: "cc-006",
    title: "Warehouse Overtime → Emergency Logistics Costs",
    severity: "medium",
    financialImpact: 62000,
    timeToImpact: "12 days",
    confidence: 0.85,
    domain: "Operations → Logistics",
    status: "resolved",
    detectedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    hopCount: 3,
    rootCause: "Unplanned warehouse overtime caused by shipment rerouting",
  },
];

export const CAUSAL_CHAIN_NODES: Record<string, Array<{
  id: string; label: string; type: string; domain: string;
  severity: string; confidence: number; value: string;
  timestamp: string; isAnomaly: boolean;
}>> = {
  "cc-001": [
    { id: "n1", label: "Vendor X Invoice", type: "trigger", domain: "Procurement", severity: "critical", confidence: 0.97, value: "Payment 34 days late", timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n2", label: "Warehouse Stock Depletion", type: "intermediate", domain: "Operations", severity: "high", confidence: 0.93, value: "Stock -67% below threshold", timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n3", label: "Order Batch 7 Delay", type: "intermediate", domain: "Logistics", severity: "critical", confidence: 0.91, value: "12 orders 8 days late", timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n4", label: "SLA Threshold Breach", type: "intermediate", domain: "SLA", severity: "critical", confidence: 0.94, value: "SLA score: 34/100", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n5", label: "$340K SLA Penalty", type: "financial", domain: "Finance", severity: "critical", confidence: 0.94, value: "$340,000 in 18 days", timestamp: new Date().toISOString(), isAnomaly: false },
  ],
  "cc-002": [
    { id: "n1", label: "Team X Deploy Surge", type: "trigger", domain: "Engineering", severity: "high", confidence: 0.89, value: "47 deploys in 72 hours", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n2", label: "Emergency Re-provisioning", type: "intermediate", domain: "Cloud", severity: "high", confidence: 0.87, value: "3x baseline compute", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), isAnomaly: true },
    { id: "n3", label: "Cloud Spend Spike 34%", type: "financial", domain: "FinOps", severity: "high", confidence: 0.87, value: "+$225,900/month", timestamp: new Date().toISOString(), isAnomaly: false },
  ],
};

export const CAUSAL_CHAIN_EDGES: Record<string, Array<{
  id: string; source: string; target: string; label: string;
  strength: number; causality: string;
}>> = {
  "cc-001": [
    { id: "e1", source: "n1", target: "n2", label: "caused", strength: 0.94, causality: "direct" },
    { id: "e2", source: "n2", target: "n3", label: "triggered", strength: 0.91, causality: "direct" },
    { id: "e3", source: "n3", target: "n4", label: "breached", strength: 0.94, causality: "direct" },
    { id: "e4", source: "n4", target: "n5", label: "activates", strength: 0.94, causality: "direct" },
  ],
  "cc-002": [
    { id: "e1", source: "n1", target: "n2", label: "caused", strength: 0.87, causality: "direct" },
    { id: "e2", source: "n2", target: "n3", label: "drives", strength: 0.87, causality: "direct" },
  ],
};

export const INTERVENTION_OPTIONS: Record<string, Array<{
  id: string; action: string; estimatedSavings: number;
  confidence: number; riskLevel: string; timeToEffect: string;
  requiresApproval: boolean;
}>> = {
  "cc-001": [
    { id: "i1", action: "Emergency vendor payment acceleration + alternate sourcing activation", estimatedSavings: 280000, confidence: 0.89, riskLevel: "medium", timeToEffect: "72 hours", requiresApproval: true },
    { id: "i2", action: "SLA penalty clause renegotiation with documented causality evidence", estimatedSavings: 180000, confidence: 0.76, riskLevel: "high", timeToEffect: "7 days", requiresApproval: true },
    { id: "i3", action: "Emergency fulfillment rerouting via secondary warehouse", estimatedSavings: 95000, confidence: 0.91, riskLevel: "low", timeToEffect: "24 hours", requiresApproval: false },
  ],
  "cc-002": [
    { id: "i1", action: "Auto-scale policy tightening with deployment rate limits", estimatedSavings: 145000, confidence: 0.85, riskLevel: "low", timeToEffect: "4 hours", requiresApproval: false },
    { id: "i2", action: "Reserved instance procurement for baseline compute", estimatedSavings: 89000, confidence: 0.92, riskLevel: "low", timeToEffect: "24 hours", requiresApproval: false },
  ],
};

export const GRAPH_NODES = [
  { id: "v-001", label: "Vendor X (LogiCorp)", type: "vendor", value: 180000, isAnomaly: true, anomalyScore: 0.94, group: 1, metadata: { slaScore: 34, invoiceDaysLate: 34, contractExpiry: "2025-06-30" } },
  { id: "v-002", label: "Vendor Y (SupplyNet)", type: "vendor", value: 92000, isAnomaly: false, anomalyScore: 0.12, group: 1, metadata: { slaScore: 87, invoiceDaysLate: 2, contractExpiry: "2025-12-15" } },
  { id: "v-003", label: "Vendor Z (TechParts)", type: "vendor", value: 74000, isAnomaly: true, anomalyScore: 0.71, group: 1, metadata: { slaScore: 58, invoiceDaysLate: 18, contractExpiry: "2025-04-01" } },
  { id: "c-001", label: "Contract #LC-2024-089", type: "contract", value: 340000, isAnomaly: true, anomalyScore: 0.89, group: 2, metadata: { value: 340000, terms: "SLA-90", penaltyClause: true } },
  { id: "c-002", label: "Contract #SN-2024-034", type: "contract", value: 92000, isAnomaly: false, anomalyScore: 0.05, group: 2, metadata: { value: 92000, terms: "NET-30", penaltyClause: false } },
  { id: "c-003", label: "Contract #TP-2023-127", type: "contract", value: 74000, isAnomaly: true, anomalyScore: 0.68, group: 2, metadata: { value: 74000, terms: "SLA-80", penaltyClause: true } },
  { id: "i-001", label: "Invoice #INV-4521", type: "invoice", value: 45000, isAnomaly: true, anomalyScore: 0.92, group: 3, metadata: { amount: 45000, daysOverdue: 34, status: "overdue" } },
  { id: "i-002", label: "Invoice #INV-4522", type: "invoice", value: 28000, isAnomaly: true, anomalyScore: 0.78, group: 3, metadata: { amount: 28000, daysOverdue: 18, status: "duplicate" } },
  { id: "i-003", label: "Invoice #INV-4523", type: "invoice", value: 19000, isAnomaly: false, anomalyScore: 0.08, group: 3, metadata: { amount: 19000, daysOverdue: 0, status: "paid" } },
  { id: "s-001", label: "SLA: Order Fulfillment", type: "sla", value: 34, isAnomaly: true, anomalyScore: 0.96, group: 4, metadata: { score: 34, threshold: 80, breachRisk: "imminent" } },
  { id: "s-002", label: "SLA: Delivery Time", type: "sla", value: 72, isAnomaly: false, anomalyScore: 0.23, group: 4, metadata: { score: 72, threshold: 80, breachRisk: "low" } },
  { id: "s-003", label: "SLA: Quality Compliance", type: "sla", value: 91, isAnomaly: false, anomalyScore: 0.04, group: 4, metadata: { score: 91, threshold: 85, breachRisk: "none" } },
  { id: "cl-001", label: "AWS us-east-1 Cluster", type: "cloud", value: 125000, isAnomaly: true, anomalyScore: 0.83, group: 5, metadata: { monthlySpend: 125000, baseline: 93000, overage: 34 } },
  { id: "cl-002", label: "GCP BigQuery", type: "cloud", value: 42000, isAnomaly: false, anomalyScore: 0.11, group: 5, metadata: { monthlySpend: 42000, baseline: 40000, overage: 5 } },
  { id: "cc-001", label: "Engineering Cost Center", type: "costcenter", value: 890000, isAnomaly: true, anomalyScore: 0.62, group: 6, metadata: { budget: 800000, actual: 890000, variance: 11.25 } },
  { id: "cc-002", label: "Operations Cost Center", type: "costcenter", value: 450000, isAnomaly: false, anomalyScore: 0.14, group: 6, metadata: { budget: 460000, actual: 450000, variance: -2.17 } },
  { id: "d-001", label: "Procurement Dept", type: "department", value: 1200000, isAnomaly: false, anomalyScore: 0.18, group: 7, metadata: {} },
  { id: "d-002", label: "Operations Dept", type: "department", value: 2100000, isAnomaly: false, anomalyScore: 0.09, group: 7, metadata: {} },
];

export const GRAPH_LINKS = [
  { source: "v-001", target: "c-001", type: "governs", weight: 0.95, isAnomalous: true },
  { source: "v-001", target: "i-001", type: "generates", weight: 0.92, isAnomalous: true },
  { source: "v-001", target: "s-001", type: "affects", weight: 0.94, isAnomalous: true },
  { source: "v-002", target: "c-002", type: "governs", weight: 0.45, isAnomalous: false },
  { source: "v-002", target: "i-003", type: "generates", weight: 0.3, isAnomalous: false },
  { source: "v-003", target: "c-003", type: "governs", weight: 0.71, isAnomalous: true },
  { source: "v-003", target: "i-002", type: "generates", weight: 0.68, isAnomalous: true },
  { source: "c-001", target: "s-001", type: "defines", weight: 0.89, isAnomalous: true },
  { source: "i-001", target: "cc-001", type: "charges", weight: 0.55, isAnomalous: false },
  { source: "i-002", target: "cc-002", type: "charges", weight: 0.43, isAnomalous: false },
  { source: "s-001", target: "d-002", type: "impacts", weight: 0.94, isAnomalous: true },
  { source: "cl-001", target: "cc-001", type: "billed_to", weight: 0.83, isAnomalous: true },
  { source: "cl-002", target: "cc-001", type: "billed_to", weight: 0.35, isAnomalous: false },
  { source: "d-001", target: "v-001", type: "manages", weight: 0.9, isAnomalous: false },
  { source: "d-001", target: "v-002", type: "manages", weight: 0.6, isAnomalous: false },
];

export const ANOMALY_CLUSTERS = [
  { id: "ac-001", title: "Vendor X Cascading Risk Cluster", nodeIds: ["v-001", "c-001", "i-001", "s-001"], severity: "critical", confidence: 0.94, estimatedImpact: 340000, description: "Vendor X shows simultaneous degradation: invoice overdue (+34 days), SLA score critical (34/100), contract penalty clause active. Estimated 18-day impact window." },
  { id: "ac-002", title: "Cloud Cost Anomaly Cluster", nodeIds: ["cl-001", "cc-001"], severity: "high", confidence: 0.83, estimatedImpact: 225900, description: "AWS cluster and Engineering Cost Center both above threshold. 34% cloud overspend correlated with recent deployment surge." },
  { id: "ac-003", title: "Vendor Z Early Warning Cluster", nodeIds: ["v-003", "c-003", "i-002"], severity: "medium", confidence: 0.71, estimatedImpact: 74000, description: "Vendor Z showing early warning signs: duplicate invoice detected, SLA score declining, contract renewal in 30 days." },
];

export const PARLIAMENT_SESSIONS = [
  {
    sessionId: "ps-latest",
    triggeredAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    scenario: "Vendor X delivery lag detected — multi-domain causal chain requires autonomous response",
    status: "completed" as const,
    estimatedTotalSavings: 280000,
    bids: [
      {
        agentId: "agent-spend",
        agentName: "Spend Intelligence",
        agentType: "spend_intelligence" as const,
        finding: "Vendor X invoice #INV-4521 is 34 days overdue, triggering emergency fulfillment costs estimated at $45K/week. Procurement leakage pattern matches 3 prior cases with identical signatures.",
        confidence: 0.92,
        estimatedSavings: 280000,
        estimatedRoi: 4.7,
        riskScore: 0.31,
        recommendedAction: "Activate alternate sourcing protocol with Vendor Y contingency + accelerate payment to Vendor X with penalty waiver negotiation",
        evidence: ["INV-4521: 34 days overdue ($45K)", "Order Batch 7: 12 items delayed", "Historical: 3 similar patterns resolved at avg 89% saving rate", "Vendor Y: 47% capacity available"],
        bidScore: 0.89,
        isWinner: true,
        reasoning: "Highest confidence (0.92) combined with lowest risk score (0.31) and established historical precedent. ROI of 4.7x exceeds parliament threshold of 3.0x.",
      },
      {
        agentId: "agent-sla",
        agentName: "SLA Guard",
        agentType: "sla_guard" as const,
        finding: "SLA score for Order Fulfillment has dropped to 34/100, 18 days from penalty activation threshold. Penalty clause triggers at score < 40 for 21+ consecutive days.",
        confidence: 0.87,
        estimatedSavings: 195000,
        estimatedRoi: 3.2,
        riskScore: 0.58,
        recommendedAction: "Emergency SLA remediation: expedited fulfillment for Batch 7 + legal team engagement for penalty clause renegotiation",
        evidence: ["SLA score: 34/100 (threshold: 40)", "Days until penalty: 18", "Penalty value: $340K", "Legal precedent: 2 successful renegotiations in past 24 months"],
        bidScore: 0.71,
        isWinner: false,
        reasoning: "Strong SLA breach prediction accuracy (0.87) but higher risk score (0.58) due to legal uncertainty. Savings estimate conservative vs. Spend Intelligence bid.",
      },
      {
        agentId: "agent-resource",
        agentName: "Resource Optimizer",
        agentType: "resource_optimizer" as const,
        finding: "AWS us-east-1 cluster running 34% above baseline following deployment surge. Emergency re-provisioning cost: $32K/month marginal. Right-sizing opportunity identified.",
        confidence: 0.84,
        estimatedSavings: 145000,
        estimatedRoi: 2.8,
        riskScore: 0.22,
        recommendedAction: "Implement auto-scaling ceiling + reserved instance commitment for baseline workload",
        evidence: ["Current spend: $125K/month (baseline: $93K)", "Deploy frequency: 47 in 72 hours", "Reserved instance saving: 38% vs on-demand", "Risk: zero downtime auto-scaling migration"],
        bidScore: 0.68,
        isWinner: false,
        reasoning: "Lowest risk score (0.22) but ROI (2.8x) below parliament threshold of 3.0x. Scenario context makes Vendor X intervention higher priority.",
      },
      {
        agentId: "agent-finops",
        agentName: "FinOps Reconciler",
        agentType: "finops_reconciler" as const,
        finding: "Duplicate invoice #INV-4522 detected in procurement ERP. $28K double-payment risk. Manual reconciliation queue has 847 unreviewed items from the past 30 days.",
        confidence: 0.95,
        estimatedSavings: 87500,
        estimatedRoi: 1.9,
        riskScore: 0.09,
        recommendedAction: "Block INV-4522 payment + automated reconciliation sweep of 847 backlog items",
        evidence: ["INV-4522: $28K duplicate flag (confidence: 0.95)", "Backlog: 847 unreviewed invoices", "Historical duplicate rate: 3.2% of procurement spend", "Automated sweep success rate: 99.1%"],
        bidScore: 0.61,
        isWinner: false,
        reasoning: "Highest confidence score (0.95) and minimal risk (0.09) but lowest ROI (1.9x). Recommend parallel execution rather than primary focus given Vendor X urgency.",
      },
    ],
  },
];

export const LEDGER_ENTRIES = [
  { id: "le-001", timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Vendor Renegotiation", domain: "Procurement", description: "Emergency contract renegotiation with Vendor K after delivery lag detection", causalChain: "Vendor K lag → SLA risk → $180K exposure", agentName: "Spend Intelligence", predictedSavings: 165000, actualSavings: 178000, delta: 13000, accuracy: 107.9, status: "confirmed" as const, hash: "", riskLevel: "medium" as const, approvedBy: "CFO - Sarah Chen" },
  { id: "le-002", timestamp: new Date(Date.now() - 27 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Cloud Right-sizing", domain: "FinOps", description: "Auto-scale policy update reducing emergency provisioning costs", causalChain: "Deploy surge → over-provisioning → $89K/month overage", agentName: "Resource Optimizer", predictedSavings: 89000, actualSavings: 91200, delta: 2200, accuracy: 102.5, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-003", timestamp: new Date(Date.now() - 24 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Duplicate Invoice Block", domain: "Procurement", description: "Blocked duplicate payment INV-3891 and 14 related invoices", causalChain: "Invoice duplication → $28K exposure → 847 backlog", agentName: "FinOps Reconciler", predictedSavings: 28000, actualSavings: 31400, delta: 3400, accuracy: 112.1, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-004", timestamp: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "SLA Remediation", domain: "Operations", description: "Expedited fulfillment rerouting for Order Batch 3 preventing breach", causalChain: "Warehouse delay → SLA threshold → $140K penalty exposure", agentName: "SLA Guard", predictedSavings: 140000, actualSavings: 134000, delta: -6000, accuracy: 95.7, status: "confirmed" as const, hash: "", riskLevel: "medium" as const, approvedBy: "VP Operations" },
  { id: "le-005", timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Reserved Instance", domain: "FinOps", description: "3-year reserved instance commitment for baseline compute workload", causalChain: "On-demand vs reserved pricing delta → $145K/year opportunity", agentName: "Resource Optimizer", predictedSavings: 145000, actualSavings: 149800, delta: 4800, accuracy: 103.3, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-006", timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Vendor Consolidation", domain: "Procurement", description: "Consolidated 3 overlapping vendor contracts reducing redundancy costs", causalChain: "Contract overlap → 8.3% procurement leakage → $62K annual waste", agentName: "Spend Intelligence", predictedSavings: 62000, actualSavings: 58900, delta: -3100, accuracy: 95.0, status: "confirmed" as const, hash: "", riskLevel: "medium" as const, approvedBy: "CFO - Sarah Chen" },
  { id: "le-007", timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Payment Term Optimization", domain: "Procurement", description: "Early payment discount activation across 47 eligible vendor contracts", causalChain: "Payment term mismatch → missed discount window → $38K opportunity", agentName: "FinOps Reconciler", predictedSavings: 38000, actualSavings: 41200, delta: 3200, accuracy: 108.4, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-008", timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "SLA Early Warning", domain: "Operations", description: "Proactive vendor communication preventing SLA breach for Vendor M", causalChain: "SLA score at 67/100 → 14-day trend → $95K penalty exposure", agentName: "SLA Guard", predictedSavings: 95000, actualSavings: 95000, delta: 0, accuracy: 100.0, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-009", timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Cloud Waste Elimination", domain: "FinOps", description: "Terminated 23 idle cloud resources identified through usage pattern analysis", causalChain: "Idle resource detection → 14% utilization rate → $52K monthly waste", agentName: "Resource Optimizer", predictedSavings: 52000, actualSavings: 54100, delta: 2100, accuracy: 104.0, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-010", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "FinOps Close Automation", domain: "Finance", description: "Automated variance analysis reducing close cycle from 22 to 7 days", causalChain: "Manual close process → 15-day cycle → $45K finance team capacity waste", agentName: "FinOps Reconciler", predictedSavings: 45000, actualSavings: 43500, delta: -1500, accuracy: 96.7, status: "confirmed" as const, hash: "", riskLevel: "low" as const, approvedBy: "Auto-approved" },
  { id: "le-011", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Alternate Sourcing", domain: "Procurement", description: "Activated Vendor Y contingency reducing Vendor X dependency exposure", causalChain: "Vendor X single-source risk → delivery failure → $120K exposure", agentName: "Spend Intelligence", predictedSavings: 120000, actualSavings: 118000, delta: -2000, accuracy: 98.3, status: "confirmed" as const, hash: "", riskLevel: "medium" as const, approvedBy: "VP Procurement" },
  { id: "le-012", timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Contract Penalty Prevention", domain: "Legal", description: "Legal team engagement for contract penalty clause renegotiation", causalChain: "SLA breach → penalty clause activation → $180K Q3 exposure", agentName: "SLA Guard", predictedSavings: 180000, actualSavings: 162000, delta: -18000, accuracy: 90.0, status: "confirmed" as const, hash: "", riskLevel: "high" as const, approvedBy: "CFO + Legal" },
  { id: "le-013", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), interventionType: "Spend Pattern Correction", domain: "Procurement", description: "Anomalous spend pattern correction across 12 cost centers", causalChain: "Cross-department spend leak → 3.8% of procurement → $74K annual waste", agentName: "Spend Intelligence", predictedSavings: 74000, actualSavings: 0, delta: 0, accuracy: 0, status: "pending" as const, hash: "", riskLevel: "medium" as const, approvedBy: undefined },
  { id: "le-014", timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), interventionType: "SLA Predictive Alert", domain: "Operations", description: "72-hour early warning triggered for Vendor Z SLA deterioration", causalChain: "Vendor Z score declining → 14-day projection → $74K penalty risk", agentName: "SLA Guard", predictedSavings: 74000, actualSavings: 0, delta: 0, accuracy: 0, status: "predicted" as const, hash: "", riskLevel: "medium" as const, approvedBy: undefined },
  { id: "le-015", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), interventionType: "Vendor X Intervention", domain: "Procurement", description: "Multi-agent intervention for Vendor X cascading failure chain", causalChain: "Vendor X lag → SLA breach → $340K penalty in 18 days", agentName: "Spend Intelligence", predictedSavings: 280000, actualSavings: 0, delta: 0, accuracy: 0, status: "predicted" as const, hash: "", riskLevel: "high" as const, approvedBy: undefined },
];

export const SAVINGS_TREND = [
  { date: "2025-10-01", value: 28000 },
  { date: "2025-10-15", value: 52000 },
  { date: "2025-11-01", value: 89000 },
  { date: "2025-11-15", value: 118000 },
  { date: "2025-12-01", value: 156000 },
  { date: "2025-12-15", value: 189000 },
  { date: "2026-01-01", value: 201000 },
  { date: "2026-01-15", value: 219000 },
  { date: "2026-02-01", value: 231000 },
  { date: "2026-02-15", value: 247340 },
];
