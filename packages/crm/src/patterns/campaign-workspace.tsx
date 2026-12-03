import React, { useEffect, useRef, useState } from "react";
import { layoutTokens } from "@taliya/tokens";
import {
  Button,
  Card,
  Chip,
  DataTable,
  Drawer,
  EmptyState,
  LoadingState,
  MetricTile,
  SearchInput,
  SegmentedControl,
  cn,
} from "@taliya/ui";
import type { CatalogState } from "./provider-catalog.js";
import type { AnalyticsMetric } from "./analytics-dashboard.js";

export type CampaignStatus = "sent" | "scheduled" | "draft";
export type CampaignAction =
  | "edit"
  | "duplicate"
  | "test"
  | "schedule"
  | "send"
  | "cancel-schedule"
  | "delete";
export interface CampaignPresentation {
  id: string;
  name: string;
  subject: string;
  preview: string;
  status: CampaignStatus;
  audienceLabel: string;
  recipientLabel: string;
  dateLabel: string;
  opensLabel?: string;
  clicksLabel?: string;
  revenueLabel?: string;
  sender: { name: string; email: string; logo?: React.ReactNode };
  content: React.ReactNode;
  actions?: CampaignAction[];
  pending?: boolean;
}
export interface CampaignWorkspaceProps {
  campaigns: CampaignPresentation[];
  metrics: AnalyticsMetric[];
  filter: CampaignStatus | "all";
  onFilterChange: (value: CampaignStatus | "all") => void;
  query: string;
  onQueryChange: (value: string) => void;
  selectedId?: string;
  onSelectionChange: (id: string | undefined) => void;
  onCreate?: () => void;
  onAction?: (id: string, action: CampaignAction) => void;
  state?: CatalogState;
  className?: string;
}

/** Corbel email table/drawer/device preview. Content, population and delivery callbacks remain consumer-owned. */
export function CampaignWorkspace({
  campaigns,
  metrics,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  selectedId,
  onSelectionChange,
  onCreate,
  onAction,
  state = "ready",
  className,
}: CampaignWorkspaceProps) {
  const [device, setDevice] = useState("desktop");
  if (state !== "ready")
    return (
      <section className={cn("tcrm-campaigns", className)}>
        {state === "loading" ? (
          <LoadingState title="Carregando campanhas" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Campanhas bloqueadas"
                : state === "empty"
                ? "Nenhuma campanha disponível"
                : "Campanhas indisponíveis"
            }
          />
        )}
      </section>
    );
  const visible = campaigns.filter(
    (item) =>
      (filter === "all" || item.status === filter) &&
      `${item.name} ${item.subject} ${item.audienceLabel}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase())
  );
  const selected = visible.find((item) => item.id === selectedId);
  const labels: Record<CampaignStatus, string> = {
    sent: "Enviada",
    scheduled: "Agendada",
    draft: "Rascunho",
  };
  const actions: Record<CampaignAction, string> = {
    edit: "Editar",
    duplicate: "Duplicar",
    test: "Enviar teste",
    schedule: "Agendar",
    send: "Enviar agora",
    "cancel-schedule": "Cancelar agendamento",
    delete: "Excluir",
  };
  return (
    <section className={cn("tcrm-campaigns", className)} aria-label="Campanhas">
      <div className="tcrm-workspace-metrics">
        {metrics.map((metric) => (
          <MetricTile
            key={metric.id}
            label={metric.label}
            value={metric.value}
            helperText={metric.detail}
            delta={metric.delta}
            selected={metric.highlighted}
          />
        ))}
      </div>
      <div className="tcrm-workspace-toolbar">
        <SegmentedControl
          label="Estado das campanhas"
          value={filter}
          onChange={(value) => {
            onSelectionChange(undefined);
            onFilterChange(value as CampaignStatus | "all");
          }}
          options={[
            { value: "all", label: "Todas" },
            { value: "sent", label: "Enviadas" },
            { value: "scheduled", label: "Agendadas" },
            { value: "draft", label: "Rascunhos" },
          ]}
        />
        <SearchInput
          aria-label="Buscar campanhas"
          placeholder="Buscar campanhas"
          value={query}
          onChange={(event) => {
            onSelectionChange(undefined);
            onQueryChange(event.target.value);
          }}
        />
        <Button
          variant="primary"
          leadingIcon="plus"
          disabled={!onCreate}
          onClick={onCreate}
        >
          Nova campanha
        </Button>
      </div>
      <Card className="tcrm-campaigns__table">
        <header>
          <h2>Campanhas</h2>
          <small>{visible.length} campanha(s)</small>
        </header>
        <DataTable
          rows={visible}
          columns={[
            {
              key: "name",
              header: "Campanha",
              render: (item) => (
                <span className="tcrm-campaigns__identity">
                  <strong>{item.name}</strong>
                  <small>{item.subject}</small>
                </span>
              ),
            },
            {
              key: "status",
              header: "Estado",
              render: (item) => (
                <Chip
                  tone={
                    item.status === "sent"
                      ? "success"
                      : item.status === "scheduled"
                      ? "info"
                      : "neutral"
                  }
                >
                  {labels[item.status]}
                </Chip>
              ),
            },
            {
              key: "audienceLabel",
              header: "Público",
              render: (item) => (
                <span className="tcrm-campaigns__identity">
                  <span>{item.audienceLabel}</span>
                  <small>{item.recipientLabel}</small>
                </span>
              ),
            },
            { key: "dateLabel", header: "Data" },
            {
              key: "opensLabel",
              header: "Aberturas",
              render: (item) => item.opensLabel ?? "—",
            },
            {
              key: "clicksLabel",
              header: "Cliques",
              render: (item) => item.clicksLabel ?? "—",
            },
            {
              key: "revenueLabel",
              header: "Receita",
              align: "right",
              render: (item) => item.revenueLabel ?? "—",
            },
          ]}
          onRowClick={(item) => {
            setDevice("desktop");
            onSelectionChange(item.id);
          }}
          emptyState={<EmptyState title="Nenhuma campanha encontrada" />}
        />
      </Card>
      {selected ? (
        <Drawer
          open
          title={selected.name}
          width="wide"
          onOpenChange={(open) => {
            if (!open) onSelectionChange(undefined);
          }}
          className="tcrm-campaign-preview"
          footer={
            <>
              {selected.actions?.map((action) => (
                <Button
                  key={action}
                  size="sm"
                  variant={action === "send" ? "primary" : "secondary"}
                  tone={action === "delete" ? "danger" : "default"}
                  disabled={!onAction || selected.pending}
                  onClick={() => onAction?.(selected.id, action)}
                >
                  {actions[action]}
                </Button>
              ))}
            </>
          }
        >
          <div className="tcrm-campaign-preview__meta">
            <Chip tone={selected.status === "sent" ? "success" : "neutral"}>
              {labels[selected.status]}
            </Chip>
            <span>
              {selected.audienceLabel} · {selected.recipientLabel}
            </span>
          </div>
          <div className="tcrm-campaign-preview__toolbar">
            <strong>Prévia</strong>
            <SegmentedControl
              compact
              label="Dispositivo da prévia"
              value={device}
              onChange={setDevice}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "mobile", label: "Celular" },
              ]}
            />
          </div>
          <CampaignContentPreview
            key={selected.id}
            campaign={selected}
            device={device}
          />
        </Drawer>
      ) : null}
    </section>
  );
}

/** Corbel Q: fixed 600/384px canvas scaled to its measured frame, with scoped observers. */
function CampaignContentPreview({
  campaign,
  device,
}: {
  campaign: CampaignPresentation;
  device: string;
}) {
  const frame = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ height: 0, scale: 1, x: 0 });
  const width = parseFloat(
    layoutTokens[
      device === "mobile"
        ? "layout.campaign.mobile-width"
        : "layout.campaign.desktop-width"
    ]
  );
  // quality: external-sync — preview follows actual frame/content dimensions; all observers and font callbacks are scoped.
  useEffect(() => {
    const outer = frame.current,
      inner = stage.current;
    if (!outer || !inner) return;
    let alive = true;
    const measure = () => {
      if (!alive || !outer.clientWidth) return;
      const scale = Math.min(1, outer.clientWidth / width),
        height = Math.ceil(inner.offsetHeight * scale),
        x = (outer.clientWidth - width * scale) / 2;
      setLayout((previous) =>
        previous.height === height &&
        previous.scale === scale &&
        previous.x === x
          ? previous
          : { height, scale, x }
      );
    };
    const observer =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(measure)
        : undefined;
    observer?.observe(outer);
    observer?.observe(inner);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      alive = false;
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [width]);
  return (
    <div
      className="tcrm-campaign-preview__frame"
      data-device={device}
      ref={frame}
      style={{ height: layout.height }}
    >
      <div
        className="tcrm-campaign-preview__stage"
        ref={stage}
        style={{
          width,
          transform: `translateX(${layout.x}px) scale(${layout.scale})`,
        }}
      >
        <article className="tcrm-campaign-preview__mail">
          <header>
            {campaign.sender.logo ? <span>{campaign.sender.logo}</span> : null}
            <span>
              <strong>{campaign.sender.name}</strong>
              <small>{campaign.sender.email}</small>
            </span>
            <small>{campaign.dateLabel}</small>
            <div>
              <strong>{campaign.subject}</strong>
              <small>{campaign.preview}</small>
            </div>
          </header>
          <div className="tcrm-campaign-preview__body">{campaign.content}</div>
        </article>
      </div>
    </div>
  );
}
