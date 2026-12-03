import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ConversationList,
  ConversationThread,
  ContextPanel,
  CrmProductShell,
  ThreePaneLayout,
} from "@taliya/crm";
import type {
  ConversationListRow,
  ConversationThreadMessage,
} from "@taliya/crm";
import { Button, Drawer, InlineAlert, Modal, Stack, Toolbar } from "@taliya/ui";

const meta = {
  title: "CRM / Corbel / Inbox",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Corbel messages: lista, histórico, contexto e composer controlados; somente dados sintéticos, sem APIs, temporizadores de resposta ou mutações ao inspecionar.",
      },
    },
  },
} satisfies Meta;
export default meta;

const rows: ConversationListRow[] = [
  {
    id: "aurora",
    name: "Estúdio Aurora",
    subject: "Acesso ao aplicativo",
    preview: "Consegui entrar. Obrigada!",
    time: "10:24",
    metaLabel: "App",
    statusLabel: "Aberta",
    channel: "app",
  },
  {
    id: "marina",
    name: "Marina · demonstração",
    subject: "Dúvida sobre assinatura",
    preview: "Enviei o comprovante para análise.",
    time: "09:48",
    metaLabel: "WhatsApp",
    statusLabel: "Aberta",
    channel: "whatsapp",
    unread: true,
  },
  {
    id: "julia",
    name: "Júlia · demonstração",
    subject: "Conversa concluída",
    preview: "Tudo certo com a configuração.",
    time: "Ontem",
    metaLabel: "App",
    statusLabel: "Concluída",
    channel: "app",
  },
];
const initialMessages: Record<string, ConversationThreadMessage[]> = {
  aurora: [
    {
      id: "a1",
      sender: "Estúdio Aurora",
      body: "Olá! Preciso de ajuda para acessar o aplicativo.",
      time: "10:16",
      variant: "inbound",
    },
    {
      id: "a2",
      sender: "Equipe Taliya",
      body: "Você pode usar o mesmo acesso no aplicativo e no WhatsApp.",
      time: "10:18",
      variant: "outbound",
      status: "delivered",
    },
    {
      id: "a3",
      sender: "Estúdio Aurora",
      body: "Consegui entrar. Obrigada!",
      time: "10:24",
      variant: "inbound",
    },
  ],
  marina: [
    {
      id: "m1",
      sender: "Marina · demonstração",
      body: "Enviei o comprovante para análise.",
      time: "09:48",
      variant: "inbound",
      attachments: [
        {
          id: "receipt-sample",
          name: "Comprovante de demonstração.pdf",
          detail: "Arquivo sintético",
        },
      ],
    },
  ],
  julia: [
    {
      id: "j1",
      sender: "Júlia · demonstração",
      body: "Tudo certo com a configuração.",
      time: "Ontem",
      variant: "inbound",
    },
  ],
};

function InboxExample({
  state,
  outcome,
  readOnly = false,
  reviewMotion = false,
}: {
  reviewMotion?: boolean;
  readOnly?: boolean;
  state: "source" | "loading" | "blocked" | "empty";
  outcome: "confirmed" | "unknown";
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState(rows);
  const [selected, setSelected] = useState("aurora");
  const [pane, setPane] = useState<"list" | "conversation">("list");
  const [messages, setMessages] = useState(initialMessages);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [internal, setInternal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [contextOpen, setContextOpen] = useState(false);
  const [attachment, setAttachment] = useState<string>();
  const [notice, setNotice] = useState("");
  const sequence = useRef(0);
  const [typingFor, setTypingFor] = useState<string | null>(null);
  const visible =
    state !== "source"
      ? []
      : items.filter(
          (item) =>
            (filter !== "unread" || item.unread) &&
            (filter !== "done" || item.statusLabel === "Concluída") &&
            `${item.name} ${item.subject} ${item.preview}`
              .toLocaleLowerCase()
              .includes(query.toLocaleLowerCase())
        );
  const current = visible.find((row) => row.id === selected);
  const draftKey = current
    ? `${current.id}:${internal ? "internal" : "external"}`
    : "";
  const draft = drafts[draftKey] ?? "";
  const setDraft = (value: string) =>
    setDrafts((previous) => ({ ...previous, [draftKey]: value }));
  const context = current ? (
    <ContextPanel
      layout="inbox"
      title={current.name}
      description={`${current.metaLabel} · amostra sintética`}
      statusLabel={current.statusLabel}
      facts={[
        {
          id: "channel",
          icon: "message",
          label: "Canal",
          value: current.metaLabel,
        },
        {
          id: "identity",
          icon: "user",
          label: "Identidade",
          value: "Amostra vinculada",
        },
        {
          id: "scope",
          icon: "shieldCheck",
          label: "Escopo",
          value: "Demonstração",
        },
      ]}
      sections={[
        {
          id: "history",
          title: "Histórico compartilhado",
          description: (
            <p>
              App e WhatsApp consultam a mesma identidade e os mesmos comandos.
              Esta story não executa serviços.
            </p>
          ),
        },
      ]}
      action={
        <Button
          variant="secondary"
          onClick={() =>
            setNotice(
              "Perfil sintético solicitado. Nenhum dado externo consultado."
            )
          }
        >
          Ver perfil
        </Button>
      }
    />
  ) : (
    <ContextPanel layout="inbox" state="empty" />
  );
  const goBack = () => {
    setPane("list");
    requestAnimationFrame(() => {
      const buttons = document.querySelectorAll<HTMLButtonElement>(
        ".tcrm-inbox-list__open"
      );
      [...buttons]
        .find((button) => button.getAttribute("aria-current") === "true")
        ?.focus();
    });
  };
  const send = (text: string) => {
    if (!current || !text.trim()) return;
    if (outcome === "unknown") {
      setErrors((previous) => ({
        ...previous,
        [draftKey]:
          "Resultado desconhecido. O rascunho foi preservado; consulte a operação antes de tentar novamente.",
      }));
      return;
    }
    const id = `sample-${++sequence.current}`;
    setMessages((previous) => ({
      ...previous,
      [current.id]: [
        ...(previous[current.id] ?? []),
        {
          id,
          sender: internal ? "Nota interna · demonstração" : "Equipe Taliya",
          body: text,
          time: "Agora · amostra",
          variant: internal ? "internal" : "outbound",
          status: internal ? "locked" : "sent",
        },
      ],
    }));
    setDraft("");
    setErrors((previous) => ({ ...previous, [draftKey]: "" }));
  };
  return (
    <CrmProductShell
      appearance="corbel"
      title="Conversas"
      navItems={[{ id: "messages", label: "Conversas", active: true }]}
      sidebarItems={[
        { id: "search", label: "Buscar conversas", icon: "search" },
      ]}
      utilityItems={[{ id: "help", label: "Ajuda", icon: "help" }]}
      onSidebarSelect={() =>
        document
          .querySelector<HTMLInputElement>(".tcrm-inbox-list input")
          ?.focus()
      }
      onSidebarUtilitySelect={() =>
        setNotice(
          "Demonstração da caixa de entrada. Nenhum canal real conectado."
        )
      }
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={<span>Amostra sintética · sem envio externo</span>}
    >
      {notice ? (
        <InlineAlert title="Demonstração" tone="info">
          {notice}
        </InlineAlert>
      ) : null}
      {reviewMotion ? (
        <Toolbar wrap aria-label="Controles da amostra">
          <Button
            disabled={!current}
            aria-pressed={typingFor === current?.id}
            onClick={() =>
              setTypingFor(
                typingFor === current?.id ? null : current?.id ?? null
              )
            }
          >
            Digitação da amostra
          </Button>
          <Button
            disabled={!current}
            onClick={() => {
              if (!current) return;
              const id = `incoming-${++sequence.current}`;
              setMessages((previous) => ({
                ...previous,
                [current.id]: [
                  ...(previous[current.id] ?? []),
                  {
                    id,
                    sender: current.name,
                    body: "Mensagem recebida fornecida pela amostra",
                    time: "Agora · amostra",
                    variant: "inbound",
                  },
                ],
              }));
              setTypingFor(null);
            }}
          >
            Receber na amostra
          </Button>
          <Button
            disabled={!current}
            onClick={() => {
              if (!current) return;
              const id = `history-${++sequence.current}`;
              setMessages((previous) => ({
                ...previous,
                [current.id]: [
                  {
                    id,
                    sender: current.name,
                    body: "Mensagem histórica fornecida pela amostra",
                    time: "Anterior · amostra",
                    variant: "inbound",
                  },
                  ...(previous[current.id] ?? []),
                ],
              }));
            }}
          >
            Histórico da amostra
          </Button>
          <Button
            disabled={!current}
            onClick={() => {
              if (current)
                setMessages((previous) => ({ ...previous, [current.id]: [] }));
            }}
          >
            Esvaziar amostra
          </Button>
        </Toolbar>
      ) : null}
      <ThreePaneLayout
        layout="inbox"
        activePane={current ? pane : "list"}
        left={
          <ConversationList
            layout="inbox"
            state={state}
            rows={visible}
            selectedId={current?.id}
            searchValue={query}
            onSearchChange={(value) => {
              setQuery(value);
              setContextOpen(false);
              setAttachment(undefined);
            }}
            activeFilterId={filter}
            filters={[
              { id: "all", label: "Todas" },
              { id: "unread", label: "Não lidas" },
              { id: "done", label: "Concluídas" },
            ]}
            unreadLabel={`${
              visible.filter((row) => row.unread).length
            } não lida(s)`}
            onFilterChange={(item) => {
              setFilter(item.id);
              setContextOpen(false);
              setAttachment(undefined);
            }}
            onConversationSelect={(row) => {
              setSelected(row.id);
              setPane("conversation");
              setContextOpen(false);
              setAttachment(undefined);
            }}
            onStarChange={(row) =>
              setItems((previous) =>
                previous.map((item) =>
                  item.id === row.id
                    ? { ...item, starred: !item.starred }
                    : item
                )
              )
            }
          />
        }
        center={
          <ConversationThread
            key={current?.id ?? "empty"}
            layout="inbox"
            typing={Boolean(current) && typingFor === current?.id}
            typingLabel="Contato da amostra digitando"
            showComposer={!readOnly}
            state={state === "source" ? (current ? "source" : "empty") : state}
            contactName={current?.name}
            subject={current?.subject}
            channelLabel={String(current?.metaLabel ?? "")}
            messages={current ? messages[current.id] : []}
            actions={
              current
                ? [
                    { id: "read", label: "Marcar como lida", icon: "mail" },
                    { id: "done", label: "Concluir", icon: "check" },
                  ]
                : []
            }
            onAction={(id) => {
              if (!current) return;
              setItems((previous) =>
                previous.map((row) =>
                  row.id === current.id
                    ? {
                        ...row,
                        ...(id === "read"
                          ? { unread: false }
                          : { statusLabel: "Concluída" }),
                      }
                    : row
                )
              );
            }}
            onBack={goBack}
            onContext={() => setContextOpen(true)}
            draftValue={draft}
            onDraftChange={setDraft}
            onSend={send}
            composerError={errors[draftKey]}
            quickReplies={[
              { id: "checking", label: "Vou verificar" },
              { id: "thanks", label: "Obrigada" },
            ]}
            onQuickReply={(id) =>
              setDraft(
                `${draft}${draft ? "\n" : ""}${
                  id === "checking"
                    ? "Vou verificar e retorno por aqui."
                    : "Obrigada pelo retorno!"
                }`
              )
            }
            internalNote={internal}
            onInternalNoteChange={setInternal}
            onAttachmentOpen={(_, id) => setAttachment(id)}
          />
        }
        right={context}
      />
      <Drawer
        open={contextOpen && Boolean(current)}
        onOpenChange={setContextOpen}
        title="Contexto da conversa"
      >
        {context}
      </Drawer>
      <Modal
        open={Boolean(attachment) && Boolean(current)}
        onOpenChange={(open) => {
          if (!open) setAttachment(undefined);
        }}
        title="Anexo de demonstração"
      >
        <Stack>
          <strong>Comprovante de demonstração.pdf</strong>
          <p>
            Metadados preparados. A abertura real exige autorização e callback
            do serviço de arquivos.
          </p>
        </Stack>
      </Modal>
    </CrmProductShell>
  );
}
export const Conversation: StoryObj<{
  readOnly?: boolean;
  state: "source" | "loading" | "blocked" | "empty";
  outcome: "confirmed" | "unknown";
}> = {
  args: { state: "source", outcome: "confirmed", readOnly: false },
  argTypes: {
    readOnly: { control: "boolean" },
    state: {
      control: "select",
      options: ["source", "loading", "blocked", "empty"],
    },
    outcome: { control: "select", options: ["confirmed", "unknown"] },
  },
  render: (args) => <InboxExample {...args} />,
};

export const Lifecycle: StoryObj = {
  render: () => (
    <InboxExample state="source" outcome="confirmed" reviewMotion />
  ),
};

function InvestigationExample() {
  const [detailsOpen, setDetailsOpen] = useState(false);
  return <CrmProductShell appearance="corbel" title="Conversas" navItems={[{id:"conversations",label:"Conversas",active:true}]} regions={{browserChrome:false,backButton:false,globalActions:false}}>
    <ConversationThread layout="inbox" showComposer={false} contactName="Prestador sintético" channelLabel="Consulta de demonstração" dateLabel={null}
      messagesLeading={<Button variant="secondary" disabled>Atualizar histórico</Button>}
      messages={[
        {id:"investigation-in",accessibleLabel:"Mensagem 1",sender:"Prestador",body:"Mensagem sintética de suporte.",time:"10:16",variant:"inbound",details:<Stack><Button size="sm" variant="secondary" onClick={()=>setDetailsOpen(value=>!value)}>{detailsOpen?"Ocultar detalhes":"Ver detalhes"}</Button>{detailsOpen?<p>Detalhes sintéticos, sem chamada externa.</p>:null}</Stack>},
        {id:"investigation-out",accessibleLabel:"Mensagem 2",sender:"Taliya",body:"Resposta sintética para investigação.",time:"10:18",variant:"outbound"}
      ]}
      messagesTrailing={<p>Fonte de demonstração · nenhuma operação real.</p>}/>
  </CrmProductShell>;
}

export const Investigation: StoryObj = { render: () => <InvestigationExample /> };
