"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { useRingAnimation } from "@/lib/use-ring-animation"

type DualRingProps = {
  outerPercent: number
  innerPercent: number
  outerLabel?: string
  innerLabel?: string
  size?: number
}

export function DualRing({
  outerPercent,
  innerPercent,
  outerLabel = "spent",
  innerLabel = "month elapsed",
  size = 120,
}: DualRingProps) {
  const [hovered, setHovered] = useState(false)
  const center = size / 2
  const outerRadius = size / 2 - 12
  const innerRadius = size / 2 - 26

  const { circleRef: outerRef, circumference: outerCircumference } =
    useRingAnimation(outerPercent, outerRadius)
  const { circleRef: innerRef, circumference: innerCircumference } =
    useRingAnimation(innerPercent, innerRadius)

  return (
    <div className="relative">
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        animate={{ scale: hovered ? 1.12 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        className="cursor-pointer"
      >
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
      </motion.div>

      {/* Tooltip on hover */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 bg-white text-stone-700 rounded-lg shadow-lg px-3 py-2 text-xs whitespace-nowrap z-10"
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-white border-2 border-[#5a8a6a]" />
            <span>{Math.round(outerPercent)}% {outerLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#c4dbb0]" />
            <span>{Math.round(innerPercent)}% {innerLabel}</span>
          </div>
        </motion.div>
      )}
    </div>
  )
}
