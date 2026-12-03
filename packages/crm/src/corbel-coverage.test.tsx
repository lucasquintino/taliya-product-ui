import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CampaignEditor } from "./patterns/campaign-editor";
import { AnalyticsDashboard } from "./patterns/analytics-dashboard";
import { WorkflowWorkspace } from "./patterns/workflow-workspace";
afterEach(cleanup);

it("keeps the campaign draft after an unknown result and refuses another submission", () => {
  const submit = vi.fn();
  const props = {
    open: true,
    onOpenChange: vi.fn(),
    draft: { name: "Draft", subject: "Subject", preview: "", audience: "a" },
    audiences: [{ value: "a", label: "Prepared audience" }],
    onDraftChange: vi.fn(),
    onSubmit: submit,
  };
  const { rerender } = render(<CampaignEditor {...props} />);
  fireEvent.submit(screen.getByRole("form", { name: "Rascunho da campanha" }));
  expect(submit).toHaveBeenCalledTimes(1);
  rerender(<CampaignEditor {...props} saveState="unknown" />);
  expect(screen.getByLabelText("Nome da campanha")).toHaveValue("Draft");
  expect(
    screen.getByRole("button", { name: "Salvar rascunho" })
  ).toBeDisabled();
  fireEvent.submit(screen.getByRole("form", { name: "Rascunho da campanha" }));
  expect(submit).toHaveBeenCalledTimes(1);
});

it("retains verified analytics panels with explicit partial coverage and withholds blocked data", () => {
  const props = {
    metrics: [{ id: "m", label: "Verified population", value: 42 }],
    primary: { title: "Verified series", data: [{ label: "Day", value: 42 }] },
  };
  const { rerender } = render(
    <AnalyticsDashboard
      {...props}
      state="partial"
      reason="One source is unavailable"
    />
  );
  expect(screen.getByText("Verified population")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent(
    "One source is unavailable"
  );
  rerender(<AnalyticsDashboard {...props} state="blocked" />);
  expect(screen.queryByText("Verified population")).not.toBeInTheDocument();
});

it("places the supplied node editor outside the node selection button and revokes it on pending", () => {
  const flow = {
    id: "f",
    name: "Flow",
    description: "",
    enabled: false,
    facts: [],
    runs: [],
    nodes: [
      {
        id: "n",
        kind: "trigger" as const,
        label: "Prepared label",
        editable: true,
      },
    ],
  };
  const props = {
    flows: [flow],
    metrics: [],
    filter: "all" as const,
    onFilterChange: vi.fn(),
    selectedId: "f",
    onSelectionChange: vi.fn(),
    nodeEditor: {
      flowId: "f",
      nodeId: "n",
      content: <input aria-label="Step label" />,
    },
  };
  const { rerender } = render(<WorkflowWorkspace {...props} />);
  expect(
    screen.getByRole("textbox", { name: "Step label" }).closest("button")
  ).toBeNull();
  rerender(
    <WorkflowWorkspace {...props} flows={[{ ...flow, pending: true }]} />
  );
  expect(
    screen.queryByRole("textbox", { name: "Step label" })
  ).not.toBeInTheDocument();
});

it("returns focus to the recreated edit control after inline editing closes", () => {
  const flow = {
    id: "f",
    name: "Flow",
    description: "",
    enabled: false,
    facts: [],
    runs: [],
    nodes: [
      {
        id: "n",
        kind: "trigger" as const,
        label: "Prepared label",
        editable: true,
      },
    ],
  };
  function Example() {
    const [editing, setEditing] = React.useState(false);
    return (
      <WorkflowWorkspace
        flows={[flow]}
        metrics={[]}
        filter="all"
        onFilterChange={vi.fn()}
        selectedId="f"
        onSelectionChange={vi.fn()}
        onNodeEdit={() => setEditing(true)}
        nodeEditor={
          editing
            ? {
                flowId: "f",
                nodeId: "n",
                content: (
                  <input
                    aria-label="Inline label"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setEditing(false);
                    }}
                  />
                ),
              }
            : undefined
        }
      />
    );
  }
  render(<Example />);
  fireEvent.click(
    screen.getByRole("button", { name: "Editar etapa Prepared label" })
  );
  fireEvent.keyDown(screen.getByRole("textbox", { name: "Inline label" }), {
    key: "Escape",
  });
  expect(
    screen.getByRole("button", { name: "Editar etapa Prepared label" })
  ).toHaveFocus();
});
