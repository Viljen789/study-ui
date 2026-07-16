import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ActivityHeatmap,
  LearningQueue,
  StudyOutcome,
} from "./patterns";

describe("LearningQueue", () => {
  it("publishes one labelled next-action hierarchy with semantic signals", () => {
    render(
      <LearningQueue
        eyebrow="Recommended next"
        heading="Make one focused move"
        description="Start with the work that is ready now."
        signals={[
          { id: "due", state: "due", value: 3, label: "due" },
          { id: "new", state: "new", value: 1, label: "new" },
        ]}
        actions={<button>Start recommended</button>}
      />,
    );
    const region = screen.getByRole("region", {
      name: "Make one focused move",
    });
    expect(region).toHaveTextContent("3due");
    expect(region.querySelector('[data-state="due"]')).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Start recommended" }),
    ).toBeVisible();
  });
});

describe("ActivityHeatmap", () => {
  it("keeps local day labels and omits future placeholders", () => {
    render(
      <ActivityHeatmap
        ariaLabel="Review activity. Busiest day: 4 reviews."
        data={[
          { date: "2026-07-14", value: 0 },
          { date: "2026-07-15", value: 4 },
          { date: "2026-07-16", value: 0, future: true },
        ]}
        getDayLabel={(day) => `${day.value} reviews · ${day.date}`}
        caption="Two recorded days."
      />,
    );
    expect(
      screen.getByRole("img", {
        name: "Review activity. Busiest day: 4 reviews.",
      }),
    ).toBeVisible();
    expect(screen.getByText("4 reviews · 2026-07-15")).toBeInTheDocument();
    expect(screen.queryByText("0 reviews · 2026-07-16")).toBeNull();
    expect(screen.getByText("Two recorded days.")).toBeVisible();
  });
});

describe("StudyOutcome", () => {
  it("connects its heading and exposes an honest score", () => {
    render(
      <StudyOutcome
        eyebrow="Session complete"
        score={{ value: 7, max: 10, label: "Scored 7 of 10" }}
        heading="Solid recall"
        summary="Return to the three missed concepts."
        actions={<button>Continue with graphs</button>}
      />,
    );
    expect(
      screen.getByRole("region", { name: "Solid recall" }),
    ).toBeVisible();
    expect(
      screen.getByRole("progressbar", { name: "Scored 7 of 10" }),
    ).toHaveAttribute("aria-valuenow", "0.7");
  });
});
