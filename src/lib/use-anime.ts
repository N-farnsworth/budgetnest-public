"use client"

import { useEffect, useRef } from "react"
import { animate } from "animejs"
import { useReducedMotion } from "./use-reduced-motion"

type AnimeTarget = Element | null
type AnimateParams = Record<string, unknown>

export function useAnime(
  targetRef: React.RefObject<AnimeTarget>,
  params: AnimateParams
) {
  const instanceRef = useRef<ReturnType<typeof animate> | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!targetRef.current) return

    if (reducedMotion) {
      const el = targetRef.current as HTMLElement
      for (const [key, val] of Object.entries(params)) {
        if (Array.isArray(val)) {
          el.style.setProperty(key, String(val[val.length - 1]))
        } else if (typeof val === "number" || typeof val === "string") {
          el.style.setProperty(key, String(val))
        }
      }
      return
    }

    instanceRef.current = animate(targetRef.current, params as any)

    return () => {
      instanceRef.current?.pause()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return instanceRef
}
