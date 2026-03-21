import { Router, type IRouter } from "express";
import { CAUSAL_CHAINS, CAUSAL_CHAIN_NODES, CAUSAL_CHAIN_EDGES, INTERVENTION_OPTIONS } from "./seed-data.js";

const router: IRouter = Router();

router.get("/chains", (_req, res) => {
  res.json({ chains: CAUSAL_CHAINS });
});

router.get("/chains/:id", (req, res) => {
  const chain = CAUSAL_CHAINS.find((c) => c.id === req.params.id);
  if (!chain) {
    res.status(404).json({ error: "Chain not found" });
    return;
  }
  const nodes = CAUSAL_CHAIN_NODES[chain.id] || [];
  const edges = CAUSAL_CHAIN_EDGES[chain.id] || [];
  const interventions = INTERVENTION_OPTIONS[chain.id] || [];
  res.json({
    chain,
    nodes,
    edges,
    interventionOptions: interventions,
  });
});

export default router;
