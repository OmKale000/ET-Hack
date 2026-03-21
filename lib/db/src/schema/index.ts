import { pgTable, text, serial, timestamp, doublePrecision, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const causalChainsTable = pgTable("causal_chains", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  severity: text("severity").notNull(),
  financialImpact: doublePrecision("financial_impact").notNull(),
  timeToImpact: text("time_to_impact").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  domain: text("domain").notNull(),
  status: text("status").notNull(),
  detectedAt: text("detected_at").notNull(),
  hopCount: integer("hop_count").notNull(),
  rootCause: text("root_cause").notNull(),
});

export const causalChainNodesTable = pgTable("causal_chain_nodes", {
  id: text("id").primaryKey(),
  chainId: text("chain_id").notNull(),
  label: text("label").notNull(),
  type: text("type").notNull(),
  domain: text("domain").notNull(),
  severity: text("severity").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  value: text("value").notNull(),
  timestamp: text("timestamp").notNull(),
  isAnomaly: boolean("is_anomaly").notNull(),
});

export const causalChainEdgesTable = pgTable("causal_chain_edges", {
  id: text("id").primaryKey(),
  chainId: text("chain_id").notNull(),
  source: text("source").notNull(),
  target: text("target").notNull(),
  label: text("label").notNull(),
  strength: doublePrecision("strength").notNull(),
  causality: text("causality").notNull(),
});

export const interventionOptionsTable = pgTable("intervention_options", {
  id: text("id").primaryKey(),
  chainId: text("chain_id").notNull(),
  action: text("action").notNull(),
  estimatedSavings: doublePrecision("estimated_savings").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  riskLevel: text("risk_level").notNull(),
  timeToEffect: text("time_to_effect").notNull(),
  requiresApproval: boolean("requires_approval").notNull(),
});

export const graphNodesTable = pgTable("graph_nodes", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  type: text("type").notNull(),
  value: doublePrecision("value").notNull(),
  isAnomaly: boolean("is_anomaly").notNull(),
  anomalyScore: doublePrecision("anomaly_score").notNull(),
  group: integer("group").notNull(),
  metadata: jsonb("metadata"),
});

export const graphLinksTable = pgTable("graph_links", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  target: text("target").notNull(),
  type: text("type").notNull(),
  weight: doublePrecision("weight").notNull(),
  isAnomalous: boolean("is_anomalous").notNull(),
});

export const parliamentSessionsTable = pgTable("parliament_sessions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  triggeredAt: text("triggered_at").notNull(),
  scenario: text("scenario").notNull(),
  status: text("status").notNull(),
  winningBidId: text("winning_bid_id"),
  executionStatus: text("execution_status"),
  estimatedTotalSavings: doublePrecision("estimated_total_savings").notNull(),
});

export const agentBidsTable = pgTable("agent_bids", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  agentId: text("agent_id").notNull(),
  agentName: text("agent_name").notNull(),
  agentType: text("agent_type").notNull(),
  finding: text("finding").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  estimatedSavings: doublePrecision("estimated_savings").notNull(),
  estimatedRoi: doublePrecision("estimated_roi").notNull(),
  riskScore: doublePrecision("risk_score").notNull(),
  recommendedAction: text("recommended_action").notNull(),
  evidence: jsonb("evidence").notNull(),
  bidScore: doublePrecision("bid_score").notNull(),
  isWinner: boolean("is_winner").notNull(),
  reasoning: text("reasoning").notNull(),
});

export const ledgerEntriesTable = pgTable("ledger_entries", {
  id: text("id").primaryKey(),
  timestamp: text("timestamp").notNull(),
  interventionType: text("intervention_type").notNull(),
  domain: text("domain").notNull(),
  description: text("description").notNull(),
  causalChain: text("causal_chain").notNull(),
  agentName: text("agent_name").notNull(),
  predictedSavings: doublePrecision("predicted_savings").notNull(),
  actualSavings: doublePrecision("actual_savings").notNull(),
  delta: doublePrecision("delta").notNull(),
  accuracy: doublePrecision("accuracy").notNull(),
  status: text("status").notNull(),
  hash: text("hash").notNull(),
  riskLevel: text("risk_level").notNull(),
  approvedBy: text("approved_by"),
});

export const insertLedgerEntrySchema = createInsertSchema(ledgerEntriesTable);
export type InsertLedgerEntry = z.infer<typeof insertLedgerEntrySchema>;
export type LedgerEntry = typeof ledgerEntriesTable.$inferSelect;
