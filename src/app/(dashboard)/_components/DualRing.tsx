"use client"

import { useRingAnimation } from "@/lib/use-ring-animation"

type DualRingProps = {
  outerPercent: number
  innerPercent: number
  size?: number
}

export function DualRing({ outerPercent, innerPercent, size = 120 }: DualRingProps) {
  const center = size / 2
  const outerRadius = size / 2 - 12
  const innerRadius = size / 2 - 26

  const { circleRef: outerRef, circumference: outerCircumference } =
    useRingAnimation(outerPercent, outerRadius)
  const { circleRef: innerRef, circumference: innerCircumference } =
    useRingAnimation(innerPercent, innerRadius)

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      {/* Outer track */}
      <circle
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={10}
      />
      {/* Outer animated */}
      <circle
        ref={outerRef}
        cx={center}
        cy={center}
        r={outerRadius}
        fill="none"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth={10}
        strokeDasharray={outerCircumference}
        strokeDashoffset={outerCircumference}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`}
      />
      {/* Inner track */}
      <circle
        cx={center}
        cy={center}
        r={innerRadius}
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={7}
      />
      {/* Inner animated */}
      <circle
        ref={innerRef}
        cx={center}
        cy={center}
        r={innerRadius}
        fill="none"
        stroke="#c4dbb0"
        strokeWidth={7}
        strokeDasharray={innerCircumference}
        strokeDashoffset={innerCircumference}
        strokeLinecap="round"
        transform={`rotate(-90 ${center} ${center})`}
      />
      {/* Center text */}
      <text
        x={center}
        y={center - 4}
        textAnchor="middle"
        fill="white"
        fontSize={size * 0.15}
        fontWeight="bold"
      >
        {Math.round(outerPercent)}%
      </text>
      <text
        x={center}
        y={center + 12}
        textAnchor="middle"
        fill="rgba(255,255,255,0.7)"
        fontSize={size * 0.07}
      >
        used
      </text>
    </svg>
  )
}
