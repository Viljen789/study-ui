import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { Button } from "./primitives";
import type { Tone } from "./primitives";

const cx = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");
type MotionElement =
  | "div"
  | "main"
  | "header"
  | "footer"
  | "nav"
  | "section"
  | "article"
  | "aside"
  | "span"
  | "ul"
  | "ol"
  | "li";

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

function useInView<T extends HTMLElement>(
  once: boolean,
  threshold: number,
  disabled: boolean,
) {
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
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { threshold },
    );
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

export function Reveal({
  as = "div",
  delay = 0,
  distance = 12,
  direction = "up",
  duration = 560,
  once = true,
  threshold = 0.12,
  disabled = false,
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, visible } = useInView<HTMLElement>(
    once,
    threshold,
    disabled || reduced,
  );
  return createElement(
    as,
    {
      ...rest,
      ref,
      className: cx(
        "sui-reveal",
        `sui-reveal--${direction}`,
        visible && "sui-reveal--visible",
        className,
      ),
      style: {
        ...style,
        "--sui-reveal-delay": `${delay}ms`,
        "--sui-reveal-distance": `${distance}px`,
        "--sui-reveal-duration": `${duration}ms`,
      } as CSSProperties,
    },
    children,
  );
}

export type StaggerProps = HTMLAttributes<HTMLElement> & {
  as?: MotionElement;
  delayStep?: number;
  initialDelay?: number;
  once?: boolean;
  threshold?: number;
  disabled?: boolean;
};

export function Stagger({
  as = "div",
  delayStep = 70,
  initialDelay = 0,
  once = true,
  threshold = 0.08,
  disabled = false,
  className,
  style,
  children,
  ...rest
}: StaggerProps) {
  const reduced = usePrefersReducedMotion();
  const { ref, visible } = useInView<HTMLElement>(
    once,
    threshold,
    disabled || reduced,
  );
  return createElement(
    as,
    {
      ...rest,
      ref,
      className: cx(
        "sui-stagger",
        visible && "sui-stagger--visible",
        className,
      ),
      style: {
        ...style,
        "--sui-stagger-step": `${delayStep}ms`,
        "--sui-stagger-initial": `${initialDelay}ms`,
      } as CSSProperties,
    },
    children,
  );
}

export type AnimatedNumberProps = Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children"
> & {
  value: number;
  from?: number;
  duration?: number;
  decimals?: number;
  formatter?: (value: number) => ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
  announce?: boolean;
};

export function AnimatedNumber({
  value,
  from,
  duration = 560,
  decimals = 0,
  formatter,
  prefix,
  suffix,
  announce = false,
  className,
  ...rest
}: AnimatedNumberProps) {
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
  const content = formatter
    ? formatter(rounded)
    : rounded.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
  return (
    <span
      {...rest}
      className={cx("sui-animated-number", className)}
      aria-live={announce ? "polite" : "off"}
      aria-label={String(value)}
    >
      {prefix}
      {content}
      {suffix}
    </span>
  );
}

export type CompletionMarkProps = HTMLAttributes<HTMLSpanElement> & {
  complete: boolean;
  size?: number;
  tone?: Tone;
  label?: string;
};

export function CompletionMark({
  complete,
  size = 48,
  tone = "success",
  label,
  className,
  style,
  ...rest
}: CompletionMarkProps) {
  return (
    <span
      {...rest}
      className={cx(
        "sui-completion-mark",
        `sui-tone--${tone}`,
        complete && "sui-completion-mark--complete",
        className,
      )}
      style={{ ...style, width: size, height: size }}
      role="img"
      aria-label={label ?? (complete ? "Complete" : "Not complete")}
    >
      <svg aria-hidden="true" viewBox="0 0 48 48">
        <circle
          className="sui-completion-mark__circle"
          cx="24"
          cy="24"
          r="20"
        />
        <path
          className="sui-completion-mark__check"
          d="m15.5 24.5 5.5 5.5 12-13"
        />
      </svg>
    </span>
  );
}

export function ProgressTransition({
  complete,
  tone = "success",
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { complete: boolean; tone?: Tone }) {
  return (
    <div
      {...rest}
      className={cx(
        "sui-progress-transition",
        `sui-tone--${tone}`,
        complete && "sui-progress-transition--complete",
        className,
      )}
    >
      {children}
    </div>
  );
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

export function Stepper({
  steps,
  activeId,
  defaultActiveId,
  onChange,
  onComplete,
  allowStepNavigation = true,
  backLabel = "Back",
  nextLabel = "Continue",
  completeLabel = "Finish",
  className,
  ariaLabel = "Progress",
}: StepperProps) {
  const [internalId, setInternalId] = useState(
    defaultActiveId ?? steps[0]?.id ?? "",
  );
  const selectedId = activeId ?? internalId;
  const activeIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === selectedId),
  );
  const active = steps[activeIndex];
  const select = (index: number) => {
    const target = steps[index];
    if (!target) return;
    if (activeId === undefined) setInternalId(target.id);
    onChange?.(target.id);
  };
  if (!active) return null;
  return (
    <div
      className={cx("sui-stepper", className)}
      style={{ "--sui-step-count": steps.length } as CSSProperties}
    >
      <ol className="sui-stepper__steps" aria-label={ariaLabel}>
        {steps.map((step, index) => {
          const state =
            index < activeIndex
              ? "complete"
              : index === activeIndex
                ? "current"
                : "upcoming";
          return (
            <li key={step.id} className="sui-stepper__step" data-state={state}>
              <button
                type="button"
                className="sui-stepper__step-button"
                onClick={() => select(index)}
                disabled={!allowStepNavigation || index > activeIndex + 1}
                aria-current={state === "current" ? "step" : undefined}
              >
                <span className="sui-stepper__index" aria-hidden="true">
                  {state === "complete" ? "✓" : index + 1}
                </span>
                <span className="sui-stepper__label">
                  {step.label}
                  {step.optional && <small>Optional</small>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="sui-stepper__panel" key={active.id}>
        {active.description && (
          <p className="sui-stepper__description">{active.description}</p>
        )}
        {active.content}
      </div>
      <div className="sui-stepper__actions">
        <Button
          variant="ghost"
          onClick={() => select(activeIndex - 1)}
          disabled={activeIndex === 0}
        >
          {backLabel}
        </Button>
        <Button
          variant="primary"
          onClick={() =>
            activeIndex === steps.length - 1
              ? onComplete?.()
              : select(activeIndex + 1)
          }
        >
          {activeIndex === steps.length - 1 ? completeLabel : nextLabel}
        </Button>
      </div>
    </div>
  );
}

export type TraceStepStatus =
  | "idle"
  | "pending"
  | "retrying"
  | "incorrect"
  | "correct"
  | "complete";

export type TraceScrubberStep = {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  status?: TraceStepStatus;
};

export type TraceScrubberProps = {
  steps: TraceScrubberStep[];
  activeIndex: number;
  onChange: (index: number) => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onFirst?: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onLast?: () => void;
  blockedReason?: ReactNode;
  disabled?: boolean;
  reducedMotion?: boolean;
  scopeRef?: RefObject<HTMLElement | null>;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

function TraceControlIcon({
  name,
}: {
  name: "first" | "previous" | "play" | "pause" | "next" | "last";
}) {
  const paths: Record<typeof name, ReactNode> = {
    first: (
      <>
        <path d="M6 5v14" />
        <path d="m18 6-8 6 8 6Z" />
      </>
    ),
    previous: <path d="m15 6-8 6 8 6Z" />,
    play: <path d="m8 5 11 7-11 7Z" />,
    pause: (
      <>
        <path d="M9 6v12" />
        <path d="M15 6v12" />
      </>
    ),
    next: <path d="m9 6 8 6-8 6Z" />,
    last: (
      <>
        <path d="M18 5v14" />
        <path d="m6 6 8 6-8 6Z" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export function TraceScrubber({
  steps,
  activeIndex,
  onChange,
  isPlaying = false,
  onTogglePlay,
  onFirst,
  onPrevious,
  onNext,
  onLast,
  blockedReason,
  disabled = false,
  reducedMotion: reducedMotionOverride = false,
  scopeRef,
  ariaLabel = "Trace playback",
  className,
  style,
}: TraceScrubberProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const reducedMotion = reducedMotionOverride || prefersReducedMotion;
  const max = Math.max(0, steps.length - 1);
  const value = Math.max(0, Math.min(activeIndex, max));
  const active = steps[value];
  const atStart = value === 0;
  const atEnd = value === max;
  const playDisabled =
    disabled || steps.length <= 1 || (!isPlaying && !!blockedReason);
  const progress = max > 0 ? value / max : 1;

  const change = (index: number) => {
    if (disabled) return;
    onChange(Math.max(0, Math.min(index, max)));
  };
  const first = () => (onFirst ? onFirst() : change(0));
  const previous = () => (onPrevious ? onPrevious() : change(value - 1));
  const next = () => (onNext ? onNext() : change(value + 1));
  const last = () => (onLast ? onLast() : change(max));

  useEffect(() => {
    if (!rootRef.current || !progressRef.current) return;
    const context = gsap.context(() => {
      gsap.set(progressRef.current, { scaleX: progress });
      if (!panelRef.current) return;
      if (reducedMotion) {
        gsap.set(panelRef.current, { clearProps: "all" });
        return;
      }
      gsap.fromTo(
        panelRef.current,
        { autoAlpha: 0.25, x: 10, scale: 0.985 },
        { autoAlpha: 1, x: 0, scale: 1, duration: 0.38, ease: "power3.out" },
      );
    }, rootRef);
    return () => context.revert();
  }, [progress, reducedMotion, value]);

  useEffect(() => {
    const scope = scopeRef?.current ?? rootRef.current;
    if (!scope) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editable =
        target?.matches?.(
          "input, textarea, select, [contenteditable='true']",
        ) ?? false;
      const activeSurface =
        scope.contains(document.activeElement) || scope.matches?.(":hover");
      if (!activeSurface || editable) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "Home") {
        event.preventDefault();
        first();
      } else if (event.key === "End") {
        event.preventDefault();
        last();
      } else if (
        (event.key === " " || event.key === "Spacebar") &&
        !playDisabled
      ) {
        event.preventDefault();
        onTogglePlay?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!active) return null;
  const activeLabel =
    typeof active.label === "string" ? active.label : `Step ${value + 1}`;
  const blockedAnnouncement =
    typeof blockedReason === "string" || typeof blockedReason === "number"
      ? ` ${blockedReason}`
      : "";

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      className={cx("sui-trace-scrubber", className)}
      style={style}
    >
      <div
        className="sui-trace-scrubber__controls"
        role="toolbar"
        aria-label="Trace controls"
      >
        <button
          type="button"
          onClick={first}
          disabled={disabled || atStart}
          aria-label="First step"
        >
          <TraceControlIcon name="first" />
        </button>
        <button
          type="button"
          onClick={previous}
          disabled={disabled || atStart}
          aria-label="Previous step"
        >
          <TraceControlIcon name="previous" />
        </button>
        {onTogglePlay && (
          <button
            type="button"
            className="sui-trace-scrubber__play"
            onClick={onTogglePlay}
            disabled={playDisabled}
            aria-label={isPlaying ? "Pause" : "Play"}
            aria-pressed={isPlaying}
          >
            <TraceControlIcon name={isPlaying ? "pause" : "play"} />
          </button>
        )}
        <button
          type="button"
          onClick={next}
          disabled={disabled || atEnd}
          aria-label="Next step"
        >
          <TraceControlIcon name="next" />
        </button>
        <button
          type="button"
          onClick={last}
          disabled={disabled || atEnd}
          aria-label="Last step"
        >
          <TraceControlIcon name="last" />
        </button>
      </div>

      <div className="sui-trace-scrubber__timeline">
        <span className="sui-trace-scrubber__line" aria-hidden="true">
          <span ref={progressRef} />
        </span>
        <input
          type="range"
          min={0}
          max={max}
          value={value}
          disabled={disabled}
          onChange={(event) => change(Number(event.currentTarget.value))}
          aria-label="Scrub trace"
          aria-valuetext={`${activeLabel}, ${value + 1} of ${steps.length}`}
        />
        <div className="sui-trace-scrubber__markers" aria-label="Jump to step">
          {steps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              data-status={step.status ?? "idle"}
              aria-current={index === value ? "step" : undefined}
              aria-label={`${typeof step.label === "string" ? step.label : `Step ${index + 1}`}, ${index + 1} of ${steps.length}`}
              onClick={() => change(index)}
              disabled={disabled}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div ref={panelRef} className="sui-trace-scrubber__readout">
        <span>
          {String(value + 1).padStart(2, "0")} /{" "}
          {String(steps.length).padStart(2, "0")}
        </span>
        <div>
          <strong>{active.label}</strong>
          {active.description && <p>{active.description}</p>}
        </div>
      </div>

      {blockedReason && !isPlaying && (
        <p className="sui-trace-scrubber__blocked">{blockedReason}</p>
      )}
      <span
        className="sui-visually-hidden"
        aria-live="polite"
        aria-atomic="true"
      >
        {activeLabel}. Step {value + 1} of {steps.length}.{blockedAnnouncement}
      </span>
    </div>
  );
}

export type SpotlightSurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: Exclude<MotionElement, "span">;
  tone?: Tone;
  radius?: number;
  disabled?: boolean;
};

export function SpotlightSurface({
  as = "div",
  tone = "brand",
  radius = 280,
  disabled = false,
  className,
  style,
  children,
  onPointerMove,
  ...rest
}: SpotlightSurfaceProps) {
  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    if (disabled) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--sui-spotlight-x",
      `${event.clientX - bounds.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--sui-spotlight-y",
      `${event.clientY - bounds.top}px`,
    );
  };
  return createElement(
    as,
    {
      ...rest,
      onPointerMove: handlePointerMove,
      className: cx(
        "sui-spotlight",
        `sui-tone--${tone}`,
        disabled && "sui-spotlight--disabled",
        className,
      ),
      style: {
        ...style,
        "--sui-spotlight-radius": `${radius}px`,
      } as CSSProperties,
    },
    <span className="sui-spotlight__content">{children}</span>,
  );
}
