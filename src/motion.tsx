import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Button } from "./primitives";
import type { Tone } from "./primitives";

const cx = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(" ");
type MotionElement = "div" | "main" | "header" | "footer" | "nav" | "section" | "article" | "aside" | "span" | "ul" | "ol" | "li";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);
  return reduced;
}

function useInView<T extends HTMLElement>(once: boolean, threshold: number, disabled: boolean) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(disabled);
  useEffect(() => {
    if (disabled) {
      setVisible(true);
      return;
    }
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && once) observer.disconnect();
    }, { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [disabled, once, threshold]);
  return { ref, visible };
}

export type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: MotionElement;
  delay?: number;
  distance?: number;
  direction?: "up" | "down" | "none";
  duration?: number;
  once?: boolean;
  threshold?: number;
  disabled?: boolean;
};

export function Reveal({ as = "div", delay = 0, distance = 12, direction = "up", duration = 560, once = true, threshold = 0.12, disabled = false, className, style, children, ...rest }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, visible } = useInView<HTMLElement>(once, threshold, disabled || reduced);
  return createElement(as, {
    ...rest,
    ref,
    className: cx("sui-reveal", `sui-reveal--${direction}`, visible && "sui-reveal--visible", className),
    style: { ...style, "--sui-reveal-delay": `${delay}ms`, "--sui-reveal-distance": `${distance}px`, "--sui-reveal-duration": `${duration}ms` } as CSSProperties,
  }, children);
}

export type StaggerProps = HTMLAttributes<HTMLElement> & {
  as?: MotionElement;
  delayStep?: number;
  initialDelay?: number;
  once?: boolean;
  threshold?: number;
  disabled?: boolean;
};

export function Stagger({ as = "div", delayStep = 70, initialDelay = 0, once = true, threshold = 0.08, disabled = false, className, style, children, ...rest }: StaggerProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, visible } = useInView<HTMLElement>(once, threshold, disabled || reduced);
  return createElement(as, {
    ...rest,
    ref,
    className: cx("sui-stagger", visible && "sui-stagger--visible", className),
    style: { ...style, "--sui-stagger-step": `${delayStep}ms`, "--sui-stagger-initial": `${initialDelay}ms` } as CSSProperties,
  }, children);
}

export type AnimatedNumberProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  value: number;
  from?: number;
  duration?: number;
  decimals?: number;
  formatter?: (value: number) => ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  announce?: boolean;
};

export function AnimatedNumber({ value, from, duration = 560, decimals = 0, formatter, prefix, suffix, announce = false, className, ...rest }: AnimatedNumberProps) {
  const reduced = usePrefersReducedMotion();
  const previousTarget = useRef(from ?? value);
  const [displayed, setDisplayed] = useState(from ?? value);
  useEffect(() => {
    const start = previousTarget.current;
    previousTarget.current = value;
    if (reduced || duration <= 0 || start === value) {
      setDisplayed(value);
      return;
    }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(start + (value - start) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, reduced, value]);
  const rounded = Number(displayed.toFixed(decimals));
  const content = formatter ? formatter(rounded) : rounded.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span {...rest} className={cx("sui-animated-number", className)} aria-live={announce ? "polite" : "off"} aria-label={String(value)}>{prefix}{content}{suffix}</span>;
}

export type CompletionMarkProps = HTMLAttributes<HTMLSpanElement> & {
  complete: boolean;
  size?: number;
  tone?: Tone;
  label?: string;
};

export function CompletionMark({ complete, size = 48, tone = "success", label, className, style, ...rest }: CompletionMarkProps) {
  return (
    <span
      {...rest}
      className={cx("sui-completion-mark", `sui-tone--${tone}`, complete && "sui-completion-mark--complete", className)}
      style={{ ...style, width: size, height: size }}
      role="img"
      aria-label={label ?? (complete ? "Complete" : "Not complete")}
    >
      <svg aria-hidden="true" viewBox="0 0 48 48">
        <circle className="sui-completion-mark__circle" cx="24" cy="24" r="20" />
        <path className="sui-completion-mark__check" d="m15.5 24.5 5.5 5.5 12-13" />
      </svg>
    </span>
  );
}

export function ProgressTransition({ complete, tone = "success", className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { complete: boolean; tone?: Tone }) {
  return <div {...rest} className={cx("sui-progress-transition", `sui-tone--${tone}`, complete && "sui-progress-transition--complete", className)}>{children}</div>;
}

export type StepperItem = {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  content: ReactNode;
  optional?: boolean;
};

export type StepperProps = {
  steps: StepperItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  onComplete?: () => void;
  allowStepNavigation?: boolean;
  backLabel?: ReactNode;
  nextLabel?: ReactNode;
  completeLabel?: ReactNode;
  className?: string;
  ariaLabel?: string;
};

export function Stepper({ steps, activeId, defaultActiveId, onChange, onComplete, allowStepNavigation = true, backLabel = "Back", nextLabel = "Continue", completeLabel = "Finish", className, ariaLabel = "Progress" }: StepperProps) {
  const [internalId, setInternalId] = useState(defaultActiveId ?? steps[0]?.id ?? "");
  const selectedId = activeId ?? internalId;
  const activeIndex = Math.max(0, steps.findIndex((step) => step.id === selectedId));
  const active = steps[activeIndex];
  const select = (index: number) => {
    const target = steps[index];
    if (!target) return;
    if (activeId === undefined) setInternalId(target.id);
    onChange?.(target.id);
  };
  if (!active) return null;
  return (
    <div className={cx("sui-stepper", className)} style={{ "--sui-step-count": steps.length } as CSSProperties}>
      <ol className="sui-stepper__steps" aria-label={ariaLabel}>
        {steps.map((step, index) => {
          const state = index < activeIndex ? "complete" : index === activeIndex ? "current" : "upcoming";
          return (
            <li key={step.id} className="sui-stepper__step" data-state={state}>
              <button type="button" className="sui-stepper__step-button" onClick={() => select(index)} disabled={!allowStepNavigation || index > activeIndex + 1} aria-current={state === "current" ? "step" : undefined}>
                <span className="sui-stepper__index" aria-hidden="true">{state === "complete" ? "✓" : index + 1}</span>
                <span className="sui-stepper__label">{step.label}{step.optional && <small>Optional</small>}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="sui-stepper__panel" key={active.id}>
        {active.description && <p className="sui-stepper__description">{active.description}</p>}
        {active.content}
      </div>
      <div className="sui-stepper__actions">
        <Button variant="ghost" onClick={() => select(activeIndex - 1)} disabled={activeIndex === 0}>{backLabel}</Button>
        <Button variant="primary" onClick={() => activeIndex === steps.length - 1 ? onComplete?.() : select(activeIndex + 1)}>{activeIndex === steps.length - 1 ? completeLabel : nextLabel}</Button>
      </div>
    </div>
  );
}

export type SpotlightSurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: Exclude<MotionElement, "span">;
  tone?: Tone;
  radius?: number;
  disabled?: boolean;
};

export function SpotlightSurface({ as = "div", tone = "brand", radius = 280, disabled = false, className, style, children, onPointerMove, ...rest }: SpotlightSurfaceProps) {
  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    if (disabled) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--sui-spotlight-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--sui-spotlight-y", `${event.clientY - bounds.top}px`);
  };
  return createElement(as, {
    ...rest,
    onPointerMove: handlePointerMove,
    className: cx("sui-spotlight", `sui-tone--${tone}`, disabled && "sui-spotlight--disabled", className),
    style: { ...style, "--sui-spotlight-radius": `${radius}px` } as CSSProperties,
  }, <span className="sui-spotlight__content">{children}</span>);
}
