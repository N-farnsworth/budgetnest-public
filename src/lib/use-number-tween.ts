"use client"

import { useState, useRef, useEffect } from "react"
import { animate } from "animejs"
import { useReducedMotion } from "./use-reduced-motion"

export function useNumberTween(
  target: number,
  duration = 300,
  formatter: (n: number) => string = String
): string {
  const reducedMotion = useReducedMotion()
  const [display, setDisplay] = useState(() => formatter(target))
  const objRef = useRef({ value: target })
  const instanceRef = useRef<ReturnType<typeof animate> | null>(null)

  useEffect(() => {
    if (reducedMotion) {
      objRef.current.value = target
      setDisplay(formatter(target))
      return
    }

    instanceRef.current = animate(objRef.current, {
      value: target,
      duration,
      ease: "outCubic",
      onUpdate: () => setDisplay(formatter(Math.round(objRef.current.value))),
    })

    return () => {
      instanceRef.current?.pause()
    }
  }, [target, duration, formatter, reducedMotion])

  return display
}
