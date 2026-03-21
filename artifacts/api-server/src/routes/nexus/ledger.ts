import { Router, type IRouter } from "express";
import { LEDGER_ENTRIES, generateHash } from "./seed-data.js";
import crypto from "crypto";

const router: IRouter = Router();

const ledgerStore = LEDGER_ENTRIES.map((entry) => ({
  ...entry,
  hash: generateHash(`${entry.id}:${entry.timestamp}:${entry.predictedSavings}:${entry.agentName}`),
}));

router.get("/entries", (_req, res) => {
  const entries = [...ledgerStore].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const confirmed = entries.filter((e) => e.status === "confirmed");
  const totalIdentified = entries.reduce((sum, e) => sum + e.predictedSavings, 0);
  const totalRealized = confirmed.reduce((sum, e) => sum + e.actualSavings, 0);
  const totalDelta = totalRealized - totalIdentified;

  res.json({
    entries,
    totalIdentified,
    totalRealized,
    totalDelta,
    entryCount: entries.length,
  });
});

router.get("/entries/:id", (req, res) => {
  const entry = ledgerStore.find((e) => e.id === req.params.id);
  if (!entry) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }
  res.json(entry);
});

router.post("/append", (req, res) => {
  const body = req.body as {
    interventionType: string;
    domain: string;
    description: string;
    causalChain: string;
    agentName: string;
    predictedSavings: number;
    riskLevel: string;
  };

  const id = `le-live-${Date.now()}`;
  const timestamp = new Date().toISOString();
  const hash = generateHash(`${id}:${timestamp}:${body.predictedSavings}:${body.agentName}:${crypto.randomBytes(8).toString("hex")}`);

  const newEntry = {
    id,
    timestamp,
    interventionType: body.interventionType,
    domain: body.domain,
    description: body.description,
    causalChain: body.causalChain,
    agentName: body.agentName,
    predictedSavings: body.predictedSavings,
    actualSavings: 0,
    delta: 0,
    accuracy: 0,
    status: "predicted" as const,
    hash,
    riskLevel: body.riskLevel as "low" | "medium" | "high",
    approvedBy: undefined,
  };

  ledgerStore.push(newEntry);

  res.json(newEntry);
});

export default router;
