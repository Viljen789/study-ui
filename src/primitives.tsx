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
  type RefObject,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const cx = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

export type Tone = "brand" | "review" | "success" | "neutral" | "danger";
export type InteractionRole =
  "action" | "navigation" | "selection" | "transport";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  tone?: Tone;
  loading?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /** Behaviour contract for hover, pressed, and selected treatment. */
  interaction?: InteractionRole;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      variant = "secondary",
      size = "md",
      tone = "brand",
      loading = false,
      startIcon,
      endIcon,
      interaction = "action",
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
        className={cx(
          "sui-button",
          `sui-button--${variant}`,
          `sui-button--${size}`,
          `sui-button--interaction-${interaction}`,
          `sui-tone--${tone}`,
          className,
        )}
        {...rest}
      >
        {loading ? <Spinner decorative /> : startIcon}
        <span className="sui-button__label">{children}</span>
        {!loading && endIcon}
      </button>
    );
  },
);

export type SurfaceProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "aside" | "li";
  level?: 0 | 1 | 2 | 3;
  elevation?: 0 | 1 | 2 | 3;
  inset?: boolean;
};

export function Surface({
  as = "div",
  level = 1,
  elevation = 0,
  inset,
  className,
  ...rest
}: SurfaceProps) {
  return createElement(as, {
    ...rest,
    className: cx(
      "sui-surface",
      `sui-surface--level-${level}`,
      `sui-surface--elevation-${elevation}`,
      inset && "sui-surface--inset",
      className,
    ),
  });
}

export type CardProps = SurfaceProps & {
  interactive?: boolean;
  padded?: boolean;
  accent?: string;
};

export function Card({
  interactive,
  padded = true,
  accent,
  className,
  style,
  ...rest
}: CardProps) {
  return (
    <Surface
      {...rest}
      style={
        {
          ...style,
          ...(accent ? { "--sui-card-accent": accent } : {}),
        } as CSSProperties
      }
      className={cx(
        "sui-card",
        padded && "sui-card--padded",
        interactive && "sui-card--interactive",
        accent && "sui-card--accented",
        className,
      )}
    />
  );
}

export function Badge({
  children,
  tone = "neutral",
  variant = "status",
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  variant?: "status" | "tag" | "count";
}) {
  return (
    <span
      className={cx(
        "sui-badge",
        `sui-badge--${variant}`,
        `sui-tone--${tone}`,
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export function Eyebrow({
  children,
  tone = "neutral",
  as = "span",
  casing = "sentence",
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & {
  tone?: Tone;
  as?: "span" | "p" | "div";
  casing?: "sentence" | "caps";
}) {
  return createElement(
    as,
    {
      ...rest,
      className: cx(
        "sui-eyebrow",
        `sui-eyebrow--${casing}`,
        `sui-tone--${tone}`,
        className,
      ),
    },
    children,
  );
}

export type AnnotationProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  as?: "aside" | "section" | "div" | "figcaption";
  variant?: "editorial" | "technical";
  tone?: Tone;
  label?: ReactNode;
  title?: ReactNode;
  marker?: ReactNode;
  action?: ReactNode;
};

export function Annotation({
  as: Tag = "aside",
  variant = "editorial",
  tone = "neutral",
  label,
  title,
  marker,
  action,
  children,
  className,
  ...rest
}: AnnotationProps) {
  return (
    <Tag
      className={cx(
        "sui-annotation",
        `sui-annotation--${variant}`,
        `sui-tone--${tone}`,
        className,
      )}
      {...rest}
    >
      {marker && (
        <span className="sui-annotation__marker" aria-hidden="true">
          {marker}
        </span>
      )}
      <div className="sui-annotation__body">
        {label && <p className="sui-annotation__label">{label}</p>}
        {title && <h3 className="sui-annotation__title">{title}</h3>}
        <div className="sui-annotation__content">{children}</div>
        {action && <div className="sui-annotation__action">{action}</div>}
      </div>
    </Tag>
  );
}

export function MetricGroup({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDListElement>) {
  return (
    <dl className={cx("sui-metrics", className)} {...rest}>
      {children}
    </dl>
  );
}

export function Metric({
  label,
  value,
  suffix,
  detail,
  tone = "neutral",
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  label: ReactNode;
  value: ReactNode;
  suffix?: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div className={cx("sui-metric", `sui-tone--${tone}`, className)} {...rest}>
      <dt className="sui-metric__label">{label}</dt>
      <dd className="sui-metric__reading">
        <span className="sui-metric__value">{value}</span>
        {suffix && <span className="sui-metric__suffix">{suffix}</span>}
      </dd>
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
  {
    id,
    label,
    hint,
    error,
    leading,
    trailing,
    className,
    wrapperClassName,
    disabled,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;
  return (
    <div className={cx("sui-field", wrapperClassName)}>
      {label && (
        <label className="sui-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div
        className={cx(
          "sui-field__control",
          !!error && "sui-field__control--error",
          disabled && "sui-field__control--disabled",
        )}
      >
        {leading && <span className="sui-field__adornment">{leading}</span>}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          aria-describedby={helpId}
          className={cx("sui-field__input", className)}
          {...rest}
        />
        {trailing && <span className="sui-field__adornment">{trailing}</span>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="sui-field__error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="sui-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export const Input = Field;

export function ProgressBar({
  value,
  max = 100,
  tone = "brand",
  label,
  className,
}: {
  value: number;
  max?: number;
  tone?: Tone;
  label?: string;
  className?: string;
}) {
  const percent = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div
      className={cx("sui-progress", `sui-tone--${tone}`, className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
    >
      <span
        className="sui-progress__fill"
        style={{ transform: `scaleX(${percent / 100})` }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  max = 100,
  size = 92,
  tone = "brand",
  label,
  children,
}: {
  value: number;
  max?: number;
  size?: number;
  tone?: Tone;
  label?: string;
  children?: ReactNode;
}) {
  const percent = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div
      className={cx("sui-progress-ring", `sui-tone--${tone}`)}
      style={
        {
          width: size,
          height: size,
          "--sui-progress-value": `${percent * 3.6}deg`,
        } as CSSProperties
      }
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
    >
      <div className="sui-progress-ring__center">
        {children ?? `${Math.round(percent)}%`}
      </div>
    </div>
  );
}

export type TabItem = {
  id: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export function Tabs({
  tabs,
  activeId,
  defaultActiveId,
  onChange,
  ariaLabel = "Sections",
  className,
}: {
  tabs: TabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.id ?? "";
  const [internalId, setInternalId] = useState(defaultActiveId ?? firstEnabled);
  const selectedId = activeId ?? internalId;
  const selected =
    tabs.find((tab) => tab.id === selectedId && !tab.disabled) ??
    tabs.find((tab) => !tab.disabled);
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
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = (index + 1) % enabled.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (index - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else return;
    event.preventDefault();
    const target = enabled[next];
    if (target) {
      select(target.id);
      refs.current[target.id]?.focus();
    }
  };
  if (!selected) return null;
  return (
    <div className={cx("sui-tabs", className)}>
      <div
        className="sui-tabs__list"
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[tab.id] = node;
            }}
            id={`${baseId}-${tab.id}-tab`}
            type="button"
            role="tab"
            disabled={tab.disabled}
            aria-selected={selected.id === tab.id}
            aria-controls={`${baseId}-${tab.id}-panel`}
            tabIndex={selected.id === tab.id ? 0 : -1}
            className="sui-tabs__tab"
            onClick={() => select(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id={`${baseId}-${selected.id}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-${selected.id}-tab`}
        className="sui-tabs__panel"
      >
        {selected.content}
      </div>
    </div>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
  disabled = false,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<SegmentedOption<T>>;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    from: number,
  ) => {
    if (
      ![
        "ArrowRight",
        "ArrowDown",
        "ArrowLeft",
        "ArrowUp",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const enabled = options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => !option.disabled && !disabled);
    if (!enabled.length) return;
    const current = enabled.findIndex(({ index }) => index === from);
    const target =
      event.key === "Home"
        ? enabled[0]
        : event.key === "End"
          ? enabled[enabled.length - 1]
          : enabled[
              (current +
                (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
                enabled.length) %
                enabled.length
            ];
    if (!target) return;
    onChange(target.option.value);
    refs.current[target.index]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("sui-segments", className)}
    >
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled || option.disabled}
            tabIndex={active ? 0 : -1}
            className="sui-segments__option"
            onKeyDown={(event) => move(event, index)}
            onClick={() => onChange(option.value)}
          >
            {option.icon && (
              <span className="sui-segments__icon" aria-hidden="true">
                {option.icon}
              </span>
            )}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type ChoiceOption<T extends string | number> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

export function ChoiceGroup<T extends string | number>({
  options,
  value,
  onChange,
  correctValue,
  revealCorrect = false,
  locked = false,
  layout = "stack",
  ariaLabel = "Answer choices",
  className,
  style,
}: {
  options: Array<ChoiceOption<T>>;
  value?: T | null;
  onChange: (value: T) => void;
  correctValue?: T;
  revealCorrect?: boolean;
  locked?: boolean;
  layout?: "stack" | "inline";
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    from: number,
  ) => {
    if (
      locked ||
      ![
        "ArrowRight",
        "ArrowDown",
        "ArrowLeft",
        "ArrowUp",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const enabled = options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => !option.disabled);
    if (!enabled.length) return;
    const current = enabled.findIndex(({ index }) => index === from);
    const target =
      event.key === "Home"
        ? enabled[0]
        : event.key === "End"
          ? enabled[enabled.length - 1]
          : enabled[
              (current +
                (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
                enabled.length) %
                enabled.length
            ];
    if (!target) return;
    onChange(target.option.value);
    refs.current[target.index]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx("sui-choices", `sui-choices--${layout}`, className)}
      style={style}
    >
      {options.map((option, index) => {
        const selected = value === option.value;
        const correct =
          correctValue !== undefined && option.value === correctValue;
        const state =
          locked && selected
            ? correctValue === undefined
              ? "selected"
              : correct
                ? "correct"
                : "incorrect"
            : locked && revealCorrect && correct
              ? "correct"
              : selected
                ? "selected"
                : "idle";
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-disabled={locked || option.disabled || undefined}
            disabled={option.disabled}
            tabIndex={selected || (value == null && index === 0) ? 0 : -1}
            data-state={state}
            className="sui-choices__option"
            onKeyDown={(event) => move(event, index)}
            onClick={() => !locked && onChange(option.value)}
          >
            <span className="sui-choices__index" aria-hidden="true">
              {String.fromCharCode(65 + index)}
            </span>
            <span className="sui-choices__label">{option.label}</span>
            <span className="sui-choices__mark" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

export type FeedbackStage = "coaching" | "revealed" | "complete";

export type FeedbackStackProps = HTMLAttributes<HTMLElement> & {
  stage: FeedbackStage;
  status?: "correct" | "incorrect" | "neutral";
  heading?: ReactNode;
  coaching?: ReactNode;
  revealed?: ReactNode;
  answer?: ReactNode;
  answerLabel?: ReactNode;
  onRetry?: () => void;
  onReveal?: () => void;
  onContinue?: () => void;
  retryLabel?: ReactNode;
  revealLabel?: ReactNode;
  continueLabel?: ReactNode;
};

export function FeedbackStack({
  stage,
  status = "neutral",
  heading,
  coaching,
  revealed,
  answer,
  answerLabel = "Answer",
  onRetry,
  onReveal,
  onContinue,
  retryLabel = "Try again",
  revealLabel = "Show worked answer",
  continueLabel = "Continue",
  className,
  children,
  ...rest
}: FeedbackStackProps) {
  const content = stage === "coaching" ? coaching : revealed;
  const title =
    heading ??
    (stage === "coaching"
      ? "A useful correction"
      : status === "correct"
        ? "That holds"
        : "Worked answer");

  return (
    <section
      {...rest}
      role="status"
      aria-live="polite"
      data-stage={stage}
      data-status={status}
      className={cx("sui-feedback", className)}
    >
      <div className="sui-feedback__track" aria-hidden="true">
        <span data-active="true" />
        <span data-active={stage !== "coaching" || undefined} />
        <span data-active={stage === "complete" || undefined} />
      </div>
      <div className="sui-feedback__panel">
        <p className="sui-feedback__heading">{title}</p>
        {content && <div className="sui-feedback__content">{content}</div>}
        {answer != null && stage !== "coaching" && (
          <div className="sui-feedback__answer">
            <span>{answerLabel}</span>
            <strong>{answer}</strong>
          </div>
        )}
        {children}
        <div className="sui-feedback__actions">
          {onRetry && (
            <Button variant="secondary" tone="review" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
          {stage === "coaching" && onReveal && (
            <Button variant="ghost" tone="neutral" onClick={onReveal}>
              {revealLabel}
            </Button>
          )}
          {stage !== "coaching" && onContinue && (
            <Button
              variant="primary"
              tone={status === "correct" ? "success" : "brand"}
              onClick={onContinue}
            >
              {continueLabel}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export type ComparisonRailItem = {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
};

export type ComparisonRailRow = {
  id: string;
  label: ReactNode;
  values: Record<string, ReactNode>;
};

export function ComparisonRail({
  items,
  rows,
  caption,
  ariaLabel = "Comparison",
  className,
}: {
  items: ComparisonRailItem[];
  rows: ComparisonRailRow[];
  caption?: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  const captionId = useId();
  if (!items.length || !rows.length) return null;

  return (
    <section
      className={cx("sui-comparison", className)}
      aria-label={ariaLabel}
      aria-describedby={caption ? captionId : undefined}
      tabIndex={0}
    >
      {caption && (
        <p id={captionId} className="sui-comparison__caption">
          {caption}
        </p>
      )}
      <div
        role="table"
        className="sui-comparison__table"
        style={
          {
            "--sui-comparison-count": items.length,
          } as CSSProperties
        }
      >
        <div role="row" className="sui-comparison__row sui-comparison__head">
          <div role="columnheader" className="sui-comparison__corner">
            Compare
          </div>
          {items.map((item) => (
            <div
              role="columnheader"
              key={item.id}
              className="sui-comparison__item"
            >
              <strong>{item.title}</strong>
              {item.detail && <span>{item.detail}</span>}
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div role="row" className="sui-comparison__row" key={row.id}>
            <div role="rowheader" className="sui-comparison__row-label">
              {row.label}
            </div>
            {items.map((item) => (
              <div role="cell" className="sui-comparison__cell" key={item.id}>
                {row.values[item.id] ?? "—"}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export type SourceNoteProps = HTMLAttributes<HTMLElement> & {
  as?: "aside" | "footer" | "div";
  label?: ReactNode;
  source: ReactNode;
  sourceHref?: string;
  locator?: ReactNode;
  connectedConcept?: ReactNode;
  connectedHref?: string;
};

export function SourceNote({
  as: Tag = "aside",
  label = "Source",
  source,
  sourceHref,
  locator,
  connectedConcept,
  connectedHref,
  children,
  className,
  ...rest
}: SourceNoteProps) {
  const sourceNode = sourceHref ? <a href={sourceHref}>{source}</a> : source;
  const connectedNode = connectedHref ? (
    <a href={connectedHref}>{connectedConcept}</a>
  ) : (
    connectedConcept
  );

  return (
    <Tag className={cx("sui-source-note", className)} {...rest}>
      <span className="sui-source-note__glyph" aria-hidden="true" />
      <div className="sui-source-note__body">
        <p className="sui-source-note__source">
          <span>{label}</span>
          <cite>{sourceNode}</cite>
          {locator && <small>{locator}</small>}
        </p>
        {children && <div className="sui-source-note__context">{children}</div>}
        {connectedConcept && (
          <p className="sui-source-note__connection">
            <span>Connected concept</span>
            {connectedNode}
          </p>
        )}
      </div>
    </Tag>
  );
}

export type WorkingPaperProps = HTMLAttributes<HTMLElement> & {
  as?: "article" | "section" | "div";
  /** Optional page/scene coordinate, for example `03 / 08`. */
  folio?: ReactNode;
  /** Provenance, prerequisites, or recall cues that belong in the margin. */
  margin?: ReactNode;
};

/** A readable main column with a real editorial margin. */
export function WorkingPaper({
  as: Tag = "article",
  folio,
  margin,
  children,
  className,
  ...rest
}: WorkingPaperProps) {
  return (
    <Tag className={cx("sui-working-paper", className)} {...rest}>
      {folio && <div className="sui-working-paper__folio">{folio}</div>}
      <div className="sui-working-paper__body">{children}</div>
      {margin && (
        <aside className="sui-working-paper__margin" aria-label="Lesson margin">
          {margin}
        </aside>
      )}
    </Tag>
  );
}

export function MarginNote({
  label,
  value,
  children,
  tone = "neutral",
  className,
  ...rest
}: HTMLAttributes<HTMLElement> & {
  label: ReactNode;
  value?: ReactNode;
  tone?: Tone;
}) {
  return (
    <section
      className={cx("sui-margin-note", `sui-tone--${tone}`, className)}
      {...rest}
    >
      <p className="sui-margin-note__label">{label}</p>
      {value && <p className="sui-margin-note__value">{value}</p>}
      {children && <div className="sui-margin-note__body">{children}</div>}
    </section>
  );
}

export type LearningThreadItem = {
  id: string;
  label: ReactNode;
  detail?: ReactNode;
  state?: "source" | "prerequisite" | "current" | "recall" | "complete";
  href?: string;
};

/** A compact source -> prerequisite -> current -> recall line. */
export function LearningThread({
  items,
  label = "Learning thread",
  className,
}: {
  items: LearningThreadItem[];
  label?: string;
  className?: string;
}) {
  return (
    <ol className={cx("sui-learning-thread", className)} aria-label={label}>
      {items.map((item, index) => {
        const content = (
          <>
            <span className="sui-learning-thread__marker" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="sui-learning-thread__copy">
              <strong>{item.label}</strong>
              {item.detail && <small>{item.detail}</small>}
            </span>
          </>
        );
        return (
          <li
            key={item.id}
            className={cx(
              "sui-learning-thread__item",
              `sui-learning-thread__item--${item.state ?? "source"}`,
            )}
            aria-current={item.state === "current" ? "step" : undefined}
          >
            {item.href ? <a href={item.href}>{content}</a> : content}
          </li>
        );
      })}
    </ol>
  );
}

/** A deliberately simple proofreader-style mark shared by the suite. */
export function ProofMark({
  letter,
  label,
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & {
  letter: string;
  label: string;
}) {
  return (
    <span
      className={cx("sui-proof-mark", className)}
      aria-label={label}
      {...rest}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M3.5 3.5h19v19h-19z" />
        <path d="M22.5 9.5h6v19h-19v-6" />
        <circle cx="25.5" cy="6.5" r="1.5" />
        <text x="13" y="18.5" textAnchor="middle">
          {letter.slice(0, 1).toUpperCase()}
        </text>
      </svg>
    </span>
  );
}

const focusableSelector =
  "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  placement = "center",
  closeLabel = "Close",
  initialFocusRef,
  className,
  bodyClassName,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  placement?: "center" | "bottom" | "right";
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  bodyClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.requestAnimationFrame(() => {
      const requested = initialFocusRef?.current;
      if (requested && ref.current?.contains(requested)) {
        requested.focus();
        return;
      }
      ref.current?.querySelector<HTMLElement>(focusableSelector)?.focus();
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const nodes = Array.from(
        ref.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [initialFocusRef, open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="sui-sheet__backdrop" onMouseDown={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cx(
          "sui-sheet",
          `sui-sheet--${placement}`,
          className,
        )}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="sui-sheet__header">
          <div>
            <h2 id={titleId} className="sui-sheet__title">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="sui-sheet__description">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            className="sui-sheet__close"
            onClick={onClose}
            aria-label={closeLabel}
          >
            ×
          </button>
        </header>
        <div className={cx("sui-sheet__body", bodyClassName)}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = "neutral",
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cx("sui-empty", `sui-tone--${tone}`, className)}>
      {icon && <div className="sui-empty__icon">{icon}</div>}
      <h3 className="sui-empty__title">{title}</h3>
      {description && (
        <div className="sui-empty__description">{description}</div>
      )}
      {action && <div className="sui-empty__action">{action}</div>}
    </div>
  );
}

export function Skeleton({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cx("sui-skeleton", className)}
      {...rest}
    />
  );
}

export function Spinner({
  label,
  decorative = false,
  className,
}: {
  label?: string;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx("sui-spinner-wrap", className)}
      role={decorative ? undefined : "status"}
    >
      <span className="sui-spinner" aria-hidden="true" />
      {label && <span>{label}</span>}
    </span>
  );
}

export function ThemeToggle({
  theme,
  onChange,
  lightLabel = "Light",
  darkLabel = "Dark",
  className,
}: {
  theme: "light" | "dark";
  onChange: (theme: "light" | "dark") => void;
  lightLabel?: ReactNode;
  darkLabel?: ReactNode;
  className?: string;
}) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      className={cx("sui-theme-toggle", className)}
      onClick={() => onChange(dark ? "light" : "dark")}
    >
      <span className="sui-theme-toggle__track">
        <span className="sui-theme-toggle__thumb" />
      </span>
      <span>{dark ? darkLabel : lightLabel}</span>
    </button>
  );
}
