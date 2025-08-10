import React, { useState, useEffect, useRef } from "react";

const VALUE_FONT_SIZE = 13;
const LABEL_FONT_SIZE = 12;
const NODE_RADIUS = 8;
const AXIS_MARGIN = 80;
const ANIMATION_DURATION = 800; // ms

export default function DynamicBarGraph({ series, width = 850, height = 370 }) {
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(width);
  const [animatedHeights, setAnimatedHeights] = useState(series.map(() => 0));
  const [animatedValues, setAnimatedValues] = useState(series.map(() => 0));
  const [tooltip, setTooltip] = useState(null);

  // Detect container width for responsiveness
  useEffect(() => {
    function handleResize() {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Axis position
  const axisY = height / 2 + 40;
  const maxBarHeight = axisY - AXIS_MARGIN;
  const minBarHeight = 50;
  const maxValue = Math.max(...series.map((d) => d.value));

  // Naya slim version:
  const maxBarWidth = Math.min(70, containerWidth / (series.length * 2.4));
  const BAR_WIDTH = Math.max(14, maxBarWidth); // thinner min width
  const BAR_GAP = Math.max(6, BAR_WIDTH * 0.5); // gap thoda zyada taaki airy lage

  function getBarHeight(value) {
    return (value / maxValue) * (maxBarHeight - minBarHeight) + minBarHeight;
  }

  // Animate heights & values
  useEffect(() => {
    let raf;
    const start = performance.now();
    const targetHeights = series.map((bar) => getBarHeight(bar.value));

    function animate() {
      const now = performance.now();
      const elapsed = Math.min(now - start, ANIMATION_DURATION);
      const progress = elapsed / ANIMATION_DURATION;

      const newHeights = targetHeights.map((th) => th * progress);
      const newValues = series.map((s) => Math.round(s.value * progress));

      setAnimatedHeights(newHeights);
      setAnimatedValues(newValues);

      if (progress < 1) raf = requestAnimationFrame(animate);
    }
    animate();
    return () => raf && cancelAnimationFrame(raf);
  }, [series, containerWidth]);

  // Total bars width for centering
  const barsTotalWidth =
    series.length * BAR_WIDTH + (series.length - 1) * BAR_GAP;

  // Line start & end aligned to bar edges with small margin
  const lineStart = (containerWidth - barsTotalWidth) / 2 - 10;
  const lineEnd = lineStart + barsTotalWidth;

  const renderTooltip = () => {
    if (!tooltip) return null;
    return (
      <g>
        <rect
          x={tooltip.x - 60}
          y={tooltip.y - 32}
          width={120}
          height={38}
          fill="#222"
          rx={10}
          opacity={0.96}
          stroke={tooltip.color}
          strokeWidth={2}
          style={{ filter: "drop-shadow(0px 2px 6px #333)" }}
        />
        <text
          x={tooltip.x}
          y={tooltip.y - 11}
          fill="#fff"
          fontSize={10}
          fontWeight="bold"
          textAnchor="middle"
        >
          {tooltip.value}% in {tooltip.label}
        </text>
      </g>
    );
  };

  return (
    <div ref={containerRef} style={{ width: "100%" , display:"flex", justifyContent:"center", alignItems:"center", height:"80vh" }}>
      <svg
        viewBox={`0 0 ${containerWidth} ${height}`}
        style={{
          width: "100%",
          height: "auto",
          background: "#fff",
          fontFamily: "Poppins, Arial, sans-serif"
        }}
      >
        {/* X Axis */}
        <line
          x1={lineStart - 50}
          y1={axisY}
          x2={lineEnd - 5}
          y2={axisY}
          stroke="#444"
          strokeWidth={2}
          markerStart="url(#arrowStart)"
          markerEnd="url(#arrowEnd)"
        />

        {/* Bars */}
        {series.map((bar, i) => {
          const x = lineStart + i * (BAR_WIDTH + BAR_GAP) - BAR_WIDTH / 2;
          const barHeight = animatedHeights[i];
          const y = axisY - barHeight;

          return (
            <g key={i}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={BAR_WIDTH}
                height={barHeight}
                fill={bar.color}
                rx={10}
                style={{
                  transition: `height ${ANIMATION_DURATION}ms cubic-bezier(.4,2,.6,1), y ${ANIMATION_DURATION}ms cubic-bezier(.4,2,.6,1)`
                }}
                onMouseEnter={() =>
                  setTooltip({
                    x: x + BAR_WIDTH / 2,
                    y: y - 24,
                    value: bar.value,
                    label: bar.label,
                    color: bar.color
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              />
              {/* Value */}
              <text
                x={x + BAR_WIDTH / 2}
                y={y + 40}
                fontSize={VALUE_FONT_SIZE}
                fontWeight="bold"
                fill="#333"
                textAnchor="middle"
              >
                {animatedValues[i]}%
              </text>
              {/* Axis node */}
              <circle
                cx={x + BAR_WIDTH / 2}
                cy={axisY}
                r={NODE_RADIUS - 2}
                fill="#333"
              />
              {/* Label */}
              <text
                x={x + BAR_WIDTH / 2}
                y={axisY + NODE_RADIUS + 30}
                fontSize={LABEL_FONT_SIZE}
                fontWeight="bold"
                textAnchor="middle"
              >
                {bar.label}
              </text>
            </g>
          );
        })}

        {/* Arrow markers */}
        <defs>
          <marker
            id="arrowStart"
            markerWidth="6"
            markerHeight="6"
            refX="3"
            refY="3"
            orient="auto"
          >
            <polygon points="6,0 0,3 6,6" fill="#333" />
          </marker>
          <marker
            id="arrowEnd"
            markerWidth="6"
            markerHeight="6"
            refX="3"
            refY="3"
            orient="auto"
          >
            <polygon points="0,0 6,3 0,6" fill="#333" />
          </marker>
        </defs>

        {/* Tooltip */}
        {renderTooltip()}
      </svg>
    </div>
  );
}
