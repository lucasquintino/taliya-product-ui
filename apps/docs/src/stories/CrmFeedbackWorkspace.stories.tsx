import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CrmProductShell, FeedbackWorkspace } from "@taliya/crm";
import type {
  CatalogState,
  FeedbackDraft,
  FeedbackHistoryItem,
  FeatureRequestItem,
} from "@taliya/crm";
import { InlineAlert, Modal } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Feedback Workspace",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const initial: FeedbackDraft = {
  kind: "idea",
  rating: null,
  area: "",
  message: "",
};
const requests: FeatureRequestItem[] = [
  {
    id: "filters",
    title: "Salvar filtros da operação",
    description: "Comercial · Planejada · amostra",
    votes: 143,
    createdAt: 1,
  },
  {
    id: "channels",
    title: "Comparar canais no mesmo período",
    description: "Indicadores · Em análise · amostra",
    votes: 128,
    createdAt: 2,
  },
  {
    id: "traces",
    title: "Abrir o rastreamento da execução",
    description: "IA · Planejada · amostra",
    votes: 96,
    createdAt: 3,
  },
];
function Example({
  state,
  outcome,
}: {
  state: CatalogState;
  outcome: "confirmed" | "unknown" | "error";
}) {
  const [draft, setDraft] = useState(initial),
    [order, setOrder] = useState<"top" | "new">("top"),
    [items, setItems] = useState(requests),
    [history, setHistory] = useState<FeedbackHistoryItem[]>([
      {
        id: "prior",
        title: "Revisar os filtros por período",
        area: "Indicadores",
        dateLabel: "Amostra anterior",
        statusLabel: "Em análise",
        statusTone: "warning",
      },
    ]),
    [sendState, setSendState] = useState<"idle" | "sent" | "unknown" | "error">(
      "idle"
    ),
    [attachment, setAttachment] = useState<{ name: string; detail: string }>(),
    [attachmentError, setAttachmentError] = useState<string>(),
    [inspection, setInspection] = useState<FeedbackHistoryItem>();
  return (
    <CrmProductShell
      appearance="corbel"
      navItems={[{ id: "feedback", label: "Feedback", active: true }]}
      sidebarItems={[
        { id: "feedback", label: "Escrever feedback", icon: "message" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() =>
        document.querySelector<HTMLTextAreaElement>("textarea")?.focus()
      }
      title="Feedback"
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={<span>Amostra sintética · nenhum envio externo</span>}
    >
      {attachmentError ? (
        <InlineAlert
          tone="warning"
          title="Anexo não selecionado"
          onDismiss={() => setAttachmentError(undefined)}
        >
          {attachmentError}
        </InlineAlert>
      ) : null}
      <FeedbackWorkspace
        state={state}
        draft={draft}
        onDraftChange={(next) => {
          setDraft(next);
          setSendState("idle");
        }}
        areas={[
          { value: "commercial", label: "Comercial" },
          { value: "channels", label: "App e WhatsApp" },
          { value: "ai", label: "Inteligência artificial" },
          { value: "account", label: "Conta e equipe" },
        ]}
        history={history}
        requests={items}
        order={order}
        onOrderChange={setOrder}
        sendState={sendState}
        onSendAnother={() => setSendState("idle")}
        message="Resultado sintético da demonstração."
        onSend={() => {
          if (outcome !== "confirmed") {
            setSendState(outcome);
            return;
          }
          setHistory((rows) => [
            {
              id: `feedback-${rows.length}`,
              title: draft.message,
              area: draft.area,
              dateLabel: "Confirmação local da amostra",
              statusLabel: "Recebido · amostra",
              statusTone: "success",
            },
            ...rows,
          ]);
          setDraft(initial);
          setAttachment(undefined);
          setSendState("sent");
        }}
        onVote={(id) =>
          setItems((rows) =>
            rows.map((row) =>
              row.id !== id
                ? row
                : {
                    ...row,
                    voted: true,
                    votes: row.votes === null ? null : row.votes + 1,
                  }
            )
          )
        }
        onHistoryOpen={(id) =>
          setInspection(history.find((item) => item.id === id))
        }
        attachment={attachment}
        onAttachment={(file) => {
          setAttachmentError(undefined);
          setAttachment({
            name: file.name,
            detail: `${file.size} bytes · somente metadados locais`,
          });
        }}
        onAttachmentRemove={() => setAttachment(undefined)}
        onAttachmentError={setAttachmentError}
      />
      <Modal
        open={Boolean(inspection)}
        onOpenChange={(open) => {
          if (!open) setInspection(undefined);
        }}
        title="Feedback da amostra"
      >
        <strong>{inspection?.title}</strong>
        <p>{inspection?.statusLabel}</p>
      </Modal>
    </CrmProductShell>
  );
}
export const Workspace: StoryObj<{
  state: CatalogState;
  outcome: "confirmed" | "unknown" | "error";
}> = {
  args: { state: "ready", outcome: "confirmed" },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "blocked", "unavailable"],
    },
    outcome: { control: "select", options: ["confirmed", "unknown", "error"] },
  },
  render: (args) => <Example key={args.state} {...args} />,
};
