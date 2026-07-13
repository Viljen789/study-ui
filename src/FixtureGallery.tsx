import { useState } from "react";
import { Badge, Button, Card, EmptyState, Eyebrow, Field, ProgressBar, ProgressRing, Sheet, Skeleton, Tabs, ThemeToggle } from "./primitives";

/** Development fixture covering every primitive and its important visual states. */
export function FixtureGallery() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <main data-theme={theme} style={{ minHeight: "100dvh", padding: "2rem", background: "var(--sui-color-bg-app)", color: "var(--sui-color-text-primary)", fontFamily: "var(--sui-font-sans)" }}>
      <div style={{ maxWidth: "64rem", margin: "0 auto", display: "grid", gap: "1.5rem" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div><Eyebrow tone="brand">Study UI</Eyebrow><h1 style={{ margin: ".35rem 0 0", fontFamily: "var(--sui-font-display)" }}>Shared study surfaces</h1></div>
          <ThemeToggle theme={theme} onChange={setTheme} />
        </header>
        <Card><div style={{ display: "flex", flexWrap: "wrap", gap: ".75rem" }}><Button variant="primary">Begin session</Button><Button>Secondary</Button><Button variant="ghost">Quiet action</Button><Button variant="danger">Delete</Button><Button loading>Loading</Button><Button disabled>Disabled</Button></div></Card>
        <Card><div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}><Badge tone="brand">Learn</Badge><Badge tone="review">Review</Badge><Badge tone="success">Complete</Badge><Badge>New</Badge></div><div style={{ marginTop: "1.25rem", display: "grid", gap: "1rem" }}><ProgressBar value={3} max={5} label="Daily practice" /><ProgressRing value={3} max={5}><span>3/5</span></ProgressRing></div></Card>
        <Card><Field label="Daily practice goal" type="number" defaultValue="5" hint="Graded answers and rated cards." /><div style={{ marginTop: "1rem" }}><Field label="Invalid field" error="Enter a value between 1 and 50." /></div></Card>
        <Card><Tabs tabs={[{ id: "today", label: "Today", content: "A clear next step." }, { id: "study", label: "Study", content: "Choose a practice mode." }, { id: "locked", label: "Locked", content: null, disabled: true }]} /></Card>
        <Card><Button onClick={() => setSheetOpen(true)}>Open sheet</Button><Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="More" description="Secondary destinations stay close without crowding the primary navigation."><Button onClick={() => setSheetOpen(false)}>Done</Button></Sheet></Card>
        <Card><EmptyState title="Nothing due" description="Use the quiet moment to learn something new." action={<Button variant="secondary">Explore concepts</Button>} /></Card>
        <Card><Skeleton style={{ height: "1rem", width: "45%" }} /><Skeleton style={{ height: "4rem", marginTop: ".75rem" }} /></Card>
      </div>
    </main>
  );
}
