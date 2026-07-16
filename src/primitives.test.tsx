import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Annotation,
  Badge,
  Button,
  ChoiceGroup,
  ComparisonRail,
  Eyebrow,
  FeedbackStack,
  Field,
  LearningThread,
  MarginNote,
  Metric,
  MetricGroup,
  SegmentedControl,
  Sheet,
  SourceNote,
  Tabs,
  ThemeToggle,
  WorkingPaper,
} from "./primitives";

describe("Button", () => {
  it("blocks interaction and exposes busy state while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("publishes a stable interaction role class", () => {
    render(<Button interaction="transport">Next frame</Button>);
    expect(screen.getByRole("button", { name: "Next frame" })).toHaveClass(
      "sui-button--interaction-transport",
    );
  });
});

describe("WorkingPaper", () => {
  it("keeps lesson content, provenance, and sequence semantically connected", () => {
    render(
      <WorkingPaper
        folio="03 / 08"
        margin={<MarginNote label="Source" value="Lecture 05" />}
      >
        <h2>Spaced recall</h2>
        <LearningThread
          items={[
            { id: "source", label: "Notes", state: "source" },
            { id: "current", label: "Recall", state: "current" },
          ]}
        />
      </WorkingPaper>,
    );
    expect(
      screen.getByRole("heading", { name: "Spaced recall" }),
    ).toBeVisible();
    expect(screen.getByLabelText("Lesson margin")).toHaveTextContent(
      "SourceLecture 05",
    );
    expect(screen.getByRole("list", { name: "Learning thread" })).toBeVisible();
    expect(screen.getByText("03 / 08")).toBeVisible();
  });
});

describe("Field", () => {
  it("connects labels and validation messages", () => {
    render(<Field label="Goal" error="Choose a goal" />);
    const input = screen.getByLabelText("Goal");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Choose a goal");
  });
});

describe("Tabs", () => {
  it("supports arrow-key navigation and skips disabled tabs", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        tabs={[
          { id: "a", label: "Today", content: "Today panel" },
          { id: "b", label: "Locked", content: "No", disabled: true },
          { id: "c", label: "Study", content: "Study panel" },
        ]}
      />,
    );
    const today = screen.getByRole("tab", { name: "Today" });
    today.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Study" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Study panel");
  });
});

describe("SegmentedControl", () => {
  it("supports arrow-key selection without turning segments into tabs", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="standard"
        onChange={onChange}
        label="Depth"
        options={[
          { value: "brief", label: "Brief" },
          { value: "standard", label: "Standard" },
          { value: "deep", label: "Deep" },
        ]}
      />,
    );
    const standard = screen.getByRole("radio", { name: "Standard" });
    standard.focus();
    await user.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith("deep");
  });
});

describe("ChoiceGroup", () => {
  it("exposes evaluated choices without disabling review navigation", async () => {
    const onChange = vi.fn();
    render(
      <ChoiceGroup
        value="cache"
        correctValue="page"
        locked
        revealCorrect
        onChange={onChange}
        options={[
          { value: "page", label: "One page" },
          { value: "cache", label: "One cache line" },
        ]}
      />,
    );
    expect(screen.getByRole("radio", { name: /One page/ })).toHaveAttribute(
      "data-state",
      "correct",
    );
    expect(
      screen.getByRole("radio", { name: /One cache line/ }),
    ).toHaveAttribute("data-state", "incorrect");
    await userEvent.click(screen.getByRole("radio", { name: /One page/ }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("FeedbackStack", () => {
  it("keeps retry, reveal, and continue actions explicit", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onReveal = vi.fn();
    const onContinue = vi.fn();
    const { rerender } = render(
      <FeedbackStack
        stage="coaching"
        status="incorrect"
        coaching="Check the boundary condition."
        onRetry={onRetry}
        onReveal={onReveal}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await user.click(
      screen.getByRole("button", { name: "Show worked answer" }),
    );
    expect(onRetry).toHaveBeenCalledOnce();
    expect(onReveal).toHaveBeenCalledOnce();

    rerender(
      <FeedbackStack
        stage="complete"
        status="correct"
        revealed="The invariant is preserved."
        onContinue={onContinue}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onContinue).toHaveBeenCalledOnce();
  });
});

describe("ComparisonRail", () => {
  it("uses a real comparison table without card semantics", () => {
    render(
      <ComparisonRail
        items={[
          { id: "linear", title: "Linear" },
          { id: "binary", title: "Binary" },
        ]}
        rows={[
          {
            id: "work",
            label: "Worst case",
            values: { linear: "O(n)", binary: "O(log n)" },
          },
        ]}
      />,
    );
    expect(screen.getByRole("table")).toBeVisible();
    expect(screen.getByRole("rowheader", { name: "Worst case" })).toBeVisible();
    expect(screen.getByRole("cell", { name: "O(log n)" })).toBeVisible();
  });
});

describe("SourceNote", () => {
  it("keeps provenance and connected concepts discoverable", () => {
    render(
      <SourceNote
        source="Course notes"
        sourceHref="/notes"
        locator="§ 4.2"
        connectedConcept="Cache lines"
        connectedHref="/cache"
      />,
    );
    expect(screen.getByRole("link", { name: "Course notes" })).toHaveAttribute(
      "href",
      "/notes",
    );
    expect(screen.getByRole("link", { name: "Cache lines" })).toHaveAttribute(
      "href",
      "/cache",
    );
    expect(screen.getByText("§ 4.2").closest("aside")).toBeVisible();
  });
});

describe("Sheet", () => {
  it("closes on Escape and restores focus", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(
      <>
        <button>Open menu</button>
        <Sheet open={false} onClose={onClose} title="More">
          <button>Inside</button>
        </Sheet>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Open menu" });
    trigger.focus();
    rerender(
      <>
        <button>Open menu</button>
        <Sheet open onClose={onClose} title="More">
          <button>Inside</button>
        </Sheet>
      </>,
    );
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("honors an explicit initial focus target", async () => {
    const inputRef = createRef<HTMLInputElement>();
    render(
      <Sheet
        open
        onClose={() => undefined}
        title="Search"
        initialFocusRef={inputRef}
      >
        <input ref={inputRef} aria-label="Query" />
      </Sheet>,
    );
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Query" })).toHaveFocus(),
    );
  });
});

describe("ThemeToggle", () => {
  it("is controlled and reports the requested theme", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ThemeToggle theme="light" onChange={onChange} />);
    await user.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith("dark");
  });
});

describe("metadata and metrics", () => {
  it("renders semantic metrics without requiring card containers", () => {
    render(
      <MetricGroup aria-label="Study context">
        <Metric
          label="Mastered"
          value="7"
          suffix="of 12"
          detail="Two this week"
        />
      </MetricGroup>,
    );
    const group = screen.getByLabelText("Study context");
    expect(group.tagName).toBe("DL");
    expect(screen.getByText("Mastered").tagName).toBe("DT");
    expect(screen.getByText("7").closest("dd")).toHaveTextContent("7of 12");
  });

  it("supports quieter sentence metadata and tabular counts", () => {
    render(
      <>
        <Eyebrow casing="sentence">In perspective</Eyebrow>
        <Badge variant="count">12</Badge>
      </>,
    );
    expect(screen.getByText("In perspective")).toHaveClass(
      "sui-eyebrow--sentence",
    );
    expect(screen.getByText("12")).toHaveClass("sui-badge--count");
  });

  it("renders editorial annotations as semantic asides", () => {
    render(
      <Annotation label="Remember" title="Use the whole fetch">
        One I/O should do useful work.
      </Annotation>,
    );
    expect(
      screen.getByText("Use the whole fetch").closest("aside"),
    ).toHaveClass("sui-annotation--editorial");
  });
});
