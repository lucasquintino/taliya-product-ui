import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommandSearch, CrmProductShell, CrmWorklistTable, NotificationPanel, RecordProfile } from "@taliya/crm";
import type { CommandSearchResult, GlobalToolState, NotificationItem } from "@taliya/crm";
import { Button, Card, Chip, InlineAlert, MetaText, Modal, Stack } from "@taliya/ui";

const meta = { title: "CRM / Corbel / Utilities", parameters: { layout: "fullscreen", docs: { description: { component: "Busca, notificações e perfil derivados do Corbel. Fixtures sintéticas, callbacks locais; nenhuma leitura ou operação externa." } } } } satisfies Meta;
export default meta;

const pages: CommandSearchResult[] = [
  { id: "commercial", label: "Comercial", group: "Páginas", hint: "Abrir página", icon: "barChart" },
  { id: "accounts", label: "Prestadores", group: "Páginas", hint: "Abrir página", icon: "users" },
  { id: "conversations", label: "Conversas e IA", group: "Páginas", hint: "Abrir página", icon: "message" },
  { id: "sources", label: "Integrações", group: "Páginas", hint: "Abrir página", icon: "link" },
  { id: "sample", label: "Estúdio Aurora", group: "Registros sintéticos", hint: "Perfil de demonstração", icon: "user" }
];

function SearchExample({ state }: { state: GlobalToolState }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("commercial");
  return <CrmProductShell appearance="corbel" title={pages.find(item => item.id === selected)?.label ?? "Comercial"} navItems={pages.slice(0, 4).map(item => ({ id: item.id, label: item.label, active: item.id === selected }))} onNavChange={setSelected} sidebarItems={[{ id: "search", label: "Buscar", icon: "search" }]} utilityItems={[]} onSidebarSelect={() => setOpen(true)} regions={{ browserChrome: false, backButton: false, globalActions: false }} pageHeaderActions={<Button variant="secondary" leadingIcon="search" onClick={() => setOpen(true)}>Buscar</Button>}>
    <Card><Stack><strong>Busca por páginas e registros</strong><MetaText>Dados sintéticos. Use ⌘K ou Ctrl+K para abrir, as setas para navegar e Enter para selecionar.</MetaText><p role="status">Destino selecionado: {pages.find(item => item.id === selected)?.label}</p></Stack></Card>
    <CommandSearch open={open} onOpenChange={setOpen} query={query} onQueryChange={setQuery} results={pages.filter(item => item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()))} onSelect={item => setSelected(item.id)} state={state} enableShortcut reason="A busca está bloqueada ou indisponível nesta demonstração." />
  </CrmProductShell>;
}

export const Search: StoryObj<{ state: GlobalToolState }> = { args: { state: "ready" }, argTypes: { state: { control: "select", options: ["ready", "loading", "unavailable", "blocked"] } }, render: args => <SearchExample {...args} /> };

const initialNotices: NotificationItem[] = [
  { id: "source", title: "Uma fonte precisa de revisão", time: "Há 3 horas · demonstração", icon: "link", unread: true },
  { id: "delivery", title: "Entrega aguardando confirmação", time: "Há 16 minutos · demonstração", icon: "alert", unread: true },
  { id: "report", title: "Relatório disponível para consulta", time: "Ontem · demonstração", icon: "barChart" }
];

function NoticesExample({ state }: { state: GlobalToolState }) {
  const [items, setItems] = useState(initialNotices);
  const [selected, setSelected] = useState<NotificationItem | null>(null);
  const [open, setOpen] = useState(false);
  return <CrmProductShell appearance="corbel" title="Notificações" navItems={[{ id: "today", label: "Hoje", active: true }]} sidebarItems={[]} utilityItems={[]} regions={{ browserChrome: false, sidebar: false, backButton: false, globalActions: false }} topbarEnd={<NotificationPanel items={items} state={state} open={open} onOpenChange={setOpen} reason="Leitura não confirmada na demonstração." onOpenItem={item => { setSelected(item); setOpen(false); }} onMarkRead={item => setItems(previous => previous.map(row => row.id === item.id ? { ...row, unread: false } : row))} onMarkAllRead={() => setItems(previous => previous.map(item => ({ ...item, unread: false })))} />}>
    <Card><Stack><strong>Central de notificações</strong><MetaText>Amostra sintética. Abrir um item não altera sua leitura; marcar como lido é uma ação explícita.</MetaText><p role="status">{items.filter(item => item.unread).length} notificações não lidas na amostra</p></Stack></Card>
    <Modal open={Boolean(selected)} onOpenChange={value => { if (!value) setSelected(null); }} title="Detalhe da notificação" description="Conteúdo de demonstração, sem origem conectada."><p>{selected?.title}</p><MetaText>O estado de leitura permanece o mesmo ao consultar este detalhe.</MetaText></Modal>
  </CrmProductShell>;
}
export const Notifications: StoryObj<{ state: GlobalToolState }> = { args: { state: "ready" }, argTypes: { state: { control: "select", options: ["ready", "loading", "unavailable", "blocked"] } }, render: args => <NoticesExample {...args} /> };

function ProfileExample({ state, name }: { state: "ready" | "loading" | "unavailable" | "blocked"; name: string }) {
  const [selected, setSelected] = useState(true);
  const [tab, setTab] = useState("summary");
  const sections = [
    { id: "summary", label: "Resumo", content: <Stack><strong>Resumo do prestador</strong><MetaText>Perfil sintético utilizado para conferir a apresentação.</MetaText><Chip tone="success">Amostra disponível</Chip></Stack> },
    { id: "commercial", label: "Comercial", content: <p>Origem da amostra: landing de demonstração.</p> },
    { id: "conversations", label: "Conversas e IA", content: <p>Nenhuma conversa real é carregada nesta story.</p> },
    { id: "product", label: "Produto", content: <p>Eventos sintéticos são apresentados somente para demonstração.</p> },
    { id: "finance", label: "Receita e custos", content: <InlineAlert tone="warning" title="Fonte não configurada">Ausência de fonte não representa saldo zero.</InlineAlert> },
    { id: "operations", label: "Operação", content: <p>A consulta não executa reenvios ou comandos.</p> },
    { id: "history", label: "Histórico", content: <p>Entrada sintética registrada em 25/10/2026 para esta demonstração.</p> }
  ];
  return <CrmProductShell appearance="corbel" title={selected ? (state === "ready" ? name : "Perfil do prestador") : "Prestadores"} pageHeaderActions={<MetaText>Amostra sintética</MetaText>} navItems={[{ id: "accounts", label: "Prestadores", active: true }]} regions={{ browserChrome: false, sidebar: false, backButton: false, globalActions: false }}>
    {selected ? <RecordProfile state={state} reason="Acesso ao perfil não confirmado nesta demonstração." name={name} contacts={[{ id: "email", value: "aurora@example.invalid" }, { id: "location", value: "Cidade de demonstração" }]} status={<Chip tone="neutral">Amostra</Chip>} summary={{ label: "Situação da fonte", value: "Demonstração", detail: "Nenhuma conta real conectada" }} metrics={[{ id: "channels", label: "Canais da amostra", value: "App + WhatsApp", detail: "Exemplo de apresentação", featured: true }, { id: "identity", label: "Vínculo", value: "Identificado", detail: "Dado sintético" }, { id: "update", label: "Atualização", value: "25 out", detail: "Snapshot desta story" }]} facts={[{ id: "created", label: "Cadastro", value: "25/10/2026" }, { id: "owner", label: "Responsável", value: "Operador de demonstração" }, { id: "coverage", label: "Cobertura", value: "Amostra sintética" }]} onBack={() => setSelected(false)} tabs={sections} activeTab={tab} onTabChange={setTab} sidebar={<Card><Stack><strong>Observações</strong><MetaText>Componente recebe apenas campos autorizados pelo consumidor. Nenhum contato, nota ou histórico é criado como fallback.</MetaText></Stack></Card>} /> : <CrmWorklistTable ariaLabel="Prestadores sintéticos" columns={[{ key: "name", header: "Prestador" }, { key: "source", header: "Origem" }]} rows={[{ id: "sample", name, source: "Demonstração" }]} onRowSelect={() => setSelected(true)} mobileLayout={{ primaryKey: "name", openLabel: "Abrir perfil" }} />}
  </CrmProductShell>;
}

export const Profile: StoryObj<{ state: "ready" | "loading" | "unavailable" | "blocked"; name: string }> = { args: { state: "ready", name: "Estúdio Aurora" }, argTypes: { state: { control: "select", options: ["ready", "loading", "unavailable", "blocked"] } }, render: args => <ProfileExample {...args} /> };
