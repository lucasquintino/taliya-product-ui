import { useCallback, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { CrmProductShell, CrmWorklistTable, CrmRecordDrawer, KanbanBoard, KanbanColumn, KanbanCard } from "@taliya/crm";
import type { CrmWorklistTableColumn, CrmWorklistTableState } from "@taliya/crm";
import { Button, Checkbox, Chip, ContentGrid, FilterBar, IconButton, InlineAlert, Input, MetaText, MetricTile, Modal, SearchInput, SegmentedControl, Select, SelectionBar, Stack, Stepper, Timeline, Toast } from "@taliya/ui";
import type { PointerSortMove } from "@taliya/ui";

interface WorklistDemoRow {
  id: string;
  name: string;
  owner: string;
  status: "Aberta" | "Em andamento" | "Aguardando";
  deadline: string;
  activity: string;
}

const columns: Array<CrmWorklistTableColumn<WorklistDemoRow>> = [
  {
    key: "name",
    header: "Item",
    sortable: true,
    width: "28%",
    render: (row) => <strong>{row.name}</strong>
  },
  { key: "owner", header: "Dono", sortable: true, width: "16%" },
  {
    key: "status",
    header: "Status",
    sortable: true,
    width: "18%",
    render: (row) => <Chip tone={row.status === "Aguardando" ? "warning" : "info"}>{row.status}</Chip>
  },
  { key: "deadline", header: "Prazo", sortable: true, width: "14%" },
  { key: "activity", header: "Ultima atividade", sortable: true }
];

const rows: WorklistDemoRow[] = [
  {
    id: "ana",
    name: "Confirmar reposicao da Ana",
    owner: "Recepcao",
    status: "Aberta",
    deadline: "Hoje",
    activity: "Ana pediu reposicao por WhatsApp"
  },
  {
    id: "marina",
    name: "Validar comprovante da Marina",
    owner: "Financeiro",
    status: "Em andamento",
    deadline: "Hoje",
    activity: "Comprovante enviado as 10:12"
  },
  {
    id: "julia",
    name: "Aguardar retorno da Julia",
    owner: "Atendimento",
    status: "Aguardando",
    deadline: "Amanha",
    activity: "Aguardando janela de contato"
  }
];

const meta = {
  title: "CRM / Layout / CrmWorklistTable"
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function WorklistTableExample({ state = "source" }: { state?: CrmWorklistTableState }) {
  return (
    <div className="sb-crm-worklist-table-story" style={{ width: "min(100%, 780px)" }}>
      <CrmWorklistTable
        ariaLabel="Tabela padrao da familia worklist"
        columns={columns}
        emptyDescription="Os registros filtrados aparecem aqui."
        emptyTitle="Nenhum item"
        heading="Itens recentes"
        loadingTitle="Carregando itens"
        pagination={{
          itemsPerPage: "10",
          label: "1-3 de 3"
        }}
        rows={rows}
        selectedRowId="ana"
        state={state}
      />
    </div>
  );
}

export const Source: Story = {
  render: () => <WorklistTableExample />
};

export const WithRowActions: Story = {
  render: () => (
    <div className="sb-crm-worklist-table-story" style={{ width: "min(100%, 780px)" }}>
      <CrmWorklistTable
        actionColumnWidth="44px"
        ariaLabel="Tabela padrao da familia worklist com acoes"
        columns={columns}
        pagination={{
          itemsPerPage: "10",
          label: "1-3 de 3"
        }}
        rowActions={(row) => <IconButton icon="more" label={`Mais acoes de ${row.name}`} size="sm" variant="ghost" />}
        rows={rows}
        selectedRowId="ana"
      />
    </div>
  )
};

export const CompactRows: Story = {
  render: () => (
    <div className="sb-crm-worklist-table-story" style={{ width: "min(100%, 780px)" }}>
      <CrmWorklistTable
        ariaLabel="Tabela compacta da familia worklist"
        columns={columns}
        density="compact"
        pagination={{
          itemsPerPage: "10",
          label: "1-3 de 3"
        }}
        rowActions={(row) => <IconButton icon="more" label={`Mais acoes de ${row.name}`} size="sm" variant="ghost" />}
        rows={rows}
        selectedRowId="ana"
      />
    </div>
  )
};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {(["source", "loading", "empty", "blocked"] satisfies CrmWorklistTableState[]).map((state) => (
        <WorklistTableExample key={state} state={state} />
      ))}
    </div>
  )
};


export const BlockedWithoutRows: Story = {
  render: () => <CrmWorklistTable
    ariaLabel="População indisponível"
    columns={columns}
    rows={[]}
    state="blocked"
    blockedTitle="Leitura não confirmada"
    blockedDescription="A fonte indisponível não confirma a quantidade de registros."
  />
};


type RecordsPreviewProps = { outcome: "confirmed" | "error" | "unknown"; state: CrmWorklistTableState };
const statuses: WorklistDemoRow["status"][] = ["Aberta", "Em andamento", "Aguardando"];

function CorbelRecordsRender({ outcome, state }: RecordsPreviewProps) {
  const [records, setRecords] = useState(rows);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState("table");
  const [page, setPage] = useState("commercial");
  const [draft, setDraft] = useState<WorklistDemoRow | null>(null);
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const [boardError, setBoardError] = useState("");
  const [checklistError, setChecklistError] = useState<{ id: string; message: string } | null>(null);
  const [checklists, setChecklists] = useState<Record<string, boolean[]>>({ ana: [false, false], marina: [true, false], julia: [true, true] });
  const moveCard = useCallback((move: PointerSortMove) => {
    if (state !== "source" || !statuses.includes(move.toListId as WorklistDemoRow["status"])) return;
    setBoardError("");
    setReceipt("");
    if (outcome !== "confirmed") { setBoardError(outcome === "unknown" ? "Movimentação não confirmada. O quadro mantém a posição conhecida; consulte o mesmo resultado antes de repetir." : "Não foi possível mover. O quadro mantém a posição conhecida."); return; }
    setRecords(previous => {
      const item = previous.find(row => row.id === move.itemId && row.status === move.fromListId);
      if (!item) return previous;
      const next = previous.filter(row => row.id !== item.id);
      let index = move.beforeId ? next.findIndex(row => row.id === move.beforeId && row.status === move.toListId) : -1;
      if (index < 0) index = next.reduce((last, row, index) => row.status === move.toListId ? index : last, -1) + 1;
      next.splice(index, 0, { ...item, status: move.toListId as WorklistDemoRow["status"] });
      return next;
    });
    setReceipt("Posição atualizada apenas na amostra sintética.");
  }, [outcome, state]);
  const confirmedSource = state === "source";
  const visible = confirmedSource ? records.filter(row => (status === "all" || row.status === status) && `${row.name} ${row.owner}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())) : [];
  const selected = confirmedSource ? visible.find(row => row.id === selectedId) : undefined;
  const openEditor = () => {
    if (!selected) return;
    setCreating(false);
    setDraft(previous => previous?.id === selected.id ? previous : { ...selected });
    setError("");
    setEditing(true);
  };
  const openCreate = () => { setSelectedId(null); setCreating(true); setError(""); setDraft(previous => previous?.id === "new-record" ? previous : { id: "new-record", name: "", owner: "", status: "Aberta", deadline: "Sem prazo definido", activity: "Cadastro sintético nesta demonstração" }); setEditing(true); };
  const changePage = (id: string) => { setEditing(false); setCreating(false); setSelectedId(null); setCheckedIds([]); setPage(id); };

  return <CrmProductShell
    appearance="corbel"
    title={page === "accounts" ? "Prestadores" : "Registros"}
    pageHeaderActions={<><MetaText>Amostra sintética · demonstração da biblioteca</MetaText><Button variant="primary" leadingIcon="plus" onClick={openCreate} disabled={!confirmedSource}>Novo registro</Button></>}
    navItems={[
      { id: "today", label: "Hoje", disabled: true },
      { id: "commercial", label: "Comercial", active: page === "commercial", count: confirmedSource ? records.length : undefined },
      { id: "accounts", label: "Prestadores", active: page === "accounts" },
      { id: "conversations", label: "Conversas", disabled: true },
      { id: "analytics", label: "Análises", disabled: true }
    ]}
    onNavChange={changePage}
    sidebarItems={[{ id: "search", label: "Buscar registros", icon: "search" }, { id: "settings", label: "Configurações", icon: "settings", disabled: true }, { id: "help", label: "Ajuda", icon: "help", disabled: true }]}
    utilityItems={[]}
    onSidebarSelect={item => { if (item.id === "search") document.getElementById("corbel-record-search")?.focus(); }}
    regions={{ browserChrome: false, backButton: false, globalActions: false }}
  >
    <Stack>
      <ContentGrid columns={4}>
        <MetricTile label="Registros na amostra" value={confirmedSource ? records.length : "—"} helperText="Cobertura desta demonstração" selected />
        {statuses.map(value => <MetricTile key={value} label={value} value={confirmedSource ? records.filter(row => row.status === value).length : "—"} helperText="Na mesma amostra" />)}
      </ContentGrid>
      <SegmentedControl label="Situação dos registros" value={status} options={[{ value: "all", label: "Todos" }, ...statuses.map(value => ({ value, label: value }))]} onChange={value => { setStatus(value); setSelectedId(null); setCheckedIds([]); }} />
      <FilterBar>
        <SearchInput aria-label="Buscar registro" id="corbel-record-search" placeholder="Buscar registro ou responsável" value={query} onChange={event => { setQuery(event.target.value); setSelectedId(null); setCheckedIds([]); }} onClear={query ? () => { setQuery(""); setSelectedId(null); setCheckedIds([]); } : undefined} />
        <SegmentedControl label="Visualização" value={view} options={[{ value: "table", label: "Tabela" }, { value: "board", label: "Quadro" }]} onChange={setView} />
        <MetaText role="status">{confirmedSource ? `${visible.length} de ${records.length} registros da amostra` : "Leitura não confirmada"}</MetaText>
      </FilterBar>
      <SelectionBar selectedCount={confirmedSource ? checkedIds.filter(id => visible.some(row => row.id === id)).length : 0} onClear={() => { setCheckedIds([]); document.getElementById("corbel-record-search")?.focus(); }} />
      {boardError ? <InlineAlert tone="warning" title="Movimentação não confirmada">{boardError}</InlineAlert> : null}
      {view === "table" || !confirmedSource ? <CrmWorklistTable
        ariaLabel="Registros sintéticos"
        mobileLayout={{ primaryKey: "name", visibleKeys: ["status", "owner"], rowLabel: row => `Abrir ${row.name}` }}
        columns={columns}
        rows={visible}
        state={state === "source" && !visible.length ? "empty" : state}
        selectable
        selectedRowIds={checkedIds}
        selectedRowId={selectedId ?? undefined}
        onSelectionChange={(id, checked) => setCheckedIds(previous => checked ? [...new Set([...previous, id])] : previous.filter(value => value !== id))}
        onSelectAll={(ids, checked) => setCheckedIds(previous => checked ? [...new Set([...previous, ...ids])] : previous.filter(id => !ids.includes(id)))}
        onRowSelect={row => { setSelectedId(row.id); setReceipt(""); }}
        pagination={{ label: confirmedSource ? `${visible.length} registros nesta amostra` : "Quantidade indisponível", previousDisabled: true, nextDisabled: true }}
      /> : <KanbanBoard laneSurface="separate" laneWidth="commercial" onCardMove={moveCard}>
        {statuses.map(value => <KanbanColumn columnId={value} title={value} count={visible.filter(row => row.status === value).length} key={value} emptyLabel="Nenhum registro nesta situação">
          {visible.filter(row => row.status === value).map(row => <KanbanCard cardId={row.id} key={row.id} title={row.name} owner={row.owner} meta={row.deadline} state={row.status} layout="workspace" tags={[{ label: "Amostra", tone: "neutral" }]} checklist={{ completed: (checklists[row.id] ?? []).filter(Boolean).length, total: (checklists[row.id] ?? []).length }} comments={0} moveTargets={statuses.map(value => ({ id: value, label: value, disabled: value === row.status }))} onMove={columnId => moveCard({ itemId: row.id, fromListId: row.status, toListId: columnId, beforeId: null })} selected={selectedId === row.id || checkedIds.includes(row.id)} onSelect={() => setSelectedId(row.id)} />)}
        </KanbanColumn>)}
      </KanbanBoard>}
      {receipt ? <Toast key={receipt} placement="floating" title="Alteração confirmada na demonstração" tone="success" onClose={() => setReceipt("")}>{receipt}</Toast> : null}
    </Stack>
    <CrmRecordDrawer
      open={Boolean(selected)}
      title={selected?.name ?? "Registro"}
      description="Dados sintéticos, sem integração ou operação externa."
      status={selected?.status}
      facts={selected ? [{ id: "owner", label: "Responsável", value: selected.owner }, { id: "deadline", label: "Prazo", value: selected.deadline }] : []}
      sections={selected ? [{ id: "activity", title: "Última atividade", content: selected.activity }, { id: "checklist", title: "Checklist da amostra", content: <Stack>{checklistError?.id === selected.id ? <InlineAlert tone="warning" title="Checklist não confirmado">{checklistError.message}</InlineAlert> : null}{(checklists[selected.id] ?? []).map((checked, index) => <Checkbox key={index} label={index === 0 ? "Conferir contexto" : "Revisar informação"} checked={checked} onChange={event => { if (outcome !== "confirmed") { setChecklistError({ id: selected.id, message: "O último estado conhecido foi preservado. Consulte o mesmo resultado antes de repetir." }); return; } setChecklistError(null); const value = event.target.checked; setChecklists(previous => ({ ...previous, [selected.id]: previous[selected.id]!.map((item, position) => position === index ? value : item) })); }} />)}<MetaText>Checklist sintético; marcar um item não executa uma ação no app ou WhatsApp.</MetaText></Stack> }] : []}
      tabs={selected ? [{ id: "summary", label: "Resumo", content: <Stack><Stepper aria-label="Etapas confirmadas na amostra" readonly markerStyle="number" steps={[{ id: "received", label: "Recebido", description: "Amostra", state: "complete" }, { id: "review", label: "Em revisão", description: selected.deadline, state: "current" }, { id: "effect", label: "Efeito", description: "Não confirmado", state: "pending" }, { id: "delivery", label: "Entrega", description: "Não confirmada", state: "pending" }]} /><p>{selected.name}</p></Stack> }, { id: "history", label: "Histórico", content: <Timeline compact items={[{ id: "source", title: "Solicitação recebida", description: selected.activity, actor: selected.owner, time: "Snapshot sintético" }, { id: "review", title: "Revisão pendente", description: "Este histórico não representa execução ou entrega confirmada.", tone: "warning" }]} /> }] : []}
      actions={[{ id: "edit", label: "Editar registro", variant: "primary" }]}
      onAction={openEditor}
      onOpenChange={open => { if (!open) setSelectedId(null); }}
    />
    <Modal open={editing && (creating || Boolean(selected))} onOpenChange={setEditing} title={creating ? "Novo registro" : "Editar registro"} variant="form" description="Demonstração local: nenhuma alteração é enviada a um serviço."
      footer={<><Button variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button><Button form="corbel-record-edit" type="submit" variant="primary">Salvar alterações</Button></>}>
      <form id="corbel-record-edit" onSubmit={event => {
        event.preventDefault();
        if (!draft || (!creating && (!selected || draft.id !== selected.id))) return;
        if (outcome !== "confirmed") { setError(outcome === "unknown" ? "Resultado desconhecido na demonstração. Rascunho preservado; consulte o mesmo resultado antes de repetir." : "Não foi possível salvar na demonstração. Seus campos foram preservados."); return; }
        setRecords(previous => creating ? [...previous, { ...draft, id: `sample-${previous.length + 1}` }] : previous.map(row => row.id === draft.id ? { ...draft } : row));
        setReceipt(`Registro ${draft.name} ${creating ? "criado" : "atualizado"} apenas na amostra sintética.`);
        setCreating(false);
        setDraft(null);
        setEditing(false);
      }}>
        <Stack>
          <Input label="Título" required value={draft?.name ?? ""} onChange={event => setDraft(previous => previous ? { ...previous, name: event.target.value } : previous)} />
          <Input label="Responsável" required value={draft?.owner ?? ""} onChange={event => setDraft(previous => previous ? { ...previous, owner: event.target.value } : previous)} />
          <Select label="Situação" value={draft?.status} options={statuses.map(value => ({ value, label: value }))} onValueChange={value => setDraft(previous => previous ? { ...previous, status: value as WorklistDemoRow["status"] } : previous)} />
          {error ? <InlineAlert tone="warning" title="Alteração não confirmada">{error}</InlineAlert> : null}
        </Stack>
      </form>
    </Modal>
  </CrmProductShell>;
}

export const CorbelRecords: StoryObj<RecordsPreviewProps> = {
  args: { outcome: "confirmed", state: "source" },
  argTypes: { outcome: { control: "select", options: ["confirmed", "error", "unknown"] }, state: { control: "select", options: ["source", "loading", "empty", "blocked"] } },
  render: args => <CorbelRecordsRender {...args} />
};
