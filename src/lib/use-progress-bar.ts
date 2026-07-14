"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { animate } from "animejs"
import { useReducedMotion } from "./use-reduced-motion"

export function useProgressBar(percentage: number, duration = 500, delay = 0) {
  const reducedMotion = useReducedMotion()
  const [hasAnimated, setHasAnimated] = useState(false)
  const elementRef = useRef<HTMLDivElement | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)

  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }

      if (!node) {
        elementRef.current = null
        return
      }

      elementRef.current = node

      if (reducedMotion) {
        node.style.width = percentage + "%"
        setHasAnimated(true)
        return
      }

      node.style.width = "0%"

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            animate(node, {
              width: ["0%", percentage + "%"],
              duration,
              delay,
              ease: "outCubic",
            })
            setHasAnimated(true)
            observerRef.current?.disconnect()
          }
        },
        { threshold: 0.3 }
      )

      observerRef.current.observe(node)
    },
    [percentage, duration, reducedMotion]
  )

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect()
    }
  }, [])

  return { ref, hasAnimated }
}
