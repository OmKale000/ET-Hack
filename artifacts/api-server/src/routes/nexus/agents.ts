import { Router, type IRouter } from "express";
import { PARLIAMENT_SESSIONS } from "./seed-data.js";
import { generateHash } from "./seed-data.js";

const router: IRouter = Router();

let sessionStore = [...PARLIAMENT_SESSIONS];

router.get("/parliament", (_req, res) => {
  const latest = sessionStore[sessionStore.length - 1];
  if (!latest) {
    res.status(404).json({ error: "No session found" });
    return;
  }
  const winningBid = latest.bids.find((b) => b.isWinner) ?? latest.bids[0];
  res.json({ ...latest, winningBid });
});

router.post("/parliament/run", (req, res) => {
  const { scenarioId, scenario } = req.body as { scenarioId?: string; scenario?: string };
  const scenarioText = scenario || "Multi-domain cost anomaly detected requiring agent parliament intervention";

  const scenarios: Record<string, typeof PARLIAMENT_SESSIONS[number]["bids"]> = {
    "cloud-overspend": [
      { agentId: "agent-resource", agentName: "Resource Optimizer", agentType: "resource_optimizer", finding: "AWS cluster 41% above baseline. Spot instance pricing opportunity identified for non-critical workloads.", confidence: 0.91, estimatedSavings: 167000, estimatedRoi: 3.8, riskScore: 0.18, recommendedAction: "Migrate 60% workload to spot instances with automated fallback", evidence: ["Current: $167K/month", "Spot saving: 72%", "Workload analyzable: 60%"], bidScore: 0.88, isWinner: true, reasoning: "Highest ROI (3.8x) with lowest risk. Spot instance migration has 99.2% success rate in historical data." },
      { agentId: "agent-finops", agentName: "FinOps Reconciler", agentType: "finops_reconciler", finding: "14 unused reserved instances detected. Resale opportunity on AWS marketplace.", confidence: 0.88, estimatedSavings: 89000, estimatedRoi: 2.1, riskScore: 0.12, recommendedAction: "List unused reserved instances on AWS marketplace", evidence: ["14 idle RIs", "Marketplace resale: ~62% residual value"], bidScore: 0.71, isWinner: false, reasoning: "Low risk but ROI below threshold. Recommend as complementary action." },
      { agentId: "agent-spend", agentName: "Spend Intelligence", agentType: "spend_intelligence", finding: "Cloud spend anomaly correlates with developer test environments left running.", confidence: 0.84, estimatedSavings: 52000, estimatedRoi: 1.9, riskScore: 0.08, recommendedAction: "Auto-shutdown policy for non-production environments outside business hours", evidence: ["34 test envs running 24/7", "Average: 16 hours/day unused"], bidScore: 0.64, isWinner: false, reasoning: "Complementary to primary action but lower ROI." },
      { agentId: "agent-sla", agentName: "SLA Guard", agentType: "sla_guard", finding: "No SLA risk factors detected in current cloud configuration. Recommends caution on spot instance migration.", confidence: 0.72, estimatedSavings: 0, estimatedRoi: 0, riskScore: 0.45, recommendedAction: "Maintain SLA buffers during spot instance migration", evidence: ["SLA: 94/100 (healthy)", "Spot interruption risk: 3.2%"], bidScore: 0.28, isWinner: false, reasoning: "Advisory bid only. No cost intervention recommended from SLA perspective." },
    ],
    "vendor-risk": [
      { agentId: "agent-spend", agentName: "Spend Intelligence", agentType: "spend_intelligence", finding: "Vendor Z contract renewal in 30 days with deteriorating SLA metrics. Negotiation window opens now.", confidence: 0.89, estimatedSavings: 120000, estimatedRoi: 4.1, riskScore: 0.29, recommendedAction: "Immediate renegotiation engagement with Vendor Z + prepare Vendor W as backup", evidence: ["Contract value: $74K", "SLA score: 58/100 (declining)", "Renewal leverage: strong"], bidScore: 0.85, isWinner: true, reasoning: "Highest confidence with strong ROI and defined action window." },
      { agentId: "agent-sla", agentName: "SLA Guard", agentType: "sla_guard", finding: "Vendor Z SLA score at 58/100 and declining 4.2 points/week. Projected breach in 19 days.", confidence: 0.92, estimatedSavings: 74000, estimatedRoi: 2.8, riskScore: 0.41, recommendedAction: "Issue formal SLA improvement notice and activate contingency sourcing", evidence: ["Current score: 58/100", "Decline rate: -4.2/week", "Days to breach: 19"], bidScore: 0.74, isWinner: false, reasoning: "High confidence but legal risk of formal notice higher than renegotiation approach." },
      { agentId: "agent-finops", agentName: "FinOps Reconciler", agentType: "finops_reconciler", finding: "Vendor Z duplicate invoice pattern: INV-4522 shows matching amount to INV-4507 from 18 days ago.", confidence: 0.95, estimatedSavings: 28000, estimatedRoi: 1.7, riskScore: 0.06, recommendedAction: "Block INV-4522 pending reconciliation review", evidence: ["INV-4522 = INV-4507 (confidence: 0.95)", "Amount: $28K"], bidScore: 0.62, isWinner: false, reasoning: "Parallel action recommended. Low risk, immediate value." },
      { agentId: "agent-resource", agentName: "Resource Optimizer", agentType: "resource_optimizer", finding: "No cloud resources linked to Vendor Z services. Advisory role only in this scenario.", confidence: 0.65, estimatedSavings: 0, estimatedRoi: 0, riskScore: 0.05, recommendedAction: "Monitor cloud resource allocation post-vendor transition", evidence: ["Vendor Z: 0 cloud dependencies"], bidScore: 0.21, isWinner: false, reasoning: "Out of domain for this scenario." },
    ],
  };

  const selectedBids = scenarios[scenarioId || ""] || PARLIAMENT_SESSIONS[0].bids;

  const newSession = {
    sessionId: `ps-${Date.now()}`,
    triggeredAt: new Date().toISOString(),
    scenario: scenarioText,
    status: "completed" as const,
    estimatedTotalSavings: selectedBids.filter((b) => b.isWinner).reduce((s, b) => s + b.estimatedSavings, 0) || selectedBids[0].estimatedSavings,
    bids: selectedBids,
    winningBid: selectedBids.find((b) => b.isWinner) ?? selectedBids[0],
    executionStatus: "Awaiting guardian layer authorization",
  };

  sessionStore = [...sessionStore, newSession];

  setTimeout(() => {
    res.json(newSession);
  }, 2500);
});

export default router;
