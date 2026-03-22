import { useState, useEffect, useRef, useCallback } from 'react';

interface KNode {
  id: string;
  name?: string;
  label?: string;
  color?: string;
  val?: number;
  isAnomaly?: boolean;
  [key: string]: any;
}

interface KLink {
  source: string | KNode;
  target: string | KNode;
  color?: string;
  width?: number;
  isAnomalous?: boolean;
  [key: string]: any;
}

interface KnowledgeNetworkProps {
  data: { nodes: KNode[]; links: KLink[] };
  onNodeClick?: (node: KNode) => void;
}

interface SimNode extends KNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SimLink {
  source: string;
  target: string;
  color?: string;
  width?: number;
  isAnomalous?: boolean;
}

const BG = '#070c1a';

function initPositions(nodes: KNode[], W: number, H: number): SimNode[] {
  return nodes.map((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2;
    const radius = Math.min(W, H) * 0.35;
    return {
      ...n,
      x: W / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 80,
      y: H / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 80,
      vx: 0,
      vy: 0,
    };
  });
}

export function KnowledgeNetwork({ data, onNodeClick }: KnowledgeNetworkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 500 });
  const [simNodes, setSimNodes] = useState<SimNode[]>([]);
  const [simLinks, setSimLinks] = useState<SimLink[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const nodesRef = useRef<SimNode[]>([]);
  const animRef = useRef<number>(0);
  const tickRef = useRef(0);
  const initialized = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    if (w > 0) setDims({ w, h });
    const ro = new ResizeObserver(() => {
      const r = container.getBoundingClientRect();
      if (r.width > 0) setDims({ w: r.width, h: r.height });
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    cancelAnimationFrame(animRef.current);
    initialized.current = false;

    if (!data.nodes.length) {
      setSimNodes([]);
      setSimLinks([]);
      return;
    }

    const ns = initPositions(data.nodes, dims.w, dims.h);
    nodesRef.current = ns;
    tickRef.current = 0;

    const ls: SimLink[] = data.links.map(l => ({
      source: typeof l.source === 'string' ? l.source : (l.source as KNode).id,
      target: typeof l.target === 'string' ? l.target : (l.target as KNode).id,
      color: l.color,
      width: l.width,
      isAnomalous: l.isAnomalous,
    }));
    setSimLinks(ls);

    const MAX = 300;
    const simulate = () => {
      const nodes = nodesRef.current;
      const alpha = Math.max(0, 1 - tickRef.current / MAX);
      tickRef.current++;

      if (alpha > 0.001) {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const a = nodes[i], b = nodes[j];
            const dx = (b.x - a.x) || 0.01;
            const dy = (b.y - a.y) || 0.01;
            const d2 = dx * dx + dy * dy;
            const d = Math.sqrt(d2);
            const f = Math.min(6000 / d2, 25) * alpha;
            const fx = (dx / d) * f;
            const fy = (dy / d) * f;
            a.vx -= fx; a.vy -= fy;
            b.vx += fx; b.vy += fy;
          }
        }
        for (const l of ls) {
          const s = nodes.find(n => n.id === l.source);
          const t = nodes.find(n => n.id === l.target);
          if (!s || !t) continue;
          const dx = (t.x - s.x) || 0.01;
          const dy = (t.y - s.y) || 0.01;
          const d = Math.sqrt(dx * dx + dy * dy);
          const f = (d - 130) * 0.04 * alpha;
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          s.vx += fx; s.vy += fy;
          t.vx -= fx; t.vy -= fy;
        }
        for (const n of nodes) {
          n.vx = (n.vx + (dims.w / 2 - n.x) * 0.003 * alpha) * 0.85;
          n.vy = (n.vy + (dims.h / 2 - n.y) * 0.003 * alpha) * 0.85;
          n.x = Math.max(20, Math.min(dims.w - 20, n.x + n.vx));
          n.y = Math.max(20, Math.min(dims.h - 20, n.y + n.vy));
        }
      }

      setSimNodes([...nodesRef.current]);
      animRef.current = requestAnimationFrame(simulate);
    };

    setSimNodes([...ns]);
    animRef.current = requestAnimationFrame(simulate);
    return () => cancelAnimationFrame(animRef.current);
  }, [data, dims]);

  const nodeMap = new Map(simNodes.map(n => [n.id, n]));

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        background: BG,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        viewBox={`0 0 ${dims.w} ${dims.h}`}
        preserveAspectRatio="none"
      >
        <rect x="0" y="0" width={dims.w} height={dims.h} fill={BG} />

        {simLinks.map((link, i) => {
          const s = nodeMap.get(link.source);
          const t = nodeMap.get(link.target);
          if (!s || !t) return null;
          return (
            <line
              key={i}
              x1={s.x} y1={s.y}
              x2={t.x} y2={t.y}
              stroke={link.isAnomalous ? 'rgba(244,63,94,0.7)' : 'rgba(148,163,184,0.2)'}
              strokeWidth={link.isAnomalous ? 2 : 1}
            />
          );
        })}

        {simNodes.map(node => {
          const r = Math.max(6, (node.val || 1) * 2.5);
          const color = node.color || '#3b82f6';
          const isHovered = node.id === hoveredId;
          const label = node.name || node.label || node.id;

          return (
            <g
              key={node.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onNodeClick && onNodeClick(node)}
            >
              {node.isAnomaly && (
                <circle cx={node.x} cy={node.y} r={r + 6} fill="rgba(244,63,94,0.2)" />
              )}
              <circle cx={node.x} cy={node.y} r={r} fill={color} opacity={0.9} />
              {isHovered && (
                <>
                  <circle cx={node.x} cy={node.y} r={r + 3} fill="none" stroke="white" strokeWidth={1.5} />
                  <rect
                    x={node.x - label.length * 3.5}
                    y={node.y - r - 22}
                    width={label.length * 7}
                    height={16}
                    rx={3}
                    fill="rgba(2,6,23,0.9)"
                  />
                  <text
                    x={node.x}
                    y={node.y - r - 14}
                    textAnchor="middle"
                    fill="white"
                    fontSize={11}
                    fontFamily="Inter, sans-serif"
                  >
                    {label}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
