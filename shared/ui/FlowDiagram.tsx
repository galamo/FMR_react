import { useEffect, useMemo, useRef, useState } from 'react';
import './flow.css';

/**
 * Animated, step-by-step flow diagram (same player as the lecture slides, e.g.
 * docs/uselayouteffect-vs-useeffect_slide9.html), written as a React component.
 *
 * A spec has one or two lanes ("without" on top, "with" below). Each lane is a row of
 * boxes joined by wires. Each step lights some boxes and sends packets along wires:
 * `{ from: 'a2' }` travels from box a2 to the next box in its lane.
 */
export interface FlowNode {
  id: string;
  label: string;
  sub?: string;
  /** Code-ish lines revealed when the box is first lit. Keep them short (≈ 18 chars). */
  lines?: readonly string[];
  /** Box colour (hex, #rrggbb). */
  c: string;
}

export interface FlowLane {
  label: string;
  c: string;
  nodes: readonly FlowNode[];
}

export interface FlowPacket {
  /** Id of the box the packet leaves from. It travels to the next box in the same lane. */
  from: string;
  label?: string;
  c?: string;
}

export interface FlowStep {
  on?: readonly string[];
  p?: readonly FlowPacket[];
  txt: string;
  /** Seconds before auto-advancing. Default 3.6. */
  d?: number;
}

export interface FlowSpec {
  title: string;
  lanes: readonly FlowLane[];
  steps: readonly FlowStep[];
}

const LINE = '#2a3a4b';
const DIM = '#56697d';
const MUTED = '#9fb1c3';
const INK = '#eef3f8';
const DEFAULT_DURATION = 3.6;
const W = 1600;
const LANE_H = 450;

interface PlacedNode extends FlowNode {
  x: number;
  y: number;
  w: number;
  h: number;
  labelSize: number;
  lineSize: number;
}

interface PlacedWire {
  from: string;
  d: string;
}

function layout(spec: FlowSpec) {
  const zones = spec.lanes.map((lane, li) => ({ ...lane, x: 20, y: 20 + li * LANE_H, w: W - 40, h: LANE_H - 40 }));
  const nodes: PlacedNode[] = [];
  const wires: PlacedWire[] = [];

  spec.lanes.forEach((lane, li) => {
    const n = lane.nodes.length;
    const gap = n > 4 ? 50 : 70;
    const w = (W - 120 - gap * (n - 1)) / n;
    const y = 20 + li * LANE_H + 90;
    const h = 280;
    lane.nodes.forEach((node, k) => {
      const x = 60 + k * (w + gap);
      const longest = Math.max(1, ...(node.lines ?? []).map((l) => l.length));
      nodes.push({
        ...node,
        x,
        y,
        w,
        h,
        labelSize: Math.min(40, (w - 30) / (Math.max(node.label.length, 1) * 0.56)),
        lineSize: Math.min(26, (w - 40) / (longest * 0.62)),
      });
      if (k < n - 1) wires.push({ from: node.id, d: `M${x + w} ${y + h / 2} H${x + w + gap}` });
    });
  });

  return { zones, nodes, wires, height: spec.lanes.length * LANE_H };
}

interface PacketEls {
  g: SVGGElement | null;
  pill: SVGRectElement | null;
  text: SVGTextElement | null;
  dot: SVGCircleElement | null;
}

const PACKET_SLOTS = [0, 1, 2] as const;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function FlowDiagram({ spec }: { spec: FlowSpec }) {
  const { zones, nodes, wires, height } = useMemo(() => layout(spec), [spec]);
  const steps = spec.steps;
  const last = steps.length - 1;

  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const time = useRef(0);
  const paths = useRef(new Map<string, SVGPathElement>());
  const packets = useRef<PacketEls[]>(PACKET_SLOTS.map(() => ({ g: null, pill: null, text: null, dot: null })));

  const current = steps[step] ?? steps[0]!;
  const active = new Set(current.on ?? []);
  const seen = new Set<string>(active);
  for (let k = 0; k < step; k++) for (const id of steps[k]?.on ?? []) seen.add(id);
  const liveWires = new Map((current.p ?? []).map((p) => [p.from, p.c ?? '#5cc8ff']));

  // Animation loop: advance time, auto-advance steps while playing, move the packets.
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const duration = current.d ?? DEFAULT_DURATION;
    let prev: number | null = null;
    let raf = 0;

    const frame = (ts: number) => {
      const dt = prev == null ? 0 : (ts - prev) / 1000;
      prev = ts;
      time.current += dt;

      if (playing && time.current > duration) {
        if (step < last) {
          time.current = 0;
          setStep(step + 1);
        } else {
          setPlaying(false);
        }
        return;
      }

      const ps = current.p ?? [];
      packets.current.forEach((pk, k) => {
        const p = ps[k];
        const path = p ? paths.current.get(p.from) : undefined;
        if (!pk.g) return;
        if (!p || !path || typeof path.getTotalLength !== 'function') {
          pk.g.setAttribute('opacity', '0');
          return;
        }
        const u = reduce ? 1 : ease(Math.min(1, time.current / (duration * 0.7)));
        const len = path.getTotalLength();
        const pt = path.getPointAtLength(len * u);
        const c = p.c ?? '#5cc8ff';
        pk.g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        pk.g.setAttribute('opacity', u >= 1 ? '0' : '1');
        pk.dot?.setAttribute('fill', c);
        pk.pill?.setAttribute('stroke', c);
        if (pk.text) {
          pk.text.setAttribute('fill', c);
          if (pk.text.textContent !== (p.label ?? '')) pk.text.textContent = p.label ?? '';
          let bw = 0;
          if (p.label) {
            try {
              bw = pk.text.getComputedTextLength() + 40;
            } catch {
              bw = p.label.length * 16 + 40;
            }
          }
          pk.pill?.setAttribute('width', String(bw));
          pk.pill?.setAttribute('x', String(-bw / 2));
          pk.pill?.setAttribute('opacity', p.label ? '1' : '0');
        }
      });
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [step, playing, current, last]);

  const go = (k: number) => {
    time.current = 0;
    setStep(Math.max(0, Math.min(k, last)));
  };

  return (
    <section className="flow" aria-label={spec.title}>
      <h2 className="flow-title">{spec.title}</h2>
      <div className="flow-stage">
        <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={spec.title}>
          <defs>
            <filter id="flow-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="9" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <pattern id="flow-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="#18242f" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={W} height={height} fill="url(#flow-grid)" />

          {zones.map((z) => (
            <g key={z.label}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={26} fill="#0d141c" fillOpacity={0.6} stroke={LINE} strokeWidth={2} strokeDasharray="10 8" />
              <text x={z.x + 26} y={z.y + 46} fill={z.c} fontSize={30} fontWeight={700}>
                {z.label}
              </text>
            </g>
          ))}

          {wires.map((w) => {
            const c = liveWires.get(w.from);
            return (
              <path
                key={w.from}
                ref={(el) => {
                  if (el) paths.current.set(w.from, el);
                  else paths.current.delete(w.from);
                }}
                d={w.d}
                className={c ? 'flow-wire on' : 'flow-wire'}
                fill="none"
                stroke={c ?? LINE}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}

          {nodes.map((n) => {
            const a = active.has(n.id);
            const v = seen.has(n.id);
            const hasBody = (n.lines?.length ?? 0) > 0;
            const ly = hasBody ? n.y + 62 : n.y + n.h / 2 + (n.sub ? -4 : 14);
            return (
              <g key={n.id}>
                <rect
                  className="flow-box"
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={n.h}
                  rx={24}
                  fill={a ? n.c + '22' : v ? n.c + '0d' : '#0f1821'}
                  stroke={a ? n.c : v ? n.c + '88' : LINE}
                  strokeWidth={3}
                  filter={a ? 'url(#flow-glow)' : undefined}
                />
                <text x={n.x + n.w / 2} y={ly} textAnchor="middle" fill={a || v ? INK : MUTED} fontSize={n.labelSize} fontWeight={700}>
                  {n.label}
                </text>
                {n.sub && (
                  <text x={n.x + n.w / 2} y={ly + 38} textAnchor="middle" fill={a ? MUTED : DIM} fontSize={24}>
                    {n.sub}
                  </text>
                )}
                <g className="flow-reveal" opacity={v ? 1 : 0}>
                  {(n.lines ?? []).map((line, k) => (
                    <text
                      key={k}
                      className="flow-mono"
                      x={n.x + 24}
                      y={n.y + (n.sub ? 150 : 120) + k * (n.lineSize * 1.65)}
                      fill={INK}
                      fontSize={n.lineSize}
                      fontWeight={500}
                      xmlSpace="preserve"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              </g>
            );
          })}

          {PACKET_SLOTS.map((k) => (
            <g
              key={k}
              opacity={0}
              ref={(el) => {
                packets.current[k]!.g = el;
              }}
            >
              <rect
                y={-74}
                height={46}
                rx={23}
                fill="#141e29"
                strokeWidth={3}
                ref={(el) => {
                  packets.current[k]!.pill = el;
                }}
              />
              <text
                y={-41}
                textAnchor="middle"
                fontSize={28}
                fontWeight={700}
                ref={(el) => {
                  packets.current[k]!.text = el;
                }}
              />
              <circle
                r={16}
                filter="url(#flow-glow)"
                ref={(el) => {
                  packets.current[k]!.dot = el;
                }}
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="flow-cap" aria-live="polite">
        <span className="flow-n">{step}</span>
        <p>{current.txt}</p>
      </div>
      <div className="flow-rail" aria-hidden="true">
        {steps.map((_, k) => (
          <div key={k} className={k <= step ? 'on' : undefined} />
        ))}
      </div>
      <div className="flow-ctl">
        <button
          type="button"
          className="pri"
          onClick={() => {
            if (!playing && step === last) go(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            go(step - 1);
          }}
        >
          ◀ Back
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            go(step + 1);
          }}
        >
          Next ▶
        </button>
        <button
          type="button"
          onClick={() => {
            go(0);
            setPlaying(true);
          }}
        >
          Replay
        </button>
      </div>

      <details className="flow-text">
        <summary>All steps as text</summary>
        <ol start={0}>
          {steps.map((s, k) => (
            <li key={k}>{s.txt}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
