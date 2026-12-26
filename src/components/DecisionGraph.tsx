import { useEffect, useState } from "react";
import {
  Controls,
  getBezierPath,
  Panel,
  Position,
  ReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

type Scenario = {
  name: string;
  description: string;
  icon: "positive" | "neutral" | "negative";
  confidence: number;
  recommended_action: string;
  risk_reduction: string;
};

type DecisionGraphProps = {
  decision: string;
  goal: string;
  scenarios: Scenario[];
};

const nodeStyle = {
  color: "#eafff4",
  borderRadius: 18,
  padding: 16,
  width: 280,
  fontSize: 12,
  lineHeight: 1.6,
  whiteSpace: "pre-wrap" as const,
  overflowWrap: "anywhere" as const,
};

const branchColors = {
  positive: { line: "#3ddc84", background: "rgba(6, 36, 24, .92)" },
  neutral: { line: "#b388ff", background: "rgba(30, 14, 52, .92)" },
  negative: { line: "#ff6b6b", background: "rgba(48, 10, 16, .92)" },
};

const css = `
.fx { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.fx i { position: absolute; display: block; }
.fx-stars {
  inset: 0;
  background:
    radial-gradient(circle, #fff 1.5px, transparent 2px) 0 0 / 160px 140px,
    radial-gradient(circle, #5ee7ff 1px, transparent 1.5px) 0 0 / 90px 110px;
  animation: fx-stars 20s linear infinite;
}
.fx-grid {
  left: -50%; right: -50%; bottom: 0; height: 45%;
  background:
    linear-gradient(#ff4fd8 2px, transparent 2px) 0 0 / 60px 60px,
    linear-gradient(90deg, #29d9ff 2px, transparent 2px) 0 0 / 60px 60px;
  transform: perspective(300px) rotateX(60deg);
  transform-origin: bottom;
  mask-image: linear-gradient(transparent, #000 70%);
  opacity: .55;
  animation: fx-grid 1.5s linear infinite;
}
.fx-scan {
  left: 0; right: 0; top: -120px; height: 120px;
  background: linear-gradient(transparent, rgba(94, 231, 255, .18), transparent);
  animation: fx-scan 6s linear infinite;
}
@keyframes fx-stars { to { background-position: -320px 280px, 270px 330px; } }
@keyframes fx-grid { to { background-position: 0 60px, 0 60px; } }
@keyframes fx-scan { to { top: 100%; } }
.grow-line {
  stroke-dasharray: 1;
  animation: draw-line linear both;
}
.grow-node { animation: show-node .6s ease both; }
.wait-node { opacity: 0 !important; pointer-events: none !important; }
.tree-panel {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 2px solid #000;
  border-radius: 12px;
  background: #0e1c4a;
  color: #fff;
  font-size: 12px;
}
.tree-panel button {
  padding: 4px 10px;
  border: 2px solid #000;
  border-radius: 8px;
  background: #ffd93d;
  color: #10142e;
}
.tree-panel input { width: 90px; }
@keyframes draw-line { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes show-node { from { opacity: 0; } to { opacity: 1; } }
`;

// A branch line that draws itself from the start to the end
function GrowEdge(props: EdgeProps) {
  const [path] = getBezierPath(props);

  return (
    <path
      className="grow-line"
      d={path}
      pathLength={1}
      fill="none"
      style={{
        ...props.style,
        animationDuration: `${props.data?.duration as number}s`,
      }}
    />
  );
}

const edgeTypes = { grow: GrowEdge };

export default function DecisionGraph({
  decision,
  goal,
  scenarios,
}: DecisionGraphProps) {
  const visibleScenarios = scenarios.slice(0, 3);
  const totalSteps = visibleScenarios.length * 2;

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  const duration = 1.6 / speed; // seconds to draw one line

  useEffect(() => {
    if (!playing || step >= totalSteps) return;

    const timer = window.setTimeout(
      () => setStep((current) => current + 1),
      step === 0 ? 600 : (duration + 0.7 / speed) * 1000,
    );

    return () => window.clearTimeout(timer);
  }, [playing, step, totalSteps, duration, speed]);

  // Controls whether a box is hidden or fading in
  const reveal = (order: number) => ({
    className: step >= order ? "grow-node" : "wait-node",
    animation: { animationDelay: `${duration}s` },
  });

  const shortDecision =
    decision.length > 65 ? decision.slice(0, 62) + "..." : decision;
  const columns = [0, 340, 680];

  const nodes: Node[] = [
    {
      id: "start",
      position: { x: 340, y: 860 },
      sourcePosition: Position.Top,
      data: {
        label: `ROOT TIMELINE: YOUR DECISION\n${shortDecision}\n\nGOAL\n${goal}`,
      },
      style: {
        ...nodeStyle,
        background: "rgba(20, 40, 18, .94)",
        border: "2px solid #c8ff6a",
        boxShadow: "0 0 18px #9dff5766",
      },
    },

    ...visibleScenarios.flatMap((scenario, index) => {
      const colors = branchColors[scenario.icon];
      const style = {
        ...nodeStyle,
        background: colors.background,
        border: `1px solid ${colors.line}`,
        boxShadow: `0 0 18px ${colors.line}66`,
      };
      const first = reveal(index * 2 + 1);
      const second = reveal(index * 2 + 2);

      return [
        {
          id: `scenario-${index}`,
          position: { x: columns[index] + (index === 1 ? 25 : 0), y: 450 },
          sourcePosition: Position.Top,
          targetPosition: Position.Bottom,
          className: first.className,
          data: {
            label: `${scenario.name}\n\nCONFIDENCE: ${scenario.confidence}%\n\n${scenario.description}`,
          },
          style: { ...style, ...first.animation },
        },
        {
          id: `outcome-${index}`,
          position: { x: columns[index], y: 0 },
          targetPosition: Position.Bottom,
          className: second.className,
          data: {
            label: `RECOMMENDED ACTION\n${scenario.recommended_action}\n\nRISK REDUCTION\n${scenario.risk_reduction}`,
          },
          style: { ...style, ...second.animation },
        },
      ];
    }),
  ];

  const edges: Edge[] = visibleScenarios.flatMap((scenario, index) => {
    const color = branchColors[scenario.icon].line;
    const filter = `drop-shadow(0 0 6px ${color})`;
    const list: Edge[] = [];

    if (step >= index * 2 + 1) {
      list.push({
        id: `decision-to-scenario-${index}`,
        type: "grow",
        source: "start",
        target: `scenario-${index}`,
        data: { duration },
        style: { stroke: color, strokeWidth: 5, filter },
      });
    }

    if (step >= index * 2 + 2) {
      list.push({
        id: `scenario-to-outcome-${index}`,
        type: "grow",
        source: `scenario-${index}`,
        target: `outcome-${index}`,
        data: { duration },
        style: { stroke: color, strokeWidth: 2.5, filter },
      });
    }

    return list;
  });

  function replay() {
    setStep(0);
    setPlaying(true);
  }

  return (
    <div
      style={{
        width: "100%",
        height: "850px",
        position: "relative",
        overflow: "hidden",
        borderRadius: 12,
        border: "1px solid rgba(224, 176, 74, .5)",
        background:
          "linear-gradient(rgba(8, 10, 40, .6), rgba(30, 8, 55, .65)), url('/backgrounds/tree.png') center / cover no-repeat, linear-gradient(#0b1240, #2a0f52)",
      }}
    >
      <style>{css}</style>

      <div className="fx" aria-hidden="true">
        <i className="fx-stars" />
        <i className="fx-grid" />
        <i className="fx-scan" />
      </div>

      {visibleScenarios.length === 0 ? (
        <p style={{ color: "#cbd5e1", padding: 16 }}>
          Run an AI analysis to generate your decision paths.
        </p>
      ) : (
        <ReactFlow
          style={{ background: "transparent" }}
          nodes={nodes}
          edges={edges}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.12, maxZoom: 0.9 }}
          minZoom={0.2}
          maxZoom={1.2}
          nodesConnectable={false}
        >
          <Controls />
          <Panel position="top-right" className="tree-panel">
            <button type="button" onClick={() => setPlaying(!playing)}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={replay}>
              Replay
            </button>
            <label htmlFor="tree-speed">Speed {speed}x</label>
            <input
              id="tree-speed"
              type="range"
              min={0.5}
              max={3}
              step={0.5}
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
            />
          </Panel>
        </ReactFlow>
      )}
    </div>
  );
}