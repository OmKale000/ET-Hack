import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import dashboardRouter from "./nexus/dashboard.js";
import causalRouter from "./nexus/causal.js";
import graphRouter from "./nexus/graph.js";
import agentsRouter from "./nexus/agents.js";
import ledgerRouter from "./nexus/ledger.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/causal", causalRouter);
router.use("/graph", graphRouter);
router.use("/agents", agentsRouter);
router.use("/ledger", ledgerRouter);

export default router;
