'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { useSite } from '#/components/site-provider'
import { sharedText } from '#/lib/i18n/shared'
import { cn } from '#/lib/utils'

const SHOW_DELAY_MS = 120
const MIN_VISIBLE_MS = 300
const FINISH_MS = 160

type Phase = 'idle' | 'active' | 'finishing'

/**
 * Thin bar pinned to the top edge while a client-side navigation is loading.
 * It waits a beat so fast transitions never flash, then guarantees a short
 * visible run so the user always registers that something happened.
 */
export function NavigationProgress() {
  const { locale } = useSite()
  const isLoading = useRouterState({ select: (state) => state.isLoading })
  const [phase, setPhase] = useState<Phase>('idle')
  const phaseRef = useRef<Phase>('idle')
  const shownAtRef = useRef(0)
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (isLoading) {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
        resetTimerRef.current = null
      }

      if (phaseRef.current === 'idle' || phaseRef.current === 'finishing') {
        if (phaseRef.current === 'finishing') {
          phaseRef.current = 'idle'
          setPhase('idle')
        }
        showTimerRef.current = setTimeout(() => {
          showTimerRef.current = null
          shownAtRef.current = Date.now()
          phaseRef.current = 'active'
          setPhase('active')
        }, SHOW_DELAY_MS)
      }

      return () => {
        if (showTimerRef.current) {
          clearTimeout(showTimerRef.current)
          showTimerRef.current = null
        }
      }
    }

    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current)
      showTimerRef.current = null
    }

    if (phaseRef.current !== 'active') return

    const elapsed = Date.now() - shownAtRef.current
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed)

    finishTimerRef.current = setTimeout(() => {
      finishTimerRef.current = null
      phaseRef.current = 'finishing'
      setPhase('finishing')
      resetTimerRef.current = setTimeout(() => {
        resetTimerRef.current = null
        phaseRef.current = 'idle'
        setPhase('idle')
      }, FINISH_MS)
    }, wait)

    return () => {
      if (finishTimerRef.current) {
        clearTimeout(finishTimerRef.current)
        finishTimerRef.current = null
      }
    }
  }, [isLoading])

  useEffect(
    () => () => {
      if (showTimerRef.current) clearTimeout(showTimerRef.current)
      if (finishTimerRef.current) clearTimeout(finishTimerRef.current)
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    },
    [],
  )

  return (
    <div
      role="progressbar"
      aria-label={sharedText[locale].loadingPage}
      aria-hidden={phase === 'idle'}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden"
    >
      <div
        className={cn(
          'h-full origin-left bg-primary',
          phase === 'idle' && 'scale-x-0 opacity-0',
          phase === 'active' &&
            'scale-x-[0.72] opacity-100 transition-[transform] duration-[1400ms] ease-out',
          phase === 'finishing' &&
            'scale-x-100 opacity-100 transition-transform duration-150 ease-out',
        )}
      />
    </div>
  )
}
