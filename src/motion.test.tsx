import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  AnimatedNumber,
  CompletionMark,
  Reveal,
  SpotlightSurface,
  Stepper,
  TraceScrubber,
} from "./motion";

describe("motion primitives", () => {
  it("reveals content immediately when IntersectionObserver is unavailable", async () => {
    render(<Reveal>Ready to study</Reveal>);
    expect(await screen.findByText("Ready to study")).toHaveClass(
      "sui-reveal--visible",
    );
  });

  it("settles an animated number immediately when duration is zero", () => {
    const { rerender } = render(<AnimatedNumber value={2} duration={0} />);
    rerender(<AnimatedNumber value={5} duration={0} />);
    expect(screen.getByText("5")).toHaveAttribute("aria-label", "5");
  });

  it("exposes completion state without relying on animation", () => {
    render(<CompletionMark complete label="Daily goal complete" />);
    expect(
      screen.getByRole("img", { name: "Daily goal complete" }),
    ).toHaveClass("sui-completion-mark--complete");
  });

  it("supports keyboard-accessible step progression and completion", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <Stepper
        onComplete={onComplete}
        steps={[
          { id: "one", label: "Import", content: <p>Import content</p> },
          { id: "two", label: "Pace", content: <p>Choose pace</p> },
        ]}
      />,
    );
    expect(screen.getByText("Import content")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Choose pace")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Finish" }));
    expect(onComplete).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Import content")).toBeVisible();
  });

  it("tracks the pointer position for a restrained spotlight", () => {
    render(<SpotlightSurface data-testid="surface">Focus</SpotlightSurface>);
    const surface = screen.getByTestId("surface");
    vi.spyOn(surface, "getBoundingClientRect").mockReturnValue({
      x: 10,
      y: 20,
      left: 10,
      top: 20,
      right: 210,
      bottom: 120,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    fireEvent(
      surface,
      new MouseEvent("pointermove", {
        bubbles: true,
        clientX: 60,
        clientY: 70,
      }),
    );
    expect(surface.style.getPropertyValue("--sui-spotlight-x")).toBe("50px");
    expect(surface.style.getPropertyValue("--sui-spotlight-y")).toBe("50px");
  });

  it("scrubs, steps, and announces an algorithm trace", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onTogglePlay = vi.fn();
    render(
      <TraceScrubber
        activeIndex={1}
        onChange={onChange}
        onTogglePlay={onTogglePlay}
        steps={[
          { id: "a", label: "Read root", status: "complete" },
          { id: "b", label: "Compare key", status: "correct" },
          { id: "c", label: "Follow child", status: "pending" },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Next step" }));
    await user.click(screen.getByRole("button", { name: "Play" }));
    await user.click(screen.getByRole("button", { name: "Read root, 1 of 3" }));
    expect(onChange).toHaveBeenNthCalledWith(1, 2);
    expect(onChange).toHaveBeenNthCalledWith(2, 0);
    expect(onTogglePlay).toHaveBeenCalledOnce();
    expect(screen.getByRole("slider", { name: "Scrub trace" })).toHaveAttribute(
      "aria-valuetext",
      "Compare key, 2 of 3",
    );
    expect(screen.getByText(/Compare key\. Step 2 of 3\./)).toBeInTheDocument();
  });

  it("disables play when the trace is blocked", () => {
    const { container } = render(
      <TraceScrubber
        activeIndex={0}
        onChange={() => undefined}
        onTogglePlay={() => undefined}
        blockedReason="Resolve this comparison first."
        steps={[
          { id: "a", label: "Compare" },
          { id: "b", label: "Move" },
        ]}
      />,
    );
    expect(
      container.querySelector<HTMLButtonElement>(
        '.sui-trace-scrubber__play[aria-label="Play"]',
      ),
    ).toBeDisabled();
  });
});
