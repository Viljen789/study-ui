import { useState } from "react";
import { Badge, Button, Card, EmptyState, Eyebrow, Field, Metric, MetricGroup, ProgressBar, ProgressRing, Sheet, Skeleton, Tabs, ThemeToggle } from "./primitives";
import { AnimatedNumber, CompletionMark, Reveal, SpotlightSurface, Stepper } from "./motion";

/** Development fixture covering every primitive and its important visual states. */
export function FixtureGallery() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [practice, setPractice] = useState(3);
  return (
    <main data-theme={theme} style={{ minHeight: "100dvh", padding: "2rem", background: "var(--sui-color-bg-app)", color: "var(--sui-color-text-primary)", fontFamily: "var(--sui-font-sans)" }}>
      <div style={{ maxWidth: "64rem", margin: "0 auto", display: "grid", gap: "1.5rem" }}>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div><Eyebrow tone="brand">Study UI</Eyebrow><h1 style={{ margin: ".35rem 0 0", fontFamily: "var(--sui-font-display)" }}>Shared study surfaces</h1></div>
          <ThemeToggle theme={theme} onChange={setTheme} />
        </header>
        <Card><div style={{ display: "flex", flexWrap: "wrap", gap: ".75rem" }}><Button variant="primary">Begin session</Button><Button>Secondary</Button><Button variant="ghost">Quiet action</Button><Button variant="danger">Delete</Button><Button loading>Loading</Button><Button disabled>Disabled</Button></div></Card>
        <MetricGroup aria-label="Study context"><Metric label="Current streak" value="4" suffix="days" detail="Positive context, never a warning" /><Metric label="Last 7 days" value="17" suffix="answers" /><Metric label="Mastered" value="7" suffix="of 12" /></MetricGroup>
        <Reveal><Card><div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}><Badge tone="brand">Learn</Badge><Badge tone="review">Review</Badge><Badge tone="success">Complete</Badge><Badge>New</Badge></div><div style={{ marginTop: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}><ProgressRing value={practice} max={5}>{practice >= 5 ? <CompletionMark complete size={42} /> : <span><AnimatedNumber value={practice} />/5</span>}</ProgressRing><Button onClick={() => setPractice((value) => value + 1)}>Record activity</Button></div></Card></Reveal>
        <SpotlightSurface style={{ borderRadius: "var(--sui-radius-xl)" }}><Card><Eyebrow tone="brand">Recommended next</Eyebrow><h2 style={{ margin: ".5rem 0" }}>Review your weakest concept</h2><p style={{ color: "var(--sui-color-text-secondary)" }}>The spotlight follows intent without becoming ambient decoration.</p></Card></SpotlightSurface>
        <Card><Stepper steps={[{ id: "import", label: "Import", description: "Bring in your course material.", content: <p>Select a vault, PDF, or repository.</p> }, { id: "pace", label: "Choose pace", description: "Set a sustainable daily target.", content: <Field label="Daily target" type="number" defaultValue="5" /> }, { id: "begin", label: "Begin", description: "Start with the recommended activity.", content: <p>Your study plan is ready.</p> }]} /></Card>
        <Card><Field label="Daily practice goal" type="number" defaultValue="5" hint="Graded answers and rated cards." /><div style={{ marginTop: "1rem" }}><Field label="Invalid field" error="Enter a value between 1 and 50." /></div></Card>
        <Card><Tabs tabs={[{ id: "today", label: "Today", content: "A clear next step." }, { id: "study", label: "Study", content: "Choose a practice mode." }, { id: "locked", label: "Locked", content: null, disabled: true }]} /></Card>
        <Card><Button onClick={() => setSheetOpen(true)}>Open sheet</Button><Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="More" description="Secondary destinations stay close without crowding the primary navigation."><Button onClick={() => setSheetOpen(false)}>Done</Button></Sheet></Card>
        <Card><EmptyState title="Nothing due" description="Use the quiet moment to learn something new." action={<Button variant="secondary">Explore concepts</Button>} /></Card>
        <Card><Skeleton style={{ height: "1rem", width: "45%" }} /><Skeleton style={{ height: "4rem", marginTop: ".75rem" }} /></Card>
      </div>
    </main>
  );
}
