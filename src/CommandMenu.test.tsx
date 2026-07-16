import { useState } from "react";
import {
  cleanup,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CommandGroup,
  CommandItem,
  CommandMenu,
} from "./CommandMenu";

afterEach(cleanup);

function MenuFixture({
  onSelect,
  shortcut = false,
}: {
  onSelect: (value: string) => void;
  shortcut?: "mod+k" | false;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open search
      </button>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        title="Find study material"
        query={query}
        onQueryChange={setQuery}
        inputLabel="Search concepts"
        resultSummary="2 results"
        shortcut={shortcut}
      >
        <CommandGroup heading="Concepts">
          <CommandItem
            value="arrays"
            label="Arrays"
            description="Contiguous storage"
            onSelect={onSelect}
          />
          <CommandItem
            value="graphs"
            label="Graphs"
            onSelect={onSelect}
          />
        </CommandGroup>
      </CommandMenu>
    </>
  );
}

describe("CommandMenu", () => {
  it("focuses the query and restores the trigger after Escape", async () => {
    const user = userEvent.setup();
    render(<MenuFixture onSelect={() => undefined} />);
    const trigger = screen.getByRole("button", { name: "Open search" });
    await user.click(trigger);
    const input = screen.getByRole("combobox", { name: "Search concepts" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("keeps filtering app-owned and selects through keyboard navigation", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<MenuFixture onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: "Open search" }));
    const input = screen.getByRole("combobox", { name: "Search concepts" });
    await user.type(input, "not a built-in filter");
    expect(screen.getByText("Arrays")).toBeVisible();
    expect(screen.getByText("Graphs")).toBeVisible();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("arrays");
  });

  it("opens with the shared Mod-K shortcut", async () => {
    const user = userEvent.setup();
    render(<MenuFixture onSelect={() => undefined} shortcut="mod+k" />);
    await user.keyboard("{Control>}k{/Control}");
    expect(
      await screen.findByRole("dialog", { name: "Find study material" }),
    ).toBeVisible();
  });
});
