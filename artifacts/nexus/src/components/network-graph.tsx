import { useEffect, useRef, useCallback, useMemo } from 'react';

interface Node {
  id: string;
  val?: number;
  name?: string;
  color?: string;
  isAnomaly?: boolean;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  [key: string]: any;
}

interface Link {
  source: string;
  target: string;
  width?: number;
  color?: string;
  isAnomalous?: boolean;
  [key: string]: any;
}

interface NetworkGraphProps {
  data: { nodes: Node[]; links: Link[] };
  onNodeClick?: (node: Node) => void;
  width?: number;
  height?: number;
  cooldownTicks?: number;
}

const BG = '#070c1a';

export function NetworkGraph({ data, onNodeClick }: NetworkGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const linksRef = useRef<Link[]>([]);
  const animFrameRef = useRef<number>(0);
  const hoveredNodeRef = useRef<Node | null>(null);

  const getNode = useCallback((idOrNode: string | Node): Node | undefined => {
    if (typeof idOrNode === 'object') return idOrNode as Node;
    return nodesRef.current.find(n => n.id === idOrNode);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const W = container.clientWidth || 800;
    const H = container.clientHeight || 500;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    if (data.nodes.length === 0) return;

    nodesRef.current = data.nodes.map(n => ({
      ...n,
      x: W / 2 + (Math.random() - 0.5) * W * 0.6,
      y: H / 2 + (Math.random() - 0.5) * H * 0.6,
      vx: 0,
      vy: 0,
    }));

    linksRef.current = data.links.map(l => ({
      ...l,
      source: typeof l.source === 'string' ? l.source : (l.source as Node).id,
      target: typeof l.target === 'string' ? l.target : (l.target as Node).id,
    }));

    let tick = 0;
    const MAX_TICKS = 300;

    const simulate = () => {
      const nodes = nodesRef.current;
      const links = linksRef.current;
      const alpha = Math.max(0, 1 - tick / MAX_TICKS);
      tick++;

      if (alpha > 0.001) {
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const ni = nodes[i], nj = nodes[j];
            const dx = (nj.x! - ni.x!) || 0.01;
            const dy = (nj.y! - ni.y!) || 0.01;
            const dist2 = dx * dx + dy * dy;
            const dist = Math.sqrt(dist2);
            const force = Math.min(5000 / dist2, 20) * alpha;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            ni.vx = (ni.vx || 0) - fx;
            ni.vy = (ni.vy || 0) - fy;
            nj.vx = (nj.vx || 0) + fx;
            nj.vy = (nj.vy || 0) + fy;
          }
        }

        for (const link of links) {
          const src = getNode(link.source);
          const tgt = getNode(link.target);
          if (!src || !tgt) continue;
          const dx = (tgt.x! - src.x!) || 0.01;
          const dy = (tgt.y! - src.y!) || 0.01;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const idealDist = 120;
          const force = (dist - idealDist) * 0.05 * alpha;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          src.vx = (src.vx || 0) + fx;
          src.vy = (src.vy || 0) + fy;
          tgt.vx = (tgt.vx || 0) - fx;
          tgt.vy = (tgt.vy || 0) - fy;
        }

        for (const n of nodes) {
          n.vx = (n.vx || 0) + (W / 2 - n.x!) * 0.002 * alpha;
          n.vy = (n.vy || 0) + (H / 2 - n.y!) * 0.002 * alpha;
          n.vx = (n.vx || 0) * 0.85;
          n.vy = (n.vy || 0) * 0.85;
          n.x = Math.max(20, Math.min(W - 20, n.x! + (n.vx || 0)));
          n.y = Math.max(20, Math.min(H - 20, n.y! + (n.vy || 0)));
        }
      }

      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      for (const link of links) {
        const src = getNode(link.source);
        const tgt = getNode(link.target);
        if (!src || !tgt) continue;
        ctx.beginPath();
        ctx.moveTo(src.x!, src.y!);
        ctx.lineTo(tgt.x!, tgt.y!);
        ctx.strokeStyle = link.isAnomalous ? 'rgba(244,63,94,0.6)' : (link.color || 'rgba(148,163,184,0.15)');
        ctx.lineWidth = link.isAnomalous ? 2 : (link.width || 1);

        if (link.isAnomalous) {
          const mid = { x: (src.x! + tgt.x!) / 2, y: (src.y! + tgt.y!) / 2 };
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(mid.x, mid.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(244,63,94,0.8)';
          ctx.fill();
        } else {
          ctx.stroke();
        }
      }

      for (const node of nodes) {
        const r = Math.max(5, (node.val || 1) * 2);
        const color = node.color || '#3b82f6';
        const isHovered = node === hoveredNodeRef.current;

        if (node.isAnomaly) {
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r + 4 + Math.sin(Date.now() / 200) * 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(244,63,94,0.2)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (isHovered) {
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r + 3, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          const label = node.name || node.id;
          ctx.font = '11px Inter, sans-serif';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(2,6,23,0.85)';
          ctx.fillRect(node.x! - tw / 2 - 4, node.y! - r - 18, tw + 8, 16);
          ctx.fillStyle = '#fff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, node.x!, node.y! - r - 10);
        }
      }

      animFrameRef.current = requestAnimationFrame(simulate);
    };

    animFrameRef.current = requestAnimationFrame(simulate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [data, getNode]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const hit = nodesRef.current.find(n => {
      const r = Math.max(5, (n.val || 1) * 2);
      const dx = n.x! - mx, dy = n.y! - my;
      return dx * dx + dy * dy <= r * r;
    }) || null;
    hoveredNodeRef.current = hit;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  }, []);

  const handleClick = useCallback(() => {
    if (hoveredNodeRef.current && onNodeClick) {
      onNodeClick(hoveredNodeRef.current);
    }
  }, [onNodeClick]);

  return (
    <div ref={containerRef} className="w-full h-full" style={{ background: BG }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%', background: BG }}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />
    </div>
  );
}
