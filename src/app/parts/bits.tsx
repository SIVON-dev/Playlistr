import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { LINKS } from '@/config';

export const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

/** Playlistr's mark: one pile of songs sorted into three. */
export function Mark() {
  const col = (x: number, n: number, cls: string) => Array.from({ length: n }, (_, i) => <rect key={i} class={cls} x={x} y={23 - i * 4.4} width="7.4" height="3" rx=".7" />);
  return (
    <svg class="mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      {col(1, 3, 'm1')}
      {col(10.3, 6, 'm2')}
      {col(19.6, 4, 'm3')}
    </svg>
  );
}

/** Spotify's rules: people accept the terms and see the privacy policy before they connect. Goes under every first Connect button. */
export const Agreement = () => (
  <p class="hint">
    By connecting you agree to the{' '}
    <a href={LINKS.terms} target="_blank" rel="noreferrer">
      terms of use
    </a>{' '}
    and{' '}
    <a href={LINKS.privacy} target="_blank" rel="noreferrer">
      privacy policy
    </a>
    .
  </p>
);

/** A modal that uses the browser's own dialog element, so Escape, focus and screen readers work by themselves. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ComponentChildren; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      class={wide ? 'modal wide' : 'modal'}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <div class="modal-in">
        <div class="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" class="btn small" onClick={() => ref.current?.close()}>
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Switch({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label class="switch">
      <span>
        <span class="switch-label">{label}</span>
        {hint && <span class="hint">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.currentTarget.checked)} />
    </label>
  );
}

/** Row window for long lists that scroll with the page: only what can be seen is in the document. */
export function useRows(total: number, height: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState({ from: 0, to: 30 });
  useEffect(() => {
    const look = () => {
      const el = ref.current;
      if (!el) return;
      const top = -el.getBoundingClientRect().top;
      const from = Math.max(0, Math.floor(top / height) - 6);
      const to = Math.min(total, Math.ceil((top + innerHeight) / height) + 6);
      setRange((r) => (r.from === from && r.to === to ? r : { from, to: Math.max(to, from) }));
    };
    look();
    addEventListener('scroll', look, { passive: true });
    addEventListener('resize', look);
    return () => {
      removeEventListener('scroll', look);
      removeEventListener('resize', look);
    };
  }, [total, height]);
  return { ref, ...range };
}
