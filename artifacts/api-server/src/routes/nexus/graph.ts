import { Router, type IRouter } from "express";
import { GRAPH_NODES, GRAPH_LINKS, ANOMALY_CLUSTERS } from "./seed-data.js";

const router: IRouter = Router();

router.get("/nodes", (_req, res) => {
  const stats = {
    totalNodes: GRAPH_NODES.length,
    totalEdges: GRAPH_LINKS.length,
    anomalousNodes: GRAPH_NODES.filter((n) => n.isAnomaly).length,
    anomalousEdges: GRAPH_LINKS.filter((l) => l.isAnomalous).length,
    domains: 7,
  };
  res.json({ nodes: GRAPH_NODES, links: GRAPH_LINKS, stats });
});

router.get("/anomalies", (_req, res) => {
  res.json({ anomalies: ANOMALY_CLUSTERS });
});

export default router;
