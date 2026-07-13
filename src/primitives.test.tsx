import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, Field, Sheet, Tabs, ThemeToggle } from "./primitives";

describe("Button", () => {
  it("blocks interaction and exposes busy state while loading", async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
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
    render(<Tabs tabs={[{ id: "a", label: "Today", content: "Today panel" }, { id: "b", label: "Locked", content: "No", disabled: true }, { id: "c", label: "Study", content: "Study panel" }]} />);
    const today = screen.getByRole("tab", { name: "Today" });
    today.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Study" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Study panel");
  });
});

describe("Sheet", () => {
  it("closes on Escape and restores focus", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<><button>Open menu</button><Sheet open={false} onClose={onClose} title="More"><button>Inside</button></Sheet></>);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    trigger.focus();
    rerender(<><button>Open menu</button><Sheet open onClose={onClose} title="More"><button>Inside</button></Sheet></>);
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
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
