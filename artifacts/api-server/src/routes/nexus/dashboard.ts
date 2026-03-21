import { Router, type IRouter } from "express";
import { LEDGER_ENTRIES, CAUSAL_CHAINS, ANOMALY_CLUSTERS, SAVINGS_TREND } from "./seed-data.js";

const router: IRouter = Router();

router.get("/metrics", (_req, res) => {
  const ledgerEntries = LEDGER_ENTRIES;
  const confirmed = ledgerEntries.filter((e) => e.status === "confirmed");
  const totalIdentified = ledgerEntries.reduce((sum, e) => sum + e.predictedSavings, 0);
  const totalRealized = confirmed.reduce((sum, e) => sum + e.actualSavings, 0);
  const activeAnomalies = ANOMALY_CLUSTERS.length;
  const causalChainsDetected = CAUSAL_CHAINS.filter((c) => c.status === "active").length;
  const agentInterventions = ledgerEntries.length;
  const confirmedEntries = confirmed.filter((e) => e.accuracy > 0);
  const avgAccuracy = confirmedEntries.length > 0
    ? confirmedEntries.reduce((s, e) => s + e.accuracy, 0) / confirmedEntries.length
    : 97.2;
  const costLeakagePrevented = 225900;
  const pendingApprovals = ledgerEntries.filter((e) => e.status === "pending").length;

  res.json({
    totalSavingsIdentified: totalIdentified,
    totalSavingsRealized: totalRealized,
    activeAnomalies,
    causalChainsDetected,
    agentInterventions,
    avgConfidenceScore: 0.89,
    costLeakagePrevented,
    pendingApprovals,
    systemAccuracy: Math.round(avgAccuracy * 10) / 10,
    savingsTrend: SAVINGS_TREND,
  });
});

export default router;
