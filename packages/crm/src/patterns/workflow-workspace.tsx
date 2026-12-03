import React, { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Chip,
  ConnectorLine,
  EmptyState,
  FlowNode,
  Icon,
  IconButton,
  LoadingState,
  MetricTile,
  Popover,
  SegmentedControl,
  Toggle,
  cn,
} from "@taliya/ui";
import type { ComponentTone, IconName } from "@taliya/ui";
import type { CatalogState } from "./provider-catalog.js";
import type { AnalyticsMetric } from "./analytics-dashboard.js";

export type WorkflowNodeKind =
  | "trigger"
  | "wait"
  | "email"
  | "condition"
  | "tag"
  | "task"
  | "message"
  | "ai";
export interface WorkflowNodePresentation {
  id: string;
  kind: WorkflowNodeKind;
  label: string;
  description?: string;
  editable?: boolean;
  removable?: boolean;
  statusLabel?: string;
}
export interface WorkflowRunPresentation {
  id: string;
  actorName: string;
  timeLabel: string;
  statusLabel: string;
  statusTone?: ComponentTone;
}
export interface WorkflowPresentation {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  nodes: WorkflowNodePresentation[];
  facts: Array<{ label: string; value: React.ReactNode }>;
  runs: WorkflowRunPresentation[];
  canToggle?: boolean;
  canTest?: boolean;
  canDelete?: boolean;
  pending?: boolean;
}
export interface WorkflowWorkspaceProps {
  flows: WorkflowPresentation[];
  metrics: AnalyticsMetric[];
  filter: "all" | "active" | "paused";
  onFilterChange: (value: "all" | "active" | "paused") => void;
  selectedId?: string;
  onSelectionChange: (id: string | undefined) => void;
  selectedNodeId?: string;
  onNodeSelect?: (id: string) => void;
  onCreate?: () => void;
  onEnabledChange?: (id: string, enabled: boolean) => void;
  onFlowAction?: (id: string, action: "test" | "delete") => void;
  onNodeEdit?: (flowId: string, nodeId: string) => void;
  /** Explicit flow/node binding prevents an editor from following a different selection. */
  nodeEditor?: { flowId: string; nodeId: string; content: React.ReactNode };
  onNodeRemove?: (flowId: string, nodeId: string) => void;
  insertKinds?: WorkflowNodeKind[];
  onNodeInsert?: (
    flowId: string,
    afterNodeId: string,
    kind: WorkflowNodeKind
  ) => void;
  onRunOpen?: (flowId: string, runId: string) => void;
  saveLabel?: React.ReactNode;
  state?: CatalogState;
  className?: string;
}
const kinds: Record<WorkflowNodeKind, { label: string; icon: IconName }> = {
  trigger: { label: "Gatilho", icon: "sparkles" },
  wait: { label: "Espera", icon: "clock" },
  email: { label: "E-mail", icon: "mail" },
  condition: { label: "Condição", icon: "filter" },
  tag: { label: "Etiqueta", icon: "tag" },
  task: { label: "Tarefa", icon: "check" },
  message: { label: "Mensagem", icon: "message" },
  ai: { label: "Inteligência artificial", icon: "bot" },
};

/** Corbel automation catalog/canvas. Only displays supplied steps/runs and emits editing intentions; no execution engine. */
export function WorkflowWorkspace({
  flows,
  metrics,
  filter,
  onFilterChange,
  selectedId,
  onSelectionChange,
  selectedNodeId,
  onNodeSelect,
  onCreate,
  onEnabledChange,
  onFlowAction,
  onNodeEdit,
  nodeEditor,
  onNodeRemove,
  insertKinds = [],
  onNodeInsert,
  onRunOpen,
  saveLabel,
  state = "ready",
  className,
}: WorkflowWorkspaceProps) {
  const [insertion, setInsertion] = useState<{
    flow: string;
    node: string;
  } | null>(null);
  const workspace = useRef<HTMLElement | null>(null);
  const editorTrigger = useRef<{ flowId: string; nodeId: string } | null>(null);
  // quality: external-sync — return focus to the initiating control after inline editing.
  useEffect(() => {
    if (!nodeEditor && editorTrigger.current) {
      const target = editorTrigger.current;
      const trigger = [
        ...(workspace.current?.querySelectorAll<HTMLButtonElement>(
          "[data-node-edit]"
        ) ?? []),
      ].find(
        (item) =>
          item.dataset.flowId === target.flowId &&
          item.dataset.nodeEdit === target.nodeId
      );
      if (trigger && !trigger.disabled) trigger.focus();
      editorTrigger.current = null;
    }
  }, [nodeEditor]);
  if (state !== "ready")
    return (
      <section className={cn("tcrm-workflows", className)}>
        {state === "loading" ? (
          <LoadingState title="Carregando automações" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Automações bloqueadas"
                : state === "empty"
                ? "Nenhuma automação disponível"
                : "Automações indisponíveis"
            }
          />
        )}
      </section>
    );
  const visible = flows.filter(
    (flow) =>
      filter === "all" || (filter === "active" ? flow.enabled : !flow.enabled)
  );
  const selected = flows.find((flow) => flow.id === selectedId);
  const toggle = (flow: WorkflowPresentation) => (
    <Toggle
      aria-label={`Automação ${flow.name} ativa`}
      pressed={flow.enabled}
      disabled={!flow.canToggle || !onEnabledChange || flow.pending}
      onPressedChange={(value) => onEnabledChange?.(flow.id, value)}
    />
  );
  return (
    <section
      className={cn("tcrm-workflows", className)}
      ref={workspace}
      aria-label="Automações"
    >
      {selected ? (
        <>
          <div className="tcrm-workspace-toolbar">
            <Button
              leadingIcon="arrowLeft"
              size="sm"
              variant="ghost"
              onClick={() => onSelectionChange(undefined)}
            >
              Todas as automações
            </Button>
            {saveLabel ? <small role="status">{saveLabel}</small> : null}
          </div>
          <div className="tcrm-workflows__builder">
            <Card className="tcrm-workflow-canvas">
              <header>
                <span>
                  <h2>{selected.name}</h2>
                  <p>{selected.description}</p>
                </span>
                <Chip tone={selected.enabled ? "success" : "neutral"}>
                  {selected.enabled ? "Ativa" : "Pausada"}
                </Chip>
              </header>
              <div className="tcrm-workflow-canvas__nodes">
                {selected.nodes.map((node) => (
                  <React.Fragment key={node.id}>
                    <FlowNode
                      layout="corbel"
                      variant={
                        node.kind === "trigger"
                          ? "trigger"
                          : node.kind === "condition"
                          ? "condition"
                          : "action"
                      }
                      icon={kinds[node.kind].icon}
                      eyebrow={kinds[node.kind].label}
                      title={node.label}
                      labelEditor={
                        !selected.pending &&
                        node.editable &&
                        nodeEditor?.flowId === selected.id &&
                        nodeEditor.nodeId === node.id
                          ? nodeEditor.content
                          : undefined
                      }
                      description={node.description}
                      selected={selectedNodeId === node.id}
                      status={node.statusLabel}
                      onClick={
                        onNodeSelect ? () => onNodeSelect(node.id) : undefined
                      }
                      actions={
                        <>
                          <IconButton
                            icon="edit"
                            label={`Editar etapa ${node.label}`}
                            size="sm"
                            variant="ghost"
                            disabled={
                              !node.editable || !onNodeEdit || selected.pending
                            }
                            data-flow-id={selected.id}
                            data-node-edit={node.id}
                            onClick={() => {
                              editorTrigger.current = {
                                flowId: selected.id,
                                nodeId: node.id,
                              };
                              onNodeEdit?.(selected.id, node.id);
                            }}
                          />
                          {node.removable ? (
                            <IconButton
                              icon="trash"
                              label={`Remover etapa ${node.label}`}
                              size="sm"
                              variant="ghost"
                              disabled={!onNodeRemove || selected.pending}
                              onClick={() =>
                                onNodeRemove?.(selected.id, node.id)
                              }
                            />
                          ) : null}
                        </>
                      }
                    />
                    <div className="tcrm-workflow-canvas__link">
                      <ConnectorLine
                        className="tcrm-workflow-canvas__connector"
                        tone="neutral"
                        arrow={false}
                        endNode={false}
                      />
                      {insertKinds.length && onNodeInsert ? (
                        <Popover
                          ariaLabel="Inserir etapa"
                          open={
                            insertion?.flow === selected.id &&
                            insertion.node === node.id
                          }
                          onOpenChange={(open) =>
                            setInsertion(
                              open ? { flow: selected.id, node: node.id } : null
                            )
                          }
                          trigger={
                            <IconButton
                              icon="plus"
                              label={`Inserir após ${node.label}`}
                              size="sm"
                              variant="default"
                              disabled={selected.pending}
                            />
                          }
                        >
                          <div className="tcrm-provider-menu__actions">
                            {insertKinds.map((kind) => (
                              <Button
                                key={kind}
                                leadingIcon={kinds[kind].icon}
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setInsertion(null);
                                  onNodeInsert(selected.id, node.id, kind);
                                }}
                              >
                                {kinds[kind].label}
                              </Button>
                            ))}
                          </div>
                        </Popover>
                      ) : null}
                    </div>
                  </React.Fragment>
                ))}
                <span className="tcrm-workflow-canvas__end">Fim do fluxo</span>
              </div>
            </Card>
            <aside className="tcrm-workflows__side">
              <Card>
                <header>
                  <span>
                    <h3>Em execução</h3>
                    <small>
                      {selected.enabled
                        ? "Automação ativa"
                        : "Entradas pausadas"}
                    </small>
                  </span>
                  {toggle(selected)}
                </header>
                <dl className="tcrm-workflow-facts">
                  {selected.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="tcrm-workflows__actions">
                  <Button
                    variant="primary"
                    leadingIcon="play"
                    disabled={
                      !selected.canTest || !onFlowAction || selected.pending
                    }
                    onClick={() => onFlowAction?.(selected.id, "test")}
                  >
                    Executar teste
                  </Button>
                  <Button
                    variant="ghost"
                    tone="danger"
                    leadingIcon="trash"
                    disabled={
                      !selected.canDelete || !onFlowAction || selected.pending
                    }
                    onClick={() => onFlowAction?.(selected.id, "delete")}
                  >
                    Excluir
                  </Button>
                </div>
              </Card>
              <Card>
                <h3>Execuções recentes</h3>
                <div className="tcrm-workflows__runs">
                  {selected.runs.length ? (
                    selected.runs.map((run) => (
                      <Button
                        variant="ghost"
                        key={run.id}
                        disabled={!onRunOpen}
                        onClick={() => onRunOpen?.(selected.id, run.id)}
                      >
                        <Avatar name={run.actorName} size="sm" />
                        <span>
                          <strong>{run.actorName}</strong>
                          <small>{run.timeLabel}</small>
                        </span>
                        <Chip tone={run.statusTone}>{run.statusLabel}</Chip>
                      </Button>
                    ))
                  ) : (
                    <EmptyState title="Nenhuma execução disponível" />
                  )}
                </div>
              </Card>
            </aside>
          </div>
        </>
      ) : (
        <>
          <div className="tcrm-workspace-toolbar">
            <SegmentedControl
              label="Estado das automações"
              value={filter}
              onChange={(value) => {
                setInsertion(null);
                onFilterChange(value as "all" | "active" | "paused");
              }}
              options={[
                { value: "all", label: "Todas" },
                { value: "active", label: "Ativas" },
                { value: "paused", label: "Pausadas" },
              ]}
            />
            <Button
              variant="primary"
              leadingIcon="plus"
              disabled={!onCreate}
              onClick={onCreate}
            >
              Nova automação
            </Button>
          </div>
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
          <div className="tcrm-workflows__cards">
            {visible.length ? (
              visible.map((flow) => (
                <Card className="tcrm-workflow-card" key={flow.id}>
                  <header>
                    <span>
                      <h3>{flow.name}</h3>
                      <p>{flow.description}</p>
                    </span>
                    {toggle(flow)}
                  </header>
                  <div
                    className="tcrm-workflow-card__mini"
                    aria-label={`Etapas de ${flow.name}`}
                  >
                    {flow.nodes.map((node, index) => (
                      <React.Fragment key={node.id}>
                        {index ? (
                          <ConnectorLine
                            tone="neutral"
                            arrow={false}
                            endNode={false}
                          />
                        ) : null}
                        <span
                          title={`${kinds[node.kind].label}: ${node.label}`}
                        >
                          <Icon name={kinds[node.kind].icon} size="sm" />
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                  <dl className="tcrm-workflow-facts">
                    {flow.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <footer>
                    <Chip tone={flow.enabled ? "success" : "neutral"}>
                      {flow.enabled ? "Ativa" : "Pausada"}
                    </Chip>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onSelectionChange(flow.id)}
                    >
                      Abrir editor
                    </Button>
                  </footer>
                </Card>
              ))
            ) : (
              <EmptyState title="Nenhuma automação neste filtro" />
            )}
          </div>
        </>
      )}
    </section>
  );
}
