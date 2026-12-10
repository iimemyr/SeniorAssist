"use client";

import { ArrowBigUp, Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";

const controlClass =
  "block w-full rounded-xl border-2 border-line-strong bg-surface px-4 text-lg text-ink placeholder:text-ink-muted focus:border-primary aria-[invalid=true]:border-status-declined";

type FieldShell = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
  /** Spans both columns when placed in a two-column form grid. */
  wide?: boolean;
};

function Shell({ id, label, hint, error, optional, wide, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="block text-lg font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-ink-muted"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mt-1 text-base text-ink-muted">{hint}</p>}
      {children}
      {error && <p id={`${id}-error`} className="mt-2 text-base font-semibold text-status-declined">{error}</p>}
    </div>
  );
}

function describedBy(id: string, hint: unknown, error: unknown) {
  return [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
}

/** Text input with its label above it, an optional hint, and an error in words. 56px tall. Pass `id` to link to it (e.g. from an error summary). */
export function TextField({ label, hint, error, optional, wide, className = "", id: givenId, ...props }: FieldShell & ComponentProps<"input">) {
  const autoId = useId();
  const id = givenId ?? autoId;
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} wide={wide}>
      <input id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} mt-2 min-h-14 ${className}`} {...props} />
    </Shell>
  );
}

/**
 * Password input with an eye button inside its right edge, so people can check what they typed.
 * The eye appears with the first letter typed (or filled in by the browser) and then stays, so it never
 * jumps away under a finger; its space is kept from the start so the box does not change size.
 * Also warns when Caps Lock is on (a common reason a correct password is refused).
 */
export function PasswordField({ label, hint, error, optional, wide, className = "", id: givenId, onKeyUp, onBlur, onChange, ...props }: FieldShell & Omit<ComponentProps<"input">, "type">) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [typed, setTyped] = useState(false);
  const hasText = typed || (typeof props.value === "string" && props.value.length > 0);
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} wide={wide}>
      <div className="relative mt-2">
        <input id={id} type={visible ? "text" : "password"} aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy(id, hint, error), capsLock ? `${id}-caps` : ""].filter(Boolean).join(" ") || undefined}
          onChange={(event) => { if (event.target.value) setTyped(true); onChange?.(event); }}
          onKeyUp={(event) => { setCapsLock(event.getModifierState("CapsLock")); onKeyUp?.(event); }}
          onBlur={(event) => { setCapsLock(false); onBlur?.(event); }}
          className={`${controlClass} min-h-14 pr-16 ${className}`} {...props} />
        {hasText && (
          // One way of saying the state: a fixed name ("Show password") and pressed / not pressed.
          <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-controls={id} aria-label="Show password"
            title={visible ? "Hide password" : "Show password"}
            className="absolute right-1.5 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-lg text-primary hover:bg-primary-tint">
            {visible ? <EyeOff aria-hidden className="size-6" /> : <Eye aria-hidden className="size-6" />}
          </button>
        )}
      </div>
      {capsLock && (
        <p id={`${id}-caps`} role="status" className="mt-2 inline-flex items-center gap-2 rounded-lg bg-status-pending-bg px-3 py-1.5 text-base font-semibold text-status-pending">
          <ArrowBigUp aria-hidden className="size-5" />Caps Lock is on. Your password may be typed in capital letters.
        </p>
      )}
    </Shell>
  );
}

/** Drop-down list with its label above it. */
export function SelectField({ label, hint, error, optional, wide, className = "", children, ...props }: FieldShell & ComponentProps<"select">) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} wide={wide}>
      <select id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} mt-2 min-h-14 ${className}`} {...props}>
        {children}
      </select>
    </Shell>
  );
}

/** Multi-line text box with its label above it. */
export function TextAreaField({ label, hint, error, optional, wide, className = "", rows = 4, ...props }: FieldShell & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} wide={wide}>
      <textarea id={id} rows={rows} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)}
        className={`${controlClass} mt-2 py-3 leading-relaxed ${className}`} {...props} />
    </Shell>
  );
}
