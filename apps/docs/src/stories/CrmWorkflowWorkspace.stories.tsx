import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CrmProductShell, WorkflowWorkspace } from "@taliya/crm";
import type {
  CatalogState,
  WorkflowNodeKind,
  WorkflowPresentation,
} from "@taliya/crm";
import { Button, InlineAlert, Input, Modal, Select, Stack } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Workflow Workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const initial: WorkflowPresentation[] = [
  {
    id: "welcome",
    name: "Boas-vindas",
    description: "Fluxo de demonstração com etapas preparadas.",
    enabled: true,
    canToggle: true,
    canTest: true,
    canDelete: true,
    nodes: [
      {
        id: "trigger",
        kind: "trigger",
        label: "Nova interação recebida",
        editable: true,
      },
      {
        id: "message",
        kind: "message",
        label: "Preparar resposta de boas-vindas",
        editable: true,
        removable: true,
      },
      {
        id: "wait",
        kind: "wait",
        label: "Aguardar revisão da equipe",
        editable: true,
        removable: true,
      },
      {
        id: "condition",
        kind: "condition",
        label: "Ação aprovada?",
        editable: true,
        removable: true,
      },
      {
        id: "task",
        kind: "task",
        label: "Criar tarefa de acompanhamento",
        editable: true,
        removable: true,
      },
    ],
    facts: [
      { label: "Execuções · amostra", value: "3" },
      { label: "Conversão", value: "Não informada" },
      { label: "Editada", value: "Snapshot sintético" },
    ],
    runs: [
      {
        id: "run-1",
        actorName: "Conta de demonstração",
        timeLabel: "Execução sintética anterior",
        statusLabel: "Concluída · amostra",
        statusTone: "success",
      },
      {
        id: "run-2",
        actorName: "Outra conta sintética",
        timeLabel: "Snapshot da amostra",
        statusLabel: "Em revisão",
        statusTone: "warning",
      },
    ],
  },
  {
    id: "followup",
    name: "Acompanhamento",
    description: "Gatilho e tarefa, sem execução de serviços.",
    enabled: false,
    canToggle: true,
    canTest: true,
    canDelete: true,
    nodes: [
      {
        id: "trigger",
        kind: "trigger",
        label: "Evento fornecido pelo servidor",
        editable: true,
      },
      {
        id: "task",
        kind: "task",
        label: "Preparar acompanhamento",
        editable: true,
        removable: true,
      },
    ],
    facts: [
      { label: "Execuções · amostra", value: "0" },
      { label: "Conversão", value: "—" },
      { label: "Editada", value: "Snapshot sintético" },
    ],
    runs: [],
  },
];
function Example({
  state,
  outcome,
}: {
  state: CatalogState;
  outcome: "confirmed" | "unknown";
}) {
  const [flows, setFlows] = useState(initial),
    [filter, setFilter] = useState<"all" | "active" | "paused">("all"),
    [selected, setSelected] = useState<string>(),
    [node, setNode] = useState<string>(),
    [editor, setEditor] = useState<{
      flow: string;
      node: string;
      label: string;
    }>(),
    [creation, setCreation] = useState(false),
    [name, setName] = useState(""),
    [template, setTemplate] = useState("blank"),
    [unknown, setUnknown] = useState(false),
    [receipt, setReceipt] = useState<string>(),
    [request, setRequest] = useState<{
      flow: string;
      action: "delete" | "test";
    }>();
  const reject = () => {
    if (outcome === "unknown") {
      setUnknown(true);
      setReceipt("Resultado desconhecido; estrutura e rascunhos preservados.");
      return true;
    }
    return false;
  };
  const insert = (flowId: string, after: string, kind: WorkflowNodeKind) => {
    if (reject()) return;
    setFlows((items) =>
      items.map((flow) => {
        if (flow.id !== flowId) return flow;
        const index = flow.nodes.findIndex((item) => item.id === after);
        if (index < 0) return flow;
        return {
          ...flow,
          nodes: [
            ...flow.nodes.slice(0, index + 1),
            {
              id: crypto.randomUUID(),
              kind,
              label: `Nova etapa: ${kind}`,
              editable: true,
              removable: true,
            },
            ...flow.nodes.slice(index + 1),
          ],
        };
      })
    );
  };
  const saveEditor = () => {
    if (!editor || unknown || reject()) return;
    setFlows((items) =>
      items.map((flow) =>
        flow.id !== editor.flow
          ? flow
          : {
              ...flow,
              nodes: flow.nodes.map((item) =>
                item.id === editor.node
                  ? { ...item, label: editor.label }
                  : item
              ),
            }
      )
    );
    setEditor(undefined);
  };
  return (
    <CrmProductShell
      appearance="corbel"
      sidebarItems={[
        { id: "flows", label: "Todas as automações", icon: "sparkles" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() => setSelected(undefined)}
      title="Automações"
      navItems={[{ id: "automations", label: "Automações", active: true }]}
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={<span>Amostra sintética · sem motor de execução</span>}
    >
      <WorkflowWorkspace
        state={state}
        flows={flows}
        metrics={[
          {
            id: "active",
            label: "Automações ativas · amostra",
            value: flows.filter((flow) => flow.enabled).length,
            highlighted: true,
          },
          { id: "all", label: "Automações na amostra", value: flows.length },
          {
            id: "runs",
            label: "Históricos disponíveis",
            value: flows.reduce((sum, flow) => sum + flow.runs.length, 0),
          },
          { id: "conversion", label: "Conversões", value: "Não informadas" },
        ]}
        filter={filter}
        onFilterChange={setFilter}
        selectedId={selected}
        onSelectionChange={(id) => {
          setSelected(id);
          setNode(undefined);
        }}
        selectedNodeId={node}
        onNodeSelect={setNode}
        saveLabel="Alterações locais da amostra · sem autosave externo"
        onCreate={() => {
          setName("");
          setUnknown(false);
          setCreation(true);
        }}
        onEnabledChange={(id, enabled) => {
          if (reject()) return;
          setFlows((items) =>
            items.map((item) => (item.id === id ? { ...item, enabled } : item))
          );
        }}
        onFlowAction={(flow, action) => {
          setUnknown(false);
          setRequest({ flow, action });
        }}
        nodeEditor={
          editor
            ? {
                flowId: editor.flow,
                nodeId: editor.node,
                content: (
                  <Input
                    aria-label="Nome da etapa"
                    value={editor.label}
                    maxLength={80}
                    autoFocus
                    readOnly={unknown}
                    onChange={(event) =>
                      setEditor({ ...editor, label: event.target.value })
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        if (editor.label.trim()) saveEditor();
                      } else if (event.key === "Escape") {
                        event.preventDefault();
                        event.stopPropagation();
                        setEditor(undefined);
                      }
                    }}
                  />
                ),
              }
            : undefined
        }
        onNodeEdit={(flow, nodeId) => {
          const item = flows
            .find((item) => item.id === flow)
            ?.nodes.find((item) => item.id === nodeId);
          if (item) {
            setUnknown(false);
            setEditor({ flow, node: nodeId, label: item.label });
          }
        }}
        onNodeRemove={(flowId, nodeId) => {
          if (reject()) return;
          setFlows((items) =>
            items.map((flow) =>
              flow.id !== flowId
                ? flow
                : {
                    ...flow,
                    nodes: flow.nodes.filter((item) => item.id !== nodeId),
                  }
            )
          );
          if (node === nodeId) setNode(undefined);
        }}
        insertKinds={[
          "wait",
          "email",
          "condition",
          "tag",
          "task",
          "message",
          "ai",
        ]}
        onNodeInsert={insert}
        onRunOpen={(flowId, runId) => {
          const run = flows
            .find((flow) => flow.id === flowId)
            ?.runs.find((run) => run.id === runId);
          if (run)
            setReceipt(
              `${run.actorName} · ${run.statusLabel} · ${run.timeLabel}`
            );
        }}
      />
      <Modal
        open={creation}
        onOpenChange={setCreation}
        title="Nova automação da amostra"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (unknown || reject()) return;
            const id = crypto.randomUUID();
            const source = template === "welcome" ? initial[0]! : initial[1]!;
            setFlows((items) => [
              ...items,
              {
                ...source,
                id,
                name,
                enabled: false,
                runs: [],
                facts: [{ label: "Execuções · amostra", value: "0" }],
                nodes:
                  template === "blank"
                    ? [
                        {
                          id: "trigger",
                          kind: "trigger",
                          label: "Escolha o evento de entrada",
                          editable: true,
                        },
                      ]
                    : source.nodes.map((item) => ({
                        ...item,
                        id: crypto.randomUUID(),
                      })),
              },
            ]);
            setCreation(false);
            setSelected(id);
          }}
        >
          <Stack>
            <Input
              label="Nome da automação"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Select
              label="Modelo da amostra"
              value={template}
              onValueChange={setTemplate}
              options={[
                { value: "blank", label: "Começar do zero" },
                { value: "welcome", label: "Boas-vindas" },
              ]}
            />
            <InlineAlert tone="info" title="Somente estrutura local">
              Criar o fluxo não ativa automações ou mensagens.
            </InlineAlert>
            <Button type="submit" variant="primary" disabled={unknown}>
              Criar estrutura da amostra
            </Button>
          </Stack>
        </form>
      </Modal>
      <Modal
        open={Boolean(request)}
        onOpenChange={(open) => {
          if (!open) setRequest(undefined);
        }}
        title={
          request?.action === "delete"
            ? "Excluir estrutura da amostra?"
            : "Teste da amostra"
        }
        footer={
          <Button
            variant="primary"
            disabled={unknown}
            onClick={() => {
              if (!request || reject()) return;
              if (request.action === "delete") {
                setFlows((items) =>
                  items.filter((item) => item.id !== request.flow)
                );
                setSelected(undefined);
              } else
                setReceipt(
                  "Recibo sintético consultado; nenhum fluxo ou provedor foi executado."
                );
              setRequest(undefined);
            }}
          >
            Confirmar na amostra
          </Button>
        }
      >
        <InlineAlert tone="info" title="Sem efeitos externos">
          Etapas e recibos desta demonstração são dados locais explícitos.
        </InlineAlert>
        {unknown ? (
          <InlineAlert tone="warning" title="Resultado desconhecido">
            Estrutura preservada.
          </InlineAlert>
        ) : null}
      </Modal>
      <Modal
        open={Boolean(receipt)}
        onOpenChange={(open) => {
          if (!open) setReceipt(undefined);
        }}
        title="Recibo da amostra"
      >
        {receipt}
      </Modal>
    </CrmProductShell>
  );
}
export const Workspace: StoryObj<{
  state: CatalogState;
  outcome: "confirmed" | "unknown";
}> = {
  args: { state: "ready", outcome: "confirmed" },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "blocked", "unavailable"],
    },
    outcome: { control: "select", options: ["confirmed", "unknown"] },
  },
  render: (args) => <Example key={args.state} {...args} />,
};
