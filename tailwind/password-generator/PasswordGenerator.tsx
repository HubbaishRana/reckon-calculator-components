/*! Password Generator · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. */
'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { accentStyle, createPasswordGenerator, type PasswordGenerator as Api, type PasswordGeneratorOptions } from './password-generator';

export type PasswordGeneratorProps = Partial<PasswordGeneratorOptions> & {
  className?: string;
  /** Component color (hex). Default #72b4bb; ink color is picked automatically. */
  accent?: string;
};

/**
 * Password Generator. Pass the same options as createPasswordGenerator(); a ref gives you its API.
 * Changing a (non-function) prop re-creates the component; callbacks always call the latest prop.
 */
export const PasswordGenerator = forwardRef<Api | null, PasswordGeneratorProps>(function PasswordGenerator({ className, accent, ...options }, ref) {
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
    api.current = createPasswordGenerator(host.current!, opts as unknown as PasswordGeneratorOptions);
    return () => api.current?.destroy();
  }, [key]);

  return <div ref={host} className={className} style={accent ? (accentStyle(accent) as React.CSSProperties) : undefined} />;
});

export default PasswordGenerator;
