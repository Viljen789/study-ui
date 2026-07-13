import {
  createElement,
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const cx = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(" ");

export type Tone = "brand" | "review" | "success" | "neutral" | "danger";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  tone?: Tone;
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    children,
    variant = "secondary",
    size = "md",
    tone = "brand",
    loading = false,
    startIcon,
    endIcon,
    disabled,
    className,
    type = "button",
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx("sui-button", `sui-button--${variant}`, `sui-button--${size}`, `sui-tone--${tone}`, className)}
      {...rest}
    >
      {loading ? <Spinner decorative /> : startIcon}
      <span className="sui-button__label">{children}</span>
      {!loading && endIcon}
    </button>
  );
});

export type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "aside" | "li";
  level?: 0 | 1 | 2 | 3;
  elevation?: 0 | 1 | 2 | 3;
  inset?: boolean;
};

export function Surface({ as = "div", level = 1, elevation = 0, inset, className, ...rest }: SurfaceProps) {
  return createElement(as, {
    ...rest,
    className: cx("sui-surface", `sui-surface--level-${level}`, `sui-surface--elevation-${elevation}`, inset && "sui-surface--inset", className),
  });
}

export type CardProps = SurfaceProps & {
  interactive?: boolean;
  padded?: boolean;
  accent?: string;
};

export function Card({ interactive, padded = true, accent, className, style, ...rest }: CardProps) {
  return (
    <Surface
      {...rest}
      style={{ ...style, ...(accent ? { "--sui-card-accent": accent } : {}) } as CSSProperties}
      className={cx("sui-card", padded && "sui-card--padded", interactive && "sui-card--interactive", accent && "sui-card--accented", className)}
    />
  );
}

export function Badge({ children, tone = "neutral", variant = "status", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; variant?: "status" | "tag" | "count" }) {
  return <span className={cx("sui-badge", `sui-badge--${variant}`, `sui-tone--${tone}`, className)} {...rest}>{children}</span>;
}

export function Eyebrow({ children, tone = "neutral", as = "span", casing = "caps", className, ...rest }: HTMLAttributes<HTMLElement> & { tone?: Tone; as?: "span" | "p" | "div"; casing?: "sentence" | "caps" }) {
  return createElement(as, { ...rest, className: cx("sui-eyebrow", `sui-eyebrow--${casing}`, `sui-tone--${tone}`, className) }, children);
}

export function MetricGroup({ children, className, ...rest }: HTMLAttributes<HTMLDListElement>) {
  return <dl className={cx("sui-metrics", className)} {...rest}>{children}</dl>;
}

export function Metric({ label, value, suffix, detail, tone = "neutral", className, ...rest }: HTMLAttributes<HTMLDivElement> & { label: ReactNode; value: ReactNode; suffix?: ReactNode; detail?: ReactNode; tone?: Tone }) {
  return (
    <div className={cx("sui-metric", `sui-tone--${tone}`, className)} {...rest}>
      <dt className="sui-metric__label">{label}</dt>
      <dd className="sui-metric__reading"><span className="sui-metric__value">{value}</span>{suffix && <span className="sui-metric__suffix">{suffix}</span>}</dd>
      {detail && <dd className="sui-metric__detail">{detail}</dd>}
    </div>
  );
}

export type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  wrapperClassName?: string;
};

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { id, label, hint, error, leading, trailing, className, wrapperClassName, disabled, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={cx("sui-field", wrapperClassName)}>
      {label && <label className="sui-field__label" htmlFor={inputId}>{label}</label>}
      <div className={cx("sui-field__control", !!error && "sui-field__control--error", disabled && "sui-field__control--disabled")}>
        {leading && <span className="sui-field__adornment">{leading}</span>}
        <input ref={ref} id={inputId} disabled={disabled} aria-invalid={!!error || undefined} aria-describedby={helpId} className={cx("sui-field__input", className)} {...rest} />
        {trailing && <span className="sui-field__adornment">{trailing}</span>}
      </div>
      {error ? <p id={`${inputId}-error`} role="alert" className="sui-field__error">{error}</p> : hint ? <p id={`${inputId}-hint`} className="sui-field__hint">{hint}</p> : null}
    </div>
  );
});

export const Input = Field;

export function ProgressBar({ value, max = 100, tone = "brand", label, className }: { value: number; max?: number; tone?: Tone; label?: string; className?: string }) {
  const percent = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div className={cx("sui-progress", `sui-tone--${tone}`, className)} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, value))}>
      <span className="sui-progress__fill" style={{ transform: `scaleX(${percent / 100})` }} />
    </div>
  );
}

export function ProgressRing({ value, max = 100, size = 92, tone = "brand", label, children }: { value: number; max?: number; size?: number; tone?: Tone; label?: string; children?: ReactNode }) {
  const percent = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div className={cx("sui-progress-ring", `sui-tone--${tone}`)} style={{ width: size, height: size, "--sui-progress-value": `${percent * 3.6}deg` } as CSSProperties} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, value))}>
      <div className="sui-progress-ring__center">{children ?? `${Math.round(percent)}%`}</div>
    </div>
  );
}

export type TabItem = { id: string; label: ReactNode; content: ReactNode; disabled?: boolean };

export function Tabs({ tabs, activeId, defaultActiveId, onChange, ariaLabel = "Sections", className }: { tabs: TabItem[]; activeId?: string; defaultActiveId?: string; onChange?: (id: string) => void; ariaLabel?: string; className?: string }) {
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.id ?? "";
  const [internalId, setInternalId] = useState(defaultActiveId ?? firstEnabled);
  const selectedId = activeId ?? internalId;
  const selected = tabs.find((tab) => tab.id === selectedId && !tab.disabled) ?? tabs.find((tab) => !tab.disabled);
  const baseId = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = useMemo(() => tabs.filter((tab) => !tab.disabled), [tabs]);
  const select = (id: string) => {
    if (activeId === undefined) setInternalId(id);
    onChange?.(id);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = enabled.findIndex((tab) => tab.id === selected?.id);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % enabled.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else return;
    event.preventDefault();
    const target = enabled[next];
    if (target) { select(target.id); refs.current[target.id]?.focus(); }
  };
  if (!selected) return null;
  return (
    <div className={cx("sui-tabs", className)}>
      <div className="sui-tabs__list" role="tablist" aria-label={ariaLabel} onKeyDown={onKeyDown}>
        {tabs.map((tab) => <button key={tab.id} ref={(node) => { refs.current[tab.id] = node; }} id={`${baseId}-${tab.id}-tab`} type="button" role="tab" disabled={tab.disabled} aria-selected={selected.id === tab.id} aria-controls={`${baseId}-${tab.id}-panel`} tabIndex={selected.id === tab.id ? 0 : -1} className="sui-tabs__tab" onClick={() => select(tab.id)}>{tab.label}</button>)}
      </div>
      <div id={`${baseId}-${selected.id}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${selected.id}-tab`} className="sui-tabs__panel">{selected.content}</div>
    </div>
  );
}

const focusableSelector = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function Sheet({ open, onClose, title, description, children, placement = "center", closeLabel = "Close" }: { open: boolean; onClose: () => void; title: ReactNode; description?: ReactNode; children: ReactNode; placement?: "center" | "bottom" | "right"; closeLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(focusableSelector)?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const nodes = Array.from(ref.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="sui-sheet__backdrop" onMouseDown={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} className={cx("sui-sheet", `sui-sheet--${placement}`)} onMouseDown={(event) => event.stopPropagation()}>
        <header className="sui-sheet__header"><div><h2 id={titleId} className="sui-sheet__title">{title}</h2>{description && <p id={descriptionId} className="sui-sheet__description">{description}</p>}</div><button type="button" className="sui-sheet__close" onClick={onClose} aria-label={closeLabel}>×</button></header>
        <div className="sui-sheet__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function EmptyState({ icon, title, description, action, tone = "neutral", className }: { icon?: ReactNode; title: ReactNode; description?: ReactNode; action?: ReactNode; tone?: Tone; className?: string }) {
  return <div className={cx("sui-empty", `sui-tone--${tone}`, className)}>{icon && <div className="sui-empty__icon">{icon}</div>}<h3 className="sui-empty__title">{title}</h3>{description && <div className="sui-empty__description">{description}</div>}{action && <div className="sui-empty__action">{action}</div>}</div>;
}

export function Skeleton({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cx("sui-skeleton", className)} {...rest} />;
}

export function Spinner({ label, decorative = false, className }: { label?: string; decorative?: boolean; className?: string }) {
  return <span className={cx("sui-spinner-wrap", className)} role={decorative ? undefined : "status"}><span className="sui-spinner" aria-hidden="true" />{label && <span>{label}</span>}</span>;
}

export function ThemeToggle({ theme, onChange, lightLabel = "Light", darkLabel = "Dark", className }: { theme: "light" | "dark"; onChange: (theme: "light" | "dark") => void; lightLabel?: ReactNode; darkLabel?: ReactNode; className?: string }) {
  const dark = theme === "dark";
  return <button type="button" role="switch" aria-checked={dark} className={cx("sui-theme-toggle", className)} onClick={() => onChange(dark ? "light" : "dark")}><span className="sui-theme-toggle__track"><span className="sui-theme-toggle__thumb" /></span><span>{dark ? darkLabel : lightLabel}</span></button>;
}
