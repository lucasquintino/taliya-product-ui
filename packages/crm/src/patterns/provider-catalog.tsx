import React, { useState } from "react";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  LoadingState,
  Popover,
  ProgressBar,
  SearchInput,
  cn,
} from "@taliya/ui";

export type CatalogState =
  | "ready"
  | "loading"
  | "empty"
  | "unavailable"
  | "blocked";
export type ProviderAction = "connect" | "manage" | "sync" | "disconnect";
export interface ProviderCatalogItem {
  id: string;
  name: string;
  categoryId: string;
  description: React.ReactNode;
  logo?: React.ReactNode;
  status: "connected" | "disconnected" | "syncing" | "error" | "unknown";
  statusLabel?: string;
  syncLabel?: React.ReactNode;
  /** Prepared capabilities, already authorized by the caller. */
  actions?: ProviderAction[];
}
export interface ProviderCatalogProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onAction"> {
  providers: ProviderCatalogItem[];
  categories: Array<{ id: string; label: string }>;
  category: string;
  query: string;
  onCategoryChange: (id: string) => void;
  onQueryChange: (query: string) => void;
  onAction?: (provider: ProviderCatalogItem, action: ProviderAction) => void;
  state?: CatalogState;
  /** Disable counts when the supplied population does not prove connection status. */
  showConnectionCounts?: boolean;
  summaryLabel?: React.ReactNode;
  summaryDescription?: React.ReactNode;
}

/** Corbel integrations H/W/K anatomy; public compiled source provenance retained in the REA manifest. */
export function ProviderCatalog({
  providers,
  categories,
  category,
  query,
  onCategoryChange,
  onQueryChange,
  onAction,
  state = "ready",
  showConnectionCounts = true,
  summaryLabel,
  summaryDescription = "Contas e estados informados pelas fontes disponíveis.",
  className,
  ...props
}: ProviderCatalogProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  if (state !== "ready")
    return (
      <section className={cn("tcrm-provider-catalog", className)} {...props}>
        {state === "loading" ? (
          <LoadingState title="Carregando integrações" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Integrações bloqueadas"
                : state === "empty"
                ? "Nenhuma integração disponível"
                : "Integrações indisponíveis"
            }
          />
        )}
      </section>
    );
  const connected = providers.filter(
    (item) => item.status === "connected" || item.status === "syncing"
  );
  const matches = (item: ProviderCatalogItem) =>
    (category === "all" || category === item.categoryId) &&
    `${item.name} ${
      typeof item.description === "string" ? item.description : ""
    }`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase());
  const visible = providers.filter(matches);
  const actionLabel: Record<ProviderAction, string> = {
    connect: "Conectar",
    manage: "Configurações",
    sync: "Sincronizar agora",
    disconnect: "Desconectar",
  };
  const act = (item: ProviderCatalogItem, action: ProviderAction) => {
    setOpenMenu(null);
    if (item.actions?.includes(action)) onAction?.(item, action);
  };
  return (
    <section
      className={cn("tcrm-provider-catalog", className)}
      aria-label="Catálogo de integrações"
      {...props}
    >
      <Card className="tcrm-provider-catalog__summary">
        <div>
          <h2>
            {summaryLabel ?? (showConnectionCounts ? `${connected.length} de ${providers.length} integrações conectadas` : "Conexões não verificadas")}
          </h2>
          <p>{summaryDescription}</p>
        </div>
        <div>
          <div className="tcrm-provider-catalog__stack">
            {connected.map((item) => (
              <span
                className="tcrm-provider-logo tcrm-provider-logo--small"
                key={item.id}
                title={item.name}
              >
                {item.logo ?? item.name.slice(0, 1)}
              </span>
            ))}
          </div>
          {showConnectionCounts ? <ProgressBar
            label="Integrações conectadas"
            value={
              providers.length ? (connected.length / providers.length) * 100 : 0
            }
          /> : null}
        </div>
      </Card>
      <div className="tcrm-provider-catalog__toolbar">
        <div
          className="tcrm-provider-catalog__filters"
          role="group"
          aria-label="Categorias de integrações"
        >
          {[{ id: "all", label: "Todas" }, ...categories].map((item) => {
            const population = providers.filter(
              (provider) => item.id === "all" || provider.categoryId === item.id
            );
            return (
              <Button
                size="sm"
                variant={category === item.id ? "primary" : "secondary"}
                aria-pressed={category === item.id}
                key={item.id}
                onClick={() => {
                  setOpenMenu(null);
                  onCategoryChange(item.id);
                }}
              >
                {item.label}{" "}
                <small>
                  {showConnectionCounts ? <>{
                    population.filter(
                      (provider) =>
                        provider.status === "connected" ||
                        provider.status === "syncing"
                    ).length
                  }
                  /</> : null}{population.length}
                </small>
              </Button>
            );
          })}
        </div>
        <SearchInput
          aria-label="Buscar integrações"
          placeholder="Buscar integrações"
          value={query}
          onChange={(event) => {
            setOpenMenu(null);
            onQueryChange(event.target.value);
          }}
        />
      </div>
      <div className="tcrm-provider-catalog__grid">
        {visible.length ? (
          visible.map((item) => {
            const live =
              item.status === "connected" || item.status === "syncing";
            const enabled = Boolean(onAction && item.actions?.length);
            const connect = !live && item.actions?.includes("connect");
            return (
              <Card className="tcrm-provider-card" key={item.id}>
                <header>
                  <span className="tcrm-provider-logo">
                    {item.logo ?? item.name.slice(0, 1)}
                  </span>
                  <div>
                    <h3>{item.name}</h3>
                    <small>
                      {
                        categories.find(
                          (category) => category.id === item.categoryId
                        )?.label
                      }
                    </small>
                  </div>
                  {live || item.status === "error" || item.statusLabel ? (
                    <Chip tone={item.status === "error" ? "danger" : live ? "success" : "neutral"}>
                      {item.statusLabel ??
                        (item.status === "syncing"
                          ? "Sincronizando"
                          : item.status === "error"
                          ? "Erro"
                          : "Conectada")}
                    </Chip>
                  ) : null}
                </header>
                <p>{item.description}</p>
                <footer>
                  <span
                    className={cn(
                      "tcrm-provider-card__sync",
                      live && "tcrm-provider-card__sync--connected"
                    )}
                  >
                    {live ? <Icon name="refresh" size="sm" /> : null}
                    {item.syncLabel ??
                      (item.status === "unknown"
                        ? "Conexão não verificada"
                        : item.status === "disconnected"
                        ? "Não conectada"
                        : item.status === "error"
                        ? "Requer atenção"
                        : "Estado informado pela fonte")}
                  </span>
                  <Popover
                    ariaLabel={`Gerenciar ${item.name}`}
                    open={!connect && openMenu === item.id}
                    onOpenChange={(open) => {
                      if (!connect) setOpenMenu(open ? item.id : null);
                    }}
                    className="tcrm-provider-menu"
                    trigger={
                      <Button
                        size="sm"
                        variant={connect ? "primary" : "secondary"}
                        trailingIcon={connect ? undefined : "chevronDown"}
                        disabled={!enabled}
                        onClick={
                          connect
                            ? (event) => {
                                event.preventDefault();
                                act(item, "connect");
                              }
                            : undefined
                        }
                      >
                        {connect ? "Conectar" : "Gerenciar"}
                      </Button>
                    }
                  >
                    <strong>{item.name}</strong>
                    <div className="tcrm-provider-menu__actions">
                      {item.actions
                        ?.filter((action) => action !== "connect")
                        .map((action) => (
                          <Button
                            key={action}
                            size="sm"
                            variant="ghost"
                            tone={
                              action === "disconnect" ? "danger" : "default"
                            }
                            onClick={() => act(item, action)}
                          >
                            {actionLabel[action]}
                          </Button>
                        ))}
                    </div>
                  </Popover>
                </footer>
              </Card>
            );
          })
        ) : (
          <EmptyState
            title="Nenhuma integração encontrada"
            description="Ajuste a busca ou a categoria."
          />
        )}
      </div>
    </section>
  );
}
