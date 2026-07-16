import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Command } from "cmdk";
import { Sheet } from "./primitives";

const cx = (...values: Array<string | false | null | undefined>) =>
  values.filter(Boolean).join(" ");

export type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  inputLabel: string;
  resultSummary?: ReactNode;
  shortcut?: "mod+k" | false;
  shouldFilter?: boolean;
  filter?: (
    value: string,
    search: string,
    keywords?: string[],
  ) => number;
  loop?: boolean;
  children: ReactNode;
  empty?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export function CommandMenu({
  open,
  onOpenChange,
  title,
  description,
  query,
  onQueryChange,
  placeholder = "Search",
  inputLabel,
  resultSummary,
  shortcut = false,
  shouldFilter = false,
  filter,
  loop = true,
  children,
  empty = "No matching results.",
  footer,
  className,
}: CommandMenuProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  useEffect(() => {
    if (shortcut !== "mod+k") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onOpenChange, open, shortcut]);

  return (
    <Sheet
      open={open}
      onClose={close}
      title={title}
      description={description}
      placement="center"
      initialFocusRef={inputRef}
      className={cx("sui-command-sheet", className)}
      bodyClassName="sui-command-sheet__body"
    >
      <Command
        className="sui-command"
        label={inputLabel}
        shouldFilter={shouldFilter}
        filter={filter}
        loop={loop}
      >
        <div className="sui-command__input-row">
          <span className="sui-command__search-mark" aria-hidden="true">
            /
          </span>
          <Command.Input
            ref={inputRef}
            value={query}
            onValueChange={onQueryChange}
            placeholder={placeholder}
            aria-label={inputLabel}
            className="sui-command__input"
          />
          {shortcut === "mod+k" && (
            <kbd className="sui-command__shortcut" aria-hidden="true">
              {typeof navigator !== "undefined" &&
              /Mac|iPhone|iPad/.test(navigator.platform)
                ? "⌘K"
                : "Ctrl K"}
            </kbd>
          )}
        </div>
        {resultSummary && (
          <div className="sui-command__summary" aria-live="polite">
            {resultSummary}
          </div>
        )}
        <Command.List className="sui-command__list">
          <Command.Empty className="sui-command__empty">
            {empty}
          </Command.Empty>
          {children}
        </Command.List>
        {footer && <footer className="sui-command__footer">{footer}</footer>}
      </Command>
    </Sheet>
  );
}

export function CommandGroup({
  heading,
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  heading?: ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      className={cx("sui-command__group", className)}
      {...rest}
    >
      {children}
    </Command.Group>
  );
}

export type CommandItemProps = {
  value: string;
  keywords?: string[];
  onSelect: (value: string) => void;
  leading?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  disabled?: boolean;
  tone?: "default" | "quiet";
  className?: string;
};

export const CommandItem = forwardRef<HTMLDivElement, CommandItemProps>(
  function CommandItem(
    {
      value,
      keywords,
      onSelect,
      leading,
      label,
      description,
      meta,
      disabled,
      tone = "default",
      className,
    },
    ref,
  ) {
    return (
      <Command.Item
        ref={ref}
        value={value}
        keywords={keywords}
        onSelect={onSelect}
        disabled={disabled}
        className={cx(
          "sui-command__item",
          `sui-command__item--${tone}`,
          className,
        )}
      >
        {leading && (
          <span className="sui-command__item-leading" aria-hidden="true">
            {leading}
          </span>
        )}
        <span className="sui-command__item-copy">
          <span className="sui-command__item-label">{label}</span>
          {description && (
            <span className="sui-command__item-description">
              {description}
            </span>
          )}
        </span>
        {meta && <span className="sui-command__item-meta">{meta}</span>}
      </Command.Item>
    );
  },
);

export function CommandSeparator({ className }: { className?: string }) {
  return (
    <Command.Separator
      className={cx("sui-command__separator", className)}
    />
  );
}
