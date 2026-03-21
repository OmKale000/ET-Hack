import { useEffect, useRef, useState, useMemo } from 'react';
import ForceGraph2D, { ForceGraphMethods } from 'react-force-graph-2d';

interface Node {
  id: string;
  val?: number;
  name?: string;
  color?: string;
  isAnomaly?: boolean;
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

export function NetworkGraph({ data, onNodeClick, width, height, cooldownTicks = 100 }: NetworkGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<ForceGraphMethods>();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoverNode, setHoverNode] = useState<Node | null>(null);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: width || containerRef.current.clientWidth,
          height: height || containerRef.current.clientHeight
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [width, height]);

  // Handle graph fit after initial load
  useEffect(() => {
    if (graphRef.current && data.nodes.length > 0) {
      setTimeout(() => {
        graphRef.current?.zoomToFit(400, 50);
      }, 500);
    }
  }, [data]);

  // Memoize drawing function to avoid recreations
  const paintNode = useMemo(() => {
    return (node: Node, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const isHovered = node === hoverNode;
      const size = (node.val || 1) * 2;
      const color = node.color || '#3b82f6';
      
      // Outer glow for anomalies
      if (node.isAnomaly) {
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size + 3 + Math.sin(Date.now() / 200) * 2, 0, 2 * Math.PI, false);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.3)';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size + 1, 0, 2 * Math.PI, false);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.6)';
        ctx.fill();
      }

      // Main node body
      ctx.beginPath();
      ctx.arc(node.x!, node.y!, size, 0, 2 * Math.PI, false);
      ctx.fillStyle = color;
      ctx.fill();
      
      // Hover effect
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size + 2, 0, 2 * Math.PI, false);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5 / globalScale;
        ctx.stroke();
        
        // Draw label
        const label = node.name || node.id;
        const fontSize = 12 / globalScale;
        ctx.font = `${fontSize}px Inter, sans-serif`;
        const textWidth = ctx.measureText(label).width;
        const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); // some padding

        ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
        ctx.fillRect(node.x! - bckgDimensions[0] / 2, node.y! - size - bckgDimensions[1] - 2/globalScale, bckgDimensions[0], bckgDimensions[1]);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(label, node.x!, node.y! - size - bckgDimensions[1]/2 - 2/globalScale);
      }
    };
  }, [hoverNode]);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-crosshair">
      {dimensions.width > 0 && dimensions.height > 0 && (
        <ForceGraph2D
          ref={graphRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={data}
          nodeCanvasObject={paintNode}
          nodeRelSize={4}
          linkColor={(link: any) => link.isAnomalous ? 'rgba(244, 63, 94, 0.6)' : link.color || 'rgba(148, 163, 184, 0.2)'}
          linkWidth={(link: any) => link.width || (link.isAnomalous ? 2 : 1)}
          linkDirectionalParticles={(link: any) => link.isAnomalous ? 4 : 0}
          linkDirectionalParticleWidth={2}
          linkDirectionalParticleSpeed={0.01}
          onNodeHover={(node) => setHoverNode(node as Node)}
          onNodeClick={(node) => onNodeClick && onNodeClick(node as Node)}
          cooldownTicks={cooldownTicks}
          d3VelocityDecay={0.3}
          backgroundColor="transparent"
        />
      )}
    </div>
  );
}
