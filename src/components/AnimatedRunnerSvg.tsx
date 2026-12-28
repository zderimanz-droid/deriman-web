"use client";

import { memo, type CSSProperties } from "react";

interface AnimatedRunnerSvgProps {
  color: string;
  glowColor: string;
  isRunning: boolean;
  speedKmh: number;
}

/**
 * Calcula la duración del ciclo completo de zancada (2 pasos) según la velocidad real.
 * Más velocidad -> menor duración -> mayor cadencia visual.
 */
function getStrideDurationSec(speedKmh: number): number {
  const clamped = Math.max(8, Math.min(25, speedKmh));
  return Number((0.8 - ((clamped - 8) / 17) * 0.39).toFixed(3));
}

export const AnimatedRunnerSvg = memo(function AnimatedRunnerSvg({
  color,
  glowColor,
  isRunning,
  speedKmh,
}: AnimatedRunnerSvgProps) {
  const durationSec = getStrideDurationSec(speedKmh);
  const svgStyle = {
    filter: `drop-shadow(0 0 6px ${glowColor})`,
    "--stride-duration": `${durationSec}s`,
  } as CSSProperties;

  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={isRunning ? "runner-svg runner-running" : "runner-svg"}
      style={svgStyle}
    >
      <g className="runner-body">
        {/* Brazo trasero (opuesto al brazo frontal) */}
        <g transform="translate(17.2 10.4)" opacity="0.52">
          <g className="runner-arm-b">
            <path
              d="M0 0 L-0.4 4.1 L2.9 3.4"
              stroke={color}
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Pierna trasera articulada (cadera -> rodilla -> pie) */}
        <g transform="translate(14.0 16.4)" opacity="0.52">
          <g className="runner-thigh-b">
            <line
              x1="0"
              y1="0"
              x2="1.0"
              y2="5.5"
              stroke={color}
              strokeWidth="2.15"
              strokeLinecap="round"
            />
            <g transform="translate(1.0 5.5)">
              <g className="runner-shin-b">
                <line
                  x1="0"
                  y1="0"
                  x2="-1.1"
                  y2="5.3"
                  stroke={color}
                  strokeWidth="1.95"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>
        </g>

        {/* Cabeza */}
        <circle cx="19.1" cy="6.2" r="2.2" fill={color} />

        {/* Torso inclinado hacia delante */}
        <line
          x1="17.4"
          y1="9.8"
          x2="14.0"
          y2="16.4"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Pierna frontal articulada (cadera -> rodilla -> pie) */}
        <g transform="translate(14.0 16.4)">
          <g className="runner-thigh-a">
            <line
              x1="0"
              y1="0"
              x2="1.0"
              y2="5.5"
              stroke={color}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <g transform="translate(1.0 5.5)">
              <g className="runner-shin-a">
                <line
                  x1="0"
                  y1="0"
                  x2="-1.1"
                  y2="5.3"
                  stroke={color}
                  strokeWidth="2.0"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>
        </g>

        {/* Brazo frontal */}
        <g transform="translate(17.2 10.4)">
          <g className="runner-arm-a">
            <path
              d="M0 0 L-0.4 4.1 L2.9 3.4"
              stroke={color}
              strokeWidth="1.95"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
    </svg>
  );
});
