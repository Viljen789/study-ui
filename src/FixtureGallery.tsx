import { useState } from "react";
import {
  Annotation,
  Badge,
  Button,
  Card,
  ChoiceGroup,
  ComparisonRail,
  EmptyState,
  Eyebrow,
  Field,
  FeedbackStack,
  LearningThread,
  MarginNote,
  Metric,
  MetricGroup,
  ProgressBar,
  ProgressRing,
  SegmentedControl,
  Sheet,
  Skeleton,
  SourceNote,
  Tabs,
  ThemeToggle,
  WorkingPaper,
  ProofMark,
} from "./primitives";
import {
  AnimatedNumber,
  CompletionMark,
  Reveal,
  SpotlightSurface,
  Stepper,
  TraceScrubber,
} from "./motion";
import {
  CommandGroup,
  CommandItem,
  CommandMenu,
} from "./CommandMenu";
import {
  ActivityHeatmap,
  LearningQueue,
  StudyOutcome,
} from "./patterns";

const ACTIVITY_FIXTURE = Array.from({ length: 70 }, (_, index) => {
  const date = new Date(2026, 0, 5 + index);
  return {
    date: [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-"),
    value: index % 11 === 0 ? 0 : ((index * 3) % 7) + 1,
  };
});

/** Development fixture covering every primitive and its important visual states. */
export function FixtureGallery() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [practice, setPractice] = useState(3);
  const [depth, setDepth] = useState("standard");
  const [choice, setChoice] = useState<string | null>(null);
  const [traceIndex, setTraceIndex] = useState(1);
  const [tracePlaying, setTracePlaying] = useState(false);
  const [feedbackStage, setFeedbackStage] = useState<"coaching" | "revealed">(
    "coaching",
  );
  return (
    <main
      data-theme={theme}
      style={{
        minHeight: "100dvh",
        padding: "2rem",
        background: "var(--sui-color-bg-app)",
        color: "var(--sui-color-text-primary)",
        fontFamily: "var(--sui-font-sans)",
      }}
    >
      <div
        style={{
          maxWidth: "64rem",
          margin: "0 auto",
          display: "grid",
          gap: "1.5rem",
        }}
      >
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <div
              style={{ display: "flex", alignItems: "center", gap: ".75rem" }}
            >
              <ProofMark letter="S" label="Study UI" />
              <Eyebrow tone="brand">Study UI</Eyebrow>
            </div>
            <h1
              style={{
                margin: ".35rem 0 0",
                fontFamily: "var(--sui-font-display)",
              }}
            >
              Shared study surfaces
            </h1>
          </div>
          <ThemeToggle theme={theme} onChange={setTheme} />
        </header>
        <Card>
          <div style={{ display: "flex", flexWrap: "wrap", gap: ".75rem" }}>
            <Button variant="primary">Begin session</Button>
            <Button interaction="action">Secondary action</Button>
            <Button interaction="navigation" aria-current="page">
              Current navigation
            </Button>
            <Button interaction="selection" aria-pressed="true">
              Selected option
            </Button>
            <Button variant="ghost" interaction="transport">
              Quiet transport
            </Button>
            <Button variant="danger">Delete</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Card>
        <WorkingPaper
          folio="03 / 08"
          margin={
            <>
              <MarginNote label="Why now" value="Prerequisites are ready">
                This concept is the next unresolved link in the learner's path.
              </MarginNote>
              <MarginNote label="Source" value="Lecture 05 · lines 12-18" />
            </>
          }
        >
          <Eyebrow tone="brand">Annotated working paper</Eyebrow>
          <h2
            style={{
              margin: ".4rem 0 .75rem",
              fontFamily: "var(--sui-font-display)",
            }}
          >
            The lesson carries its evidence in the margin
          </h2>
          <p
            style={{
              maxWidth: "62ch",
              color: "var(--sui-color-text-secondary)",
              lineHeight: "var(--sui-leading-body)",
            }}
          >
            The page explains the idea while the margin records where it came
            from, why it appears now, and what the learner should retrieve next.
          </p>
          <LearningThread
            items={[
              { id: "source", label: "Course note", state: "source" },
              {
                id: "prerequisite",
                label: "Retrieval practice",
                state: "prerequisite",
              },
              {
                id: "current",
                label: "Spaced recall",
                detail: "current lesson",
                state: "current",
              },
              { id: "recall", label: "Recall prompt", state: "recall" },
            ]}
          />
        </WorkingPaper>
        <MetricGroup aria-label="Study context">
          <Metric
            label="Current streak"
            value="4"
            suffix="days"
            detail="Positive context, never a warning"
          />
          <Metric label="Last 7 days" value="17" suffix="answers" />
          <Metric label="Mastered" value="7" suffix="of 12" />
        </MetricGroup>
        <LearningQueue
          eyebrow="Today's study plan"
          heading="Continue where retrieval is weakest"
          description="The queue balances overdue review with one new concept, so the next action is clear without turning the page into a dashboard."
          signals={[
            {
              id: "due",
              state: "due",
              value: 4,
              label: "cards due",
            },
            {
              id: "misconception",
              state: "misconception",
              value: 1,
              label: "misconception to revisit",
            },
            {
              id: "new",
              state: "new",
              value: 1,
              label: "new concept",
            },
          ]}
          actions={
            <>
              <Button variant="primary">Start focused review</Button>
              <Button variant="ghost">Adjust plan</Button>
            </>
          }
          aside={
            <ProgressRing value={4} max={6}>
              <span>4/6</span>
            </ProgressRing>
          }
        />
        <Card>
          <Eyebrow tone="brand">Study rhythm</Eyebrow>
          <h2 style={{ margin: ".5rem 0 1rem" }}>Recent retrieval work</h2>
          <ActivityHeatmap
            data={ACTIVITY_FIXTURE}
            ariaLabel="Ten weeks of study activity"
            getDayLabel={(day) =>
              `${day.date}: ${day.value} completed activities`
            }
            caption="Practice is shown as evidence, not pressure."
          />
        </Card>
        <StudyOutcome
          eyebrow="Review complete"
          score={{ value: 5, max: 6, label: "5 of 6 retrieved" }}
          heading="The concept is becoming durable"
          summary="You recalled the core invariant without a hint and corrected one boundary-case misconception."
          note="Schedule the next review in three days."
          details={
            <Badge tone="success">Ready to space</Badge>
          }
          actions={
            <>
              <Button variant="primary">Continue studying</Button>
              <Button variant="ghost">Review mistakes</Button>
            </>
          }
        />
        <Annotation
          tone="brand"
          label="Connection"
          title="Wide nodes keep trees shallow"
        >
          A page-aligned node turns one storage read into hundreds of routing
          decisions.
        </Annotation>
        <TraceScrubber
          activeIndex={traceIndex}
          onChange={setTraceIndex}
          isPlaying={tracePlaying}
          onTogglePlay={() => setTracePlaying((value) => !value)}
          steps={[
            { id: "root", label: "Read root", status: "complete" },
            {
              id: "compare",
              label: "Compare separator",
              description: "The key is larger, so the trace continues right.",
              status: "correct",
            },
            { id: "child", label: "Fetch child", status: "pending" },
            { id: "leaf", label: "Resolve leaf", status: "idle" },
          ]}
        />
        <FeedbackStack
          stage={feedbackStage}
          status="incorrect"
          coaching="The node width matters because storage arrives a page at a time."
          revealed="A wider node spends one page read on many useful routing decisions."
          answer="Page"
          onRetry={() => setFeedbackStage("coaching")}
          onReveal={() => setFeedbackStage("revealed")}
        />
        <ComparisonRail
          caption="The same search, with a different physical layout."
          items={[
            { id: "binary", title: "Binary tree", detail: "Narrow nodes" },
            { id: "btree", title: "B-tree", detail: "Page-wide nodes" },
          ]}
          rows={[
            {
              id: "fanout",
              label: "Fan-out",
              values: { binary: "2 children", btree: "Hundreds" },
            },
            {
              id: "reads",
              label: "Storage reads",
              values: { binary: "Many", btree: "Few" },
            },
          ]}
        />
        <SourceNote
          source="Course notes"
          locator="B-trees, § 4.2"
          connectedConcept="CPU cache lines"
        >
          The useful unit of work depends on the machine below the algorithm.
        </SourceNote>
        <Card>
          <SegmentedControl
            value={depth}
            onChange={setDepth}
            label="Explanation depth"
            options={[
              { value: "brief", label: "Brief" },
              { value: "standard", label: "Standard" },
              { value: "deep", label: "Deep" },
            ]}
          />
          <div style={{ marginTop: "1.5rem" }}>
            <ChoiceGroup
              value={choice}
              onChange={setChoice}
              correctValue="page"
              locked={choice !== null}
              options={[
                {
                  value: "page",
                  label: "One node fetch becomes one useful page read",
                },
                { value: "sort", label: "Keys no longer need ordering" },
              ]}
            />
          </div>
        </Card>
        <Reveal>
          <Card>
            <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
              <Badge tone="brand">Learn</Badge>
              <Badge tone="review">Review</Badge>
              <Badge tone="success">Complete</Badge>
              <Badge>New</Badge>
            </div>
            <div
              style={{
                marginTop: "1.25rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <ProgressRing value={practice} max={5}>
                {practice >= 5 ? (
                  <CompletionMark complete size={42} />
                ) : (
                  <span>
                    <AnimatedNumber value={practice} />
                    /5
                  </span>
                )}
              </ProgressRing>
              <Button onClick={() => setPractice((value) => value + 1)}>
                Record activity
              </Button>
            </div>
          </Card>
        </Reveal>
        <SpotlightSurface style={{ borderRadius: "var(--sui-radius-xl)" }}>
          <Card>
            <Eyebrow tone="brand">Recommended next</Eyebrow>
            <h2 style={{ margin: ".5rem 0" }}>Review your weakest concept</h2>
            <p style={{ color: "var(--sui-color-text-secondary)" }}>
              The spotlight follows intent without becoming ambient decoration.
            </p>
          </Card>
        </SpotlightSurface>
        <Card>
          <Stepper
            steps={[
              {
                id: "import",
                label: "Import",
                description: "Bring in your course material.",
                content: <p>Select a vault, PDF, or repository.</p>,
              },
              {
                id: "pace",
                label: "Choose pace",
                description: "Set a sustainable daily target.",
                content: (
                  <Field label="Daily target" type="number" defaultValue="5" />
                ),
              },
              {
                id: "begin",
                label: "Begin",
                description: "Start with the recommended activity.",
                content: <p>Your study plan is ready.</p>,
              },
            ]}
          />
        </Card>
        <Card>
          <Field
            label="Daily practice goal"
            type="number"
            defaultValue="5"
            hint="Graded answers and rated cards."
          />
          <div style={{ marginTop: "1rem" }}>
            <Field
              label="Invalid field"
              error="Enter a value between 1 and 50."
            />
          </div>
        </Card>
        <Card>
          <Tabs
            tabs={[
              { id: "today", label: "Today", content: "A clear next step." },
              {
                id: "study",
                label: "Study",
                content: "Choose a practice mode.",
              },
              { id: "locked", label: "Locked", content: null, disabled: true },
            ]}
          />
        </Card>
        <Card>
          <Button onClick={() => setCommandOpen(true)}>
            Find study material
          </Button>
          <CommandMenu
            open={commandOpen}
            onOpenChange={setCommandOpen}
            title="Find study material"
            description="Search concepts and study routes without losing your place."
            query={commandQuery}
            onQueryChange={setCommandQuery}
            inputLabel="Search concepts and subjects"
            resultSummary="3 suggested destinations"
            shortcut="mod+k"
            footer="Results preserve each product's own navigation and access rules."
          >
            <CommandGroup heading="Concepts">
              <CommandItem
                value="b-trees"
                label="B-trees"
                description="Continue the current learning thread"
                meta="Concept"
                onSelect={() => setCommandOpen(false)}
              />
              <CommandItem
                value="graph-traversal"
                label="Graph traversal"
                description="Review breadth-first and depth-first search"
                meta="Review"
                onSelect={() => setCommandOpen(false)}
              />
            </CommandGroup>
            <CommandGroup heading="Study routes">
              <CommandItem
                value="due-review"
                label="Due review"
                description="Four cards are ready"
                meta="4 due"
                tone="quiet"
                onSelect={() => setCommandOpen(false)}
              />
            </CommandGroup>
          </CommandMenu>
        </Card>
        <Card>
          <Button onClick={() => setSheetOpen(true)}>Open sheet</Button>
          <Sheet
            open={sheetOpen}
            onClose={() => setSheetOpen(false)}
            title="More"
            description="Secondary destinations stay close without crowding the primary navigation."
          >
            <Button onClick={() => setSheetOpen(false)}>Done</Button>
          </Sheet>
        </Card>
        <Card>
          <EmptyState
            title="Nothing due"
            description="Use the quiet moment to learn something new."
            action={<Button variant="secondary">Explore concepts</Button>}
          />
        </Card>
        <Card>
          <Skeleton style={{ height: "1rem", width: "45%" }} />
          <Skeleton style={{ height: "4rem", marginTop: ".75rem" }} />
        </Card>
      </div>
    </main>
  );
}
