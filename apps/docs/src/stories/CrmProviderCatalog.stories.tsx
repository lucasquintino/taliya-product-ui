import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CrmProductShell, ProviderCatalog } from "@taliya/crm";
import type {
  CatalogState,
  ProviderAction,
  ProviderCatalogItem,
} from "@taliya/crm";
import { Button, Icon, InlineAlert, Modal, Stack } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Provider Catalog",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const initial: ProviderCatalogItem[] = [
  {
    id: "meta",
    name: "Meta Ads",
    categoryId: "commercial",
    description: "Campanhas e resultados comerciais preparados pelo conector.",
    logo: <Icon name="barChart" />,
    status: "connected",
    syncLabel: "Snapshot sintético disponível",
    actions: ["manage", "sync", "disconnect"],
  },
  {
    id: "google",
    name: "Google Ads",
    categoryId: "commercial",
    description: "Investimento e conversões informados pela fonte autorizada.",
    status: "disconnected",
    actions: ["connect"],
  },
  {
    id: "tiktok",
    name: "TikTok Ads",
    categoryId: "commercial",
    description: "Resultados de anúncios com escopo da conta selecionada.",
    status: "disconnected",
    actions: ["connect"],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    categoryId: "product",
    description: "Entrega e histórico da operação por canal.",
    logo: <Icon name="message" />,
    status: "connected",
    syncLabel: "Metadados da amostra disponíveis",
    actions: ["manage", "sync", "disconnect"],
  },
  {
    id: "posthog",
    name: "PostHog",
    categoryId: "product",
    description: "Eventos de produto e funis recebidos do adaptador.",
    status: "error",
    statusLabel: "Acesso expirado · amostra",
    syncLabel: "Reconexão necessária",
    actions: ["connect", "manage"],
  },
  {
    id: "openai",
    name: "OpenAI",
    categoryId: "ai",
    description: "Uso, custo e rastreamentos de IA preparados no servidor.",
    logo: <Icon name="bot" />,
    status: "disconnected",
    actions: ["connect"],
  },
];
function CatalogExample({
  state,
  outcome,
  verified = true,
}: {
  state: CatalogState;
  outcome: "confirmed" | "unknown";
  verified?: boolean;
}) {
  const [providers, setProviders] = useState(initial),
    [category, setCategory] = useState("all"),
    [query, setQuery] = useState("");
  const [selection, setSelection] = useState<{
      item: ProviderCatalogItem;
      action: ProviderAction;
    }>(),
    [unknown, setUnknown] = useState(false);
  const action = (item: ProviderCatalogItem, action: ProviderAction) => {
    setUnknown(false);
    setSelection({ item, action });
  };
  const confirm = () => {
    if (!selection) return;
    if (outcome === "unknown") {
      setUnknown(true);
      return;
    }
    const { item, action } = selection;
    setProviders((items) =>
      items.map((current) =>
        current.id !== item.id
          ? current
          : {
              ...current,
              status: action === "disconnect" ? "disconnected" : "connected",
              statusLabel:
                action === "disconnect" ? undefined : "Conectada · amostra",
              syncLabel:
                action === "disconnect"
                  ? undefined
                  : "Resultado local da amostra confirmado",
              actions:
                action === "disconnect"
                  ? ["connect"]
                  : ["manage", "sync", "disconnect"],
            }
      )
    );
    setSelection(undefined);
  };
  return (
    <CrmProductShell
      appearance="corbel"
      sidebarItems={[
        { id: "search", label: "Buscar integrações", icon: "search" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() =>
        document
          .querySelector<HTMLInputElement>('[aria-label="Buscar integrações"]')
          ?.focus()
      }
      title="Integrações"
      navItems={[{ id: "integrations", label: "Integrações", active: true }]}
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={
        <span>Amostra sintética · nenhum provedor conectado</span>
      }
    >
      <ProviderCatalog
        state={state}
        providers={verified ? providers : providers.map(item => ({...item,status:"unknown",statusLabel:"Configuração a verificar",syncLabel:"Conexão não comprovada",actions:[]}))}
        showConnectionCounts={verified}
        summaryLabel={verified ? undefined : "Fontes da página autorizada"}
        summaryDescription={verified ? undefined : "Configuração técnica não comprova conexão ou cobertura."}
        categories={[
          { id: "commercial", label: "Comercial" },
          { id: "product", label: "Produto e canais" },
          { id: "ai", label: "Inteligência artificial" },
        ]}
        category={category}
        query={query}
        onCategoryChange={setCategory}
        onQueryChange={setQuery}
        onAction={action}
      />
      <Modal
        open={Boolean(selection)}
        onOpenChange={(open) => {
          if (!open) setSelection(undefined);
        }}
        title={
          selection
            ? `${selection.item.name} · ${
                selection.action === "connect"
                  ? "revisar conexão"
                  : selection.action === "disconnect"
                  ? "desconectar"
                  : selection.action === "sync"
                  ? "sincronizar"
                  : "configurações"
              }`
            : "Integração"
        }
        footer={
          selection?.action !== "manage" ? (
            <Button variant="primary" disabled={unknown} onClick={confirm}>
              Confirmar amostra local
            </Button>
          ) : undefined
        }
      >
        <Stack>
          <InlineAlert title="Somente demonstração local" tone="info">
            Esta story não autoriza contas, chama APIs ou altera provedores.
          </InlineAlert>
          <strong>Escopos da amostra</strong>
          <ul>
            <li>Leitura de dados da conta autorizada</li>
            <li>Estado de sincronização e erros</li>
          </ul>
          <span>Estado: {selection?.item.status}</span>
          {unknown ? (
            <InlineAlert title="Resultado desconhecido" tone="warning">
              O estado anterior foi preservado. Consulte o recibo antes de
              repetir.
            </InlineAlert>
          ) : null}
        </Stack>
      </Modal>
    </CrmProductShell>
  );
}
export const Catalog: StoryObj<{
  verified?: boolean;
  state: CatalogState;
  outcome: "confirmed" | "unknown";
}> = {
  args: { state: "ready", outcome: "confirmed", verified: true },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "unavailable", "blocked"],
    },
    outcome: { control: "select", options: ["confirmed", "unknown"] },
    verified: { control: "boolean" },
  },
  render: (args) => <CatalogExample key={args.state} {...args} />,
};
