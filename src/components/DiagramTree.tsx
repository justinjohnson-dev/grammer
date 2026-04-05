"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  Background,
  Controls,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { SentenceDiagram, PartOfSpeech } from "@/types";
import { POS_COLORS, POS_LABELS } from "@/lib/grammar";

interface DiagramTreeProps {
  diagram: SentenceDiagram;
  onNodeClick?: (nodeId: string, label: string, pos: PartOfSpeech) => void;
}

export default function DiagramTree({ diagram, onNodeClick }: DiagramTreeProps) {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const initialNodes: Node[] = useMemo(() => {
    return diagram.nodes.map((node, i) => {
      const colors = POS_COLORS[node.pos as PartOfSpeech] || POS_COLORS[PartOfSpeech.Noun];
      // Layout: spread nodes across the canvas
      const cols = Math.ceil(Math.sqrt(diagram.nodes.length));
      const row = Math.floor(i / cols);
      const col = i % cols;

      return {
        id: node.id,
        position: { x: col * 200 + 50, y: row * 150 + 50 },
        data: {
          label: (
            <div className="text-center">
              <div className="font-semibold text-sm">{node.label}</div>
              <div className={`text-xs mt-1 px-2 py-0.5 rounded ${colors.bg} ${colors.text}`}>
                {node.role} ({POS_LABELS[node.pos as PartOfSpeech] || node.pos})
              </div>
            </div>
          ),
        },
        sourcePosition: Position.Bottom,
        targetPosition: Position.Top,
        style: {
          border: `2px solid`,
          borderColor: selectedNode === node.id ? "#3b82f6" : "#e5e7eb",
          borderRadius: "12px",
          padding: "8px 12px",
          background: selectedNode === node.id ? "#eff6ff" : "#ffffff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        },
      };
    });
  }, [diagram.nodes, selectedNode]);

  const initialEdges: Edge[] = useMemo(() => {
    return diagram.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: "smoothstep",
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "#94a3b8", strokeWidth: 2 },
      labelStyle: { fontSize: 11, fill: "#64748b" },
    }));
  }, [diagram.edges]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id);
      const diagramNode = diagram.nodes.find((n) => n.id === node.id);
      if (diagramNode && onNodeClick) {
        onNodeClick(diagramNode.id, diagramNode.label, diagramNode.pos as PartOfSpeech);
      }
    },
    [diagram.nodes, onNodeClick]
  );

  return (
    <div className="w-full h-[500px] bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.5}
        maxZoom={2}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
