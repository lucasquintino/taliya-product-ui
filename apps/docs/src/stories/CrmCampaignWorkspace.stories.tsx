import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CampaignEditor,
  CampaignWorkspace,
  CrmProductShell,
} from "@taliya/crm";
import type {
  CampaignAction,
  CampaignPresentation,
  CampaignStatus,
  CatalogState,
} from "@taliya/crm";
import {
  Button,
  Card,
  InlineAlert,
  Input,
  Modal,
  Stack,
} from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Campaign Workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const content = (title: string) => (
  <Stack>
    <strong>Taliya · demonstração</strong>
    <Card>
      <small>Prévia de campanha</small>
      <h2>{title}</h2>
      <p>
        Conteúdo preparado pelo consumidor. Esta prévia não carrega
        rastreadores, dispara eventos ou envia mensagens.
      </p>
      <Button disabled variant="primary">
        Ação da campanha
      </Button>
    </Card>
    <p>Conheça os recursos que ajudam a acompanhar o seu dia.</p>
    <small>Você recebe estas novidades conforme suas preferências.</small>
  </Stack>
);
const base = {
  sender: { name: "Equipe Taliya · amostra", email: "equipe@example.invalid" },
  audienceLabel: "Público de demonstração",
  recipientLabel: "100 registros sintéticos",
};
const initial: CampaignPresentation[] = [
  {
    ...base,
    id: "scheduled",
    name: "Atualização da operação",
    subject: "Veja as novidades",
    preview: "Conheça os recursos disponíveis.",
    status: "scheduled",
    dateLabel: "28/10/2026 · 09:00 · amostra",
    content: content("Veja as novidades"),
    actions: ["edit", "duplicate", "test", "cancel-schedule", "delete"],
  },
  {
    ...base,
    id: "draft",
    name: "Boas-vindas",
    subject: "Vamos começar?",
    preview: "Seu primeiro passo com a Taliya.",
    status: "draft",
    dateLabel: "Rascunho · amostra",
    content: content("Vamos começar?"),
    actions: ["edit", "duplicate", "test", "schedule", "send", "delete"],
  },
  {
    ...base,
    id: "sent",
    name: "Resumo do produto",
    subject: "Sua operação em um só lugar",
    preview: "App e WhatsApp no mesmo contexto.",
    status: "sent",
    dateLabel: "23/10/2026 · amostra",
    opensLabel: "48% · sintético",
    clicksLabel: "8% · sintético",
    revenueLabel: "Não informada",
    content: content("Sua operação em um só lugar"),
    actions: ["duplicate", "test"],
  },
];
interface Editor {
  id?: string;
  name: string;
  subject: string;
  preview: string;
  audience: string;
}
function Example({
  state,
  outcome,
}: {
  state: CatalogState;
  outcome: "confirmed" | "unknown";
}) {
  const [items, setItems] = useState(initial),
    [filter, setFilter] = useState<CampaignStatus | "all">("all"),
    [query, setQuery] = useState(""),
    [selectedId, setSelectedId] = useState<string>(),
    [editor, setEditor] = useState<Editor>(),
    [request, setRequest] = useState<{ id: string; action: CampaignAction }>(),
    [unknown, setUnknown] = useState(false),
    [scheduled, setScheduled] = useState("2026-10-28T09:00");
  const action = (id: string, action: CampaignAction) => {
    const item = items.find((item) => item.id === id);
    if (!item) return;
    setUnknown(false);
    if (action === "edit") {
      setEditor({
        id,
        name: item.name,
        subject: item.subject,
        preview: item.preview,
        audience: "demo",
      });
      return;
    }
    if (action === "duplicate") {
      setItems((rows) => [
        ...rows,
        {
          ...item,
          id: crypto.randomUUID(),
          name: `${item.name} · cópia`,
          status: "draft",
          dateLabel: "Rascunho · amostra",
          actions: ["edit", "duplicate", "test", "schedule", "send", "delete"],
        },
      ]);
      return;
    }
    setRequest({ id, action });
  };
  const confirm = () => {
    if (!request) return;
    if (outcome === "unknown") {
      setUnknown(true);
      return;
    }
    if (request.action === "delete") {
      setItems((rows) => rows.filter((item) => item.id !== request.id));
      setSelectedId(undefined);
    } else if (request.action !== "test") {
      setItems((rows) =>
        rows.map((item) =>
          item.id !== request.id
            ? item
            : {
                ...item,
                status:
                  request.action === "send"
                    ? "sent"
                    : request.action === "schedule"
                    ? "scheduled"
                    : "draft",
                dateLabel:
                  request.action === "schedule"
                    ? `${scheduled} · amostra`
                    : "Confirmação local · amostra",
                actions:
                  request.action === "send"
                    ? ["duplicate", "test"]
                    : [
                        "edit",
                        "duplicate",
                        "test",
                        "schedule",
                        "send",
                        "delete",
                      ],
              }
        )
      );
    }
    setRequest(undefined);
  };
  return (
    <CrmProductShell
      appearance="corbel"
      sidebarItems={[
        { id: "search", label: "Buscar campanhas", icon: "search" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() =>
        document
          .querySelector<HTMLInputElement>('[aria-label="Buscar campanhas"]')
          ?.focus()
      }
      title="Campanhas"
      navItems={[{ id: "campaigns", label: "Campanhas", active: true }]}
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={<span>Amostra sintética · sem envio externo</span>}
    >
      <CampaignWorkspace
        state={state}
        campaigns={items}
        metrics={[
          {
            id: "all",
            label: "Campanhas na amostra",
            value: items.length,
            highlighted: true,
          },
          {
            id: "sent",
            label: "Enviadas · amostra",
            value: items.filter((item) => item.status === "sent").length,
          },
          {
            id: "scheduled",
            label: "Agendadas · amostra",
            value: items.filter((item) => item.status === "scheduled").length,
          },
          {
            id: "draft",
            label: "Rascunhos · amostra",
            value: items.filter((item) => item.status === "draft").length,
          },
        ]}
        filter={filter}
        onFilterChange={setFilter}
        query={query}
        onQueryChange={setQuery}
        selectedId={selectedId}
        onSelectionChange={setSelectedId}
        onCreate={() => {
          setUnknown(false);
          setEditor({ name: "", subject: "", preview: "", audience: "demo" });
        }}
        onAction={action}
      />
      {editor ? (
        <CampaignEditor
          open
          title={
            editor.id
              ? "Editar campanha da amostra"
              : "Nova campanha da amostra"
          }
          onOpenChange={(open) => {
            if (!open) setEditor(undefined);
          }}
          draft={editor}
          audiences={[{ value: "demo", label: "100 registros sintéticos" }]}
          onDraftChange={(draft) => setEditor({ ...editor, ...draft })}
          saveState={unknown ? "unknown" : "idle"}
          submitLabel="Salvar rascunho da amostra"
          onSubmit={() => {
            if (!editor || unknown) return;
            if (outcome === "unknown") {
              setUnknown(true);
              return;
            }
            const next: CampaignPresentation = {
              ...base,
              id: editor.id ?? crypto.randomUUID(),
              name: editor.name,
              subject: editor.subject,
              preview: editor.preview,
              status: "draft",
              dateLabel: "Rascunho local · amostra",
              content: content(editor.subject),
              actions: [
                "edit",
                "duplicate",
                "test",
                "schedule",
                "send",
                "delete",
              ],
            };
            setItems((rows) =>
              editor.id
                ? rows.map((item) => (item.id === editor.id ? next : item))
                : [...rows, next]
            );
            setEditor(undefined);
          }}
        />
      ) : null}
      <Modal
        open={Boolean(request)}
        onOpenChange={(open) => {
          if (!open) setRequest(undefined);
        }}
        title={
          request?.action === "schedule"
            ? "Agendar campanha da amostra"
            : "Revisar ação da campanha"
        }
        footer={
          <Button variant="primary" disabled={unknown} onClick={confirm}>
            Confirmar somente na amostra
          </Button>
        }
      >
        <Stack>
          <InlineAlert tone="info" title="Nenhuma entrega externa">
            A ação altera somente os registros sintéticos desta story.
          </InlineAlert>
          <strong>{items.find((item) => item.id === request?.id)?.name}</strong>
          <span>Ação: {request?.action}</span>
          {request?.action === "schedule" ? (
            <Input
              label="Data e hora da amostra"
              type="datetime-local"
              value={scheduled}
              onChange={(event) => setScheduled(event.target.value)}
            />
          ) : null}
          {unknown ? (
            <InlineAlert tone="warning" title="Resultado desconhecido">
              Campanha e estado anteriores preservados.
            </InlineAlert>
          ) : null}
        </Stack>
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
