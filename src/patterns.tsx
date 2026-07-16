import {
  useId,
  useMemo,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ProgressBar, type Tone } from "./primitives";

const cx = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

export type LearningState =
  | "new"
  | "active"
  | "due"
  | "misconception"
  | "mastered";

export type LearningQueueSignal = {
  id: string;
  state: LearningState;
  label: ReactNode;
  value?: ReactNode;
  icon?: ReactNode;
};

export type LearningQueueProps = Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> & {
  eyebrow?: ReactNode;
  heading: ReactNode;
  description?: ReactNode;
  signals?: readonly LearningQueueSignal[];
  emptyLabel?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
};

export function LearningQueue({
  eyebrow,
  heading,
  description,
  signals = [],
  emptyLabel,
  actions,
  aside,
  className,
  ...rest
}: LearningQueueProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cx(
        "sui-learning-queue",
        Boolean(aside) && "sui-learning-queue--split",
        className,
      )}
      {...rest}
    >
      <div className="sui-learning-queue__main">
        <header className="sui-learning-queue__header">
          {eyebrow && (
            <p className="sui-learning-queue__eyebrow">{eyebrow}</p>
          )}
          <h2 id={headingId} className="sui-learning-queue__heading">
            {heading}
          </h2>
          {description && (
            <div className="sui-learning-queue__description">
              {description}
            </div>
          )}
        </header>
        {signals.length > 0 ? (
          <ul className="sui-learning-queue__signals">
            {signals.map((signal) => (
              <li
                key={signal.id}
                className="sui-learning-queue__signal"
                data-state={signal.state}
              >
                {signal.icon && (
                  <span
                    className="sui-learning-queue__signal-icon"
                    aria-hidden="true"
                  >
                    {signal.icon}
                  </span>
                )}
                {signal.value !== undefined && (
                  <strong className="sui-learning-queue__signal-value">
                    {signal.value}
                  </strong>
                )}
                <span className="sui-learning-queue__signal-label">
                  {signal.label}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          emptyLabel && (
            <p className="sui-learning-queue__empty">{emptyLabel}</p>
          )
        )}
        {actions && (
          <div className="sui-learning-queue__actions">{actions}</div>
        )}
      </div>
      {aside && <aside className="sui-learning-queue__aside">{aside}</aside>}
    </section>
  );
}

export type ActivityHeatmapDay = {
  date: string;
  value: number;
  future?: boolean;
};

export type ActivityHeatmapProps = {
  data: readonly ActivityHeatmapDay[];
  ariaLabel: string;
  getDayLabel: (day: ActivityHeatmapDay) => string;
  getLevel?: (
    value: number,
    peak: number,
  ) => 0 | 1 | 2 | 3 | 4;
  showWeekdays?: boolean;
  weekStartsOn?: 0 | 1;
  legend?: { low: ReactNode; high: ReactNode };
  caption?: ReactNode;
  tone?: Tone;
  className?: string;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const parseDayKey = (key: string) => {
  const [year = "0", month = "1", day = "1"] = key.split("-");
  return new Date(Number(year), Number(month) - 1, Number(day));
};

const defaultLevel = (
  value: number,
  peak: number,
): 0 | 1 | 2 | 3 | 4 => {
  if (value <= 0) return 0;
  if (peak <= 1) return 4;
  const ratio = value / peak;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
};

export function ActivityHeatmap({
  data,
  ariaLabel,
  getDayLabel,
  getLevel = defaultLevel,
  showWeekdays = true,
  weekStartsOn = 0,
  legend = { low: "Less", high: "More" },
  caption,
  tone = "brand",
  className,
}: ActivityHeatmapProps) {
  const model = useMemo(() => {
    const days = data ?? [];
    const peak = days.reduce(
      (highest, day) => Math.max(highest, day.future ? 0 : day.value),
      0,
    );
    const first = days[0] ? parseDayKey(days[0].date) : new Date();
    const firstRow = (first.getDay() - weekStartsOn + 7) % 7;
    const cells = days.map((day, index) => {
      const slot = firstRow + index;
      return {
        day,
        date: parseDayKey(day.date),
        column: Math.floor(slot / 7),
        row: slot % 7,
        level: day.future ? 0 : getLevel(day.value, peak),
      };
    });
    const weeks = cells.length
      ? (cells[cells.length - 1]?.column ?? 0) + 1
      : 1;
    const months: Array<{ column: number; label: string }> = [];
    let previousMonth = -1;
    for (const cell of cells) {
      const month = cell.date.getMonth();
      if (month === previousMonth) continue;
      const previous = months[months.length - 1];
      if (!previous || cell.column - previous.column >= 2) {
        months.push({
          column: cell.column,
          label: MONTHS[month] ?? "",
        });
      }
      previousMonth = month;
    }
    return { cells, months, weeks, peak };
  }, [data, getLevel, weekStartsOn]);

  const cell = 12;
  const gap = 3;
  const step = cell + gap;
  const left = showWeekdays ? 24 : 0;
  const top = 17;
  const width = left + model.weeks * step;
  const height = top + 7 * step;
  const weekdayLabels =
    weekStartsOn === 1
      ? [
          { row: 0, label: "Mon" },
          { row: 2, label: "Wed" },
          { row: 4, label: "Fri" },
        ]
      : [
          { row: 1, label: "Mon" },
          { row: 3, label: "Wed" },
          { row: 5, label: "Fri" },
        ];

  return (
    <figure
      className={cx(
        "sui-activity",
        `sui-tone--${tone}`,
        className,
      )}
    >
      <div className="sui-activity__scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={ariaLabel}
          className="sui-activity__grid"
        >
          {model.months.map((month) => (
            <text
              key={`${month.column}:${month.label}`}
              x={left + month.column * step}
              y={10}
              className="sui-activity__axis"
            >
              {month.label}
            </text>
          ))}
          {showWeekdays &&
            weekdayLabels.map((weekday) => (
              <text
                key={weekday.label}
                x={0}
                y={top + weekday.row * step + cell - 2}
                className="sui-activity__axis"
              >
                {weekday.label}
              </text>
            ))}
          {model.cells.map(({ day, column, row, level }) =>
            day.future ? null : (
              <rect
                key={day.date}
                x={left + column * step}
                y={top + row * step}
                width={cell}
                height={cell}
                rx={2.5}
                ry={2.5}
                data-level={level}
                className="sui-activity__cell"
              >
                <title>{getDayLabel(day)}</title>
              </rect>
            ),
          )}
        </svg>
      </div>
      <figcaption className="sui-activity__caption">
        <span className="sui-activity__legend" aria-hidden="true">
          <span>{legend.low}</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className="sui-activity__swatch"
              data-level={level}
            />
          ))}
          <span>{legend.high}</span>
        </span>
        {caption && <span className="sui-activity__copy">{caption}</span>}
      </figcaption>
    </figure>
  );
}

export type StudyOutcomeScore = {
  value: number;
  max: number;
  label?: string;
};

export type StudyOutcomeProps = Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> & {
  eyebrow?: ReactNode;
  visual?: ReactNode;
  score?: StudyOutcomeScore;
  heading?: ReactNode;
  summary: ReactNode;
  note?: ReactNode;
  details?: ReactNode;
  actions: ReactNode;
  footer?: ReactNode;
  tone?: Tone;
  align?: "start" | "center";
};

export function StudyOutcome({
  eyebrow,
  visual,
  score,
  heading = "Session complete",
  summary,
  note,
  details,
  actions,
  footer,
  tone = "brand",
  align = "start",
  className,
  ...rest
}: StudyOutcomeProps) {
  const headingId = useId();
  const progressValue =
    score && score.max > 0 ? Math.min(1, score.value / score.max) : 0;
  return (
    <section
      aria-labelledby={headingId}
      className={cx(
        "sui-outcome",
        `sui-outcome--${align}`,
        `sui-tone--${tone}`,
        className,
      )}
      {...rest}
    >
      <header className="sui-outcome__header">
        {visual && <div className="sui-outcome__visual">{visual}</div>}
        {eyebrow && <p className="sui-outcome__eyebrow">{eyebrow}</p>}
        {score && (
          <div className="sui-outcome__score">
            <strong>{score.value}</strong>
            <span>/ {score.max}</span>
          </div>
        )}
        <h2 id={headingId} className="sui-outcome__heading">
          {heading}
        </h2>
        {score && (
          <ProgressBar
            value={progressValue}
            max={1}
            tone={tone}
            label={
              score.label ??
              `Scored ${score.value} of ${score.max}`
            }
            className="sui-outcome__progress"
          />
        )}
        <div className="sui-outcome__summary">{summary}</div>
        {note && <div className="sui-outcome__note">{note}</div>}
      </header>
      {details && <div className="sui-outcome__details">{details}</div>}
      <div className="sui-outcome__actions">{actions}</div>
      {footer && <footer className="sui-outcome__footer">{footer}</footer>}
    </section>
  );
}
