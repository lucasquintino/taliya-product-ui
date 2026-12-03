import React, { useEffect, useId, useRef, useState } from "react";
import { Button, EmptyState, Icon, IconButton, InlineAlert, LoadingState, Modal, Popover, SearchInput, cn } from "@taliya/ui";
import type { IconName } from "@taliya/ui";

export type GlobalToolState = "ready" | "loading" | "unavailable" | "blocked";

export interface CommandSearchResult {
  id: string;
  label: string;
  group: string;
  hint?: React.ReactNode;
  icon?: IconName;
  disabled?: boolean;
}

export interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  query: string;
  onQueryChange: (query: string) => void;
  /** Only prepared, authorized results. The component never searches a provider. */
  results: CommandSearchResult[];
  onSelect: (result: CommandSearchResult) => void;
  state?: GlobalToolState;
  reason?: React.ReactNode;
  placeholder?: string;
  enableShortcut?: boolean;
}

/** Corbel finder, adapted to controlled results and the existing accessible Modal. */
export function CommandSearch({ open, onOpenChange, query, onQueryChange, results, onSelect, state = "ready", reason, placeholder = "Buscar páginas e registros…", enableShortcut = false }: CommandSearchProps) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const available = state === "ready" ? results.filter(result => !result.disabled) : [];
  const active = available.find(result => result.id === highlighted) ?? available[0];
  const optionId = (value: string) => `${id}-${encodeURIComponent(value)}`;
  const select = (result: CommandSearchResult) => {
    if (state !== "ready" || result.disabled) return;
    onSelect(result);
    onOpenChange(false);
  };

  // quality: external-sync — focus the controlled search field after its portal mounts.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => field.current?.querySelector("input")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  // quality: external-sync — the optional app-level keyboard shortcut is removed on unmount.
  useEffect(() => {
    if (!enableShortcut) return;
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !event.defaultPrevented) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [enableShortcut, onOpenChange, open]);

  const expanded = open && state === "ready" && results.length > 0;
  return <Modal open={open} onOpenChange={onOpenChange} title="Busca global" titleHidden className="tcrm-command-search" data-overlay-motion="finder" closeLabel="Fechar busca">
    <div className="tcrm-command-search__field" ref={field}>
      <SearchInput aria-label="Buscar páginas e registros" role="combobox" aria-expanded={expanded} aria-controls={expanded ? `${id}-results` : undefined} aria-activedescendant={active ? optionId(active.id) : undefined} aria-autocomplete="list" placeholder={placeholder} value={query} disabled={state === "blocked"} onChange={event => { setHighlighted(null); onQueryChange(event.target.value); }} onKeyDown={event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          if (!available.length) return;
          const index = available.findIndex(result => result.id === active?.id);
          const next = available[(index + (event.key === "ArrowDown" ? 1 : -1) + available.length) % available.length];
          if (next) { setHighlighted(next.id); document.getElementById(optionId(next.id))?.scrollIntoView({ block: "nearest" }); }
        } else if (event.key === "Enter" && active) { event.preventDefault(); select(active); }
      }} />
      <kbd aria-hidden="true">Esc</kbd>
    </div>
    {state === "loading" ? <LoadingState title="Buscando registros" variant="skeleton" /> : state !== "ready" ? <InlineAlert tone="warning" title={state === "blocked" ? "Busca não autorizada" : "Busca indisponível"}>{reason ?? "Os resultados não estão disponíveis neste contexto."}</InlineAlert> : results.length === 0 ? <EmptyState title="Nenhum resultado" description="Ajuste a busca para encontrar uma página ou registro." /> : <ul className="tcrm-command-search__list" id={`${id}-results`} role="listbox" aria-label="Resultados da busca">
      {results.flatMap((result, index) => [
        ...(index === 0 || results[index - 1]?.group !== result.group ? [<li role="presentation" className="tcrm-command-search__group" key={`group-${result.id}`}>{result.group}</li>] : []),
        <li className="tcrm-command-search__hit" key={result.id} id={optionId(result.id)} role="option" aria-selected={result.id === active?.id} aria-disabled={result.disabled || undefined} onMouseMove={() => { if (!result.disabled) setHighlighted(result.id); }} onClick={() => select(result)}>
          <span className="tcrm-command-search__lead" aria-hidden="true"><Icon name={result.icon ?? "search"} /></span>
          <strong>{result.label}</strong>{result.hint ? <small>{result.hint}</small> : null}
        </li>
      ])}
    </ul>}
  </Modal>;
}

export interface NotificationItem {
  id: string;
  title: React.ReactNode;
  time: React.ReactNode;
  icon?: IconName;
  unread?: boolean;
  disabled?: boolean;
}

export interface NotificationPanelProps {
  items: NotificationItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  state?: GlobalToolState;
  reason?: React.ReactNode;
  onOpenItem?: (item: NotificationItem) => void;
  onMarkRead?: (item: NotificationItem) => void;
  onMarkAllRead?: () => void;
}

/** Opening a notification does not implicitly mark it or a canonical message as read. */
export function NotificationPanel({ items, open, onOpenChange, state = "ready", reason, onOpenItem, onMarkRead, onMarkAllRead }: NotificationPanelProps) {
  const unread = items.filter(item => item.unread).length;
  return <Popover ariaLabel="Notificações" open={open} onOpenChange={onOpenChange} className="tcrm-notifications" width="lg" trigger={<IconButton icon="bell" label={state === "ready" && unread ? `Notificações, ${unread} não lidas` : "Notificações"} />}>
    <header className="tcrm-notifications__header"><strong>Notificações</strong>{onMarkAllRead ? <Button variant="ghost" size="sm" disabled={state !== "ready" || !unread} onClick={onMarkAllRead}>Marcar todas como lidas</Button> : null}</header>
    {state === "loading" ? <LoadingState title="Carregando notificações" variant="skeleton" /> : state !== "ready" ? <InlineAlert tone="warning" title={state === "blocked" ? "Notificações não autorizadas" : "Notificações indisponíveis"}>{reason}</InlineAlert> : items.length === 0 ? <EmptyState title="Nenhuma notificação" /> : <ul className="tcrm-notifications__list" aria-label="Notificações">
      {items.map(item => <li key={item.id} className={cn("tcrm-notifications__item", item.unread && "tcrm-notifications__item--unread")}>
        <span className="tcrm-command-search__lead" aria-hidden="true"><Icon name={item.icon ?? "bell"} /></span>
        <button className="tcrm-notifications__open" type="button" disabled={item.disabled || !onOpenItem} onClick={() => onOpenItem?.(item)}><span>{item.title}</span><small>{item.time}</small></button>
        {onMarkRead && item.unread ? <IconButton icon="check" label="Marcar como lida" disabled={item.disabled} size="sm" variant="ghost" onClick={() => onMarkRead(item)} /> : null}
      </li>)}
    </ul>}
  </Popover>;
}
