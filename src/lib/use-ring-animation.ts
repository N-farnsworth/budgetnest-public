"use client"

import { useRef, useEffect } from "react"
import { animate } from "animejs"
import { useReducedMotion } from "./use-reduced-motion"

export function useRingAnimation(percentage: number, radius: number, duration = 400) {
  const circleRef = useRef<SVGCircleElement>(null)
  const instanceRef = useRef<ReturnType<typeof animate> | null>(null)
  const reducedMotion = useReducedMotion()
  const circumference = 2 * Math.PI * radius
  const targetOffset = circumference * (1 - percentage / 100)

  useEffect(() => {
    if (!circleRef.current) return

    if (reducedMotion) {
      circleRef.current.style.strokeDashoffset = String(targetOffset)
      return
    }

    instanceRef.current = animate(circleRef.current, {
      strokeDashoffset: [circumference, targetOffset],
      duration,
      ease: "outCubic",
    })

    return () => {
      instanceRef.current?.pause()
    }
  }, [percentage, circumference, targetOffset, duration, reducedMotion])

  return { circleRef, circumference }
}
