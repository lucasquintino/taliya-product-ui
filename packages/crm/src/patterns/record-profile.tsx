import React from "react";
import { Avatar, Button, Card, ContentGrid, InlineAlert, KeyValueRow, LoadingState, MetricTile, Stack, Tabs, cn } from "@taliya/ui";

export interface RecordProfileProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  name: string;
  avatarSrc?: string;
  status?: React.ReactNode;
  contacts?: Array<{ id: string; value: React.ReactNode }>;
  summary?: { label: React.ReactNode; value: React.ReactNode; detail?: React.ReactNode };
  metrics?: Array<{ id: string; label: React.ReactNode; value: React.ReactNode; detail?: React.ReactNode; featured?: boolean }>;
  facts?: Array<{ id: string; label: React.ReactNode; value: React.ReactNode }>;
  factsTitle?: string;
  tabs?: Array<{ id: string; label: React.ReactNode; content: React.ReactNode; disabled?: boolean }>;
  activeTab?: string;
  onTabChange?: (id: string) => void;
  actions?: React.ReactNode;
  sidebar?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  state?: "ready" | "loading" | "unavailable" | "blocked";
  reason?: React.ReactNode;
}

/** Corbel customer profile anatomy with prepared identity/metrics and domain-owned tabs. */
export function RecordProfile({ name, avatarSrc, status, contacts = [], summary, metrics = [], facts = [], factsTitle = "Informações", tabs = [], activeTab, onTabChange, actions, sidebar, onBack, backLabel = "Voltar à lista", state = "ready", reason, children, className, ...props }: RecordProfileProps) {
  if (state === "loading") return <LoadingState title="Carregando perfil" variant="skeleton" />;
  if (state !== "ready") return <InlineAlert tone="warning" title={state === "blocked" ? "Perfil não autorizado" : "Perfil indisponível"}>{reason}</InlineAlert>;
  return <section className={cn("tcrm-record-profile", className)} aria-label={`Perfil de ${name}`} {...props}>
    {onBack || actions ? <div className="tcrm-record-profile__tools">{onBack ? <Button variant="ghost" leadingIcon="chevronLeft" onClick={onBack}>{backLabel}</Button> : null}{actions ? <div className="tcrm-record-profile__actions">{actions}</div> : null}</div> : null}
    <Card className="tcrm-record-profile__hero">
      <div className="tcrm-record-profile__identity"><Avatar name={name} src={avatarSrc} size="lg" /><div className="tcrm-record-profile__copy"><h2>{name}</h2>{status}<ul className="tcrm-record-profile__contacts" aria-label="Identidade e contatos autorizados">{contacts.map(contact => <li key={contact.id}>{contact.value}</li>)}</ul></div></div>
      {summary ? <div className="tcrm-record-profile__summary"><span>{summary.label}</span><strong>{summary.value ?? "Não disponível"}</strong>{summary.detail ? <small>{summary.detail}</small> : null}</div> : null}
    </Card>
    {metrics.length ? <ContentGrid columns={metrics.length >= 4 ? 4 : metrics.length === 1 ? 1 : metrics.length === 2 ? 2 : 3}>{metrics.map(metric => <MetricTile key={metric.id} label={metric.label} value={metric.value ?? "—"} helperText={metric.detail} selected={metric.featured} />)}</ContentGrid> : null}
    {tabs.length || children || facts.length || sidebar ? <div className={cn("tcrm-record-profile__grid", !facts.length && !sidebar && "tcrm-record-profile__grid--single")}>
      <div className="tcrm-record-profile__main"><Stack>{tabs.length ? <Card><Tabs aria-label="Seções do perfil" value={activeTab} defaultValue={tabs[0]?.id} onValueChange={onTabChange} items={tabs.map(tab => ({ value: tab.id, label: tab.label, content: tab.content, disabled: tab.disabled }))} /></Card> : null}{children}</Stack></div>
      {facts.length || sidebar ? <aside className="tcrm-record-profile__sidebar"><Stack>{facts.length ? <Card><h3>{factsTitle}</h3><div role="list" aria-label={factsTitle}>{facts.map(fact => <KeyValueRow className="tcrm-record-profile__fact" label={fact.label} value={fact.value ?? "Não disponível"} key={fact.id} />)}</div></Card> : null}{sidebar}</Stack></aside> : null}
    </div> : null}
  </section>;
}
