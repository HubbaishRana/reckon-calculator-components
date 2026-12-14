/*! Pomodoro Timer · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { accentStyle, createPomodoroTimer, type PomodoroTimer as Api, type PomodoroTimerOptions } from './pomodoro-timer';

export type PomodoroTimerProps = Partial<PomodoroTimerOptions> & {
  className?: string;
  /** Component color (hex). Default #72b4bb; ink color is picked automatically. */
  accent?: string;
};

/**
 * Pomodoro Timer. Pass the same options as createPomodoroTimer(); a ref gives you its API.
 * Changing a (non-function) prop re-creates the component; callbacks always call the latest prop.
 */
export const PomodoroTimer = forwardRef<Api | null, PomodoroTimerProps>(function PomodoroTimer({ className, accent, ...options }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const latest = useRef(options);
  latest.current = options;
  const key = JSON.stringify(options, (_k, v) => (typeof v === 'function' ? undefined : v));
  useImperativeHandle(ref, () => api.current as Api, [key]);

  useEffect(() => {
    // callbacks forward to the latest props without re-creating the component
    const opts: Record<string, unknown> = { ...latest.current };
    for (const [k, v] of Object.entries(opts)) {
      if (typeof v === 'function') opts[k] = (...a: unknown[]) => (latest.current as Record<string, (...x: unknown[]) => unknown>)[k]?.(...a);
    }
    api.current = createPomodoroTimer(host.current!, opts as unknown as PomodoroTimerOptions);
    return () => api.current?.destroy();
  }, [key]);

  return <div ref={host} className={className} style={accent ? (accentStyle(accent) as React.CSSProperties) : undefined} />;
});

export default PomodoroTimer;
