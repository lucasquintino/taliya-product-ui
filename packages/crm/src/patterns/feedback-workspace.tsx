import React, { useEffect, useId, useRef, useState } from "react";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  IconButton,
  InlineAlert,
  LoadingState,
  SegmentedControl,
  Select,
  Textarea,
  cn,
} from "@taliya/ui";
import type { ComponentTone, SelectOption } from "@taliya/ui";
import type { CatalogState } from "./provider-catalog.js";

export interface FeedbackDraft {
  kind: "idea" | "problem" | "praise";
  rating: number | null;
  area: string;
  message: string;
}
export interface FeedbackHistoryItem {
  id: string;
  title: string;
  area: string;
  dateLabel: string;
  statusLabel: string;
  statusTone?: ComponentTone;
}
export interface FeatureRequestItem {
  id: string;
  title: string;
  description: string;
  votes: number | null;
  voted?: boolean;
  pending?: boolean;
  createdAt: number;
}
export interface FeedbackWorkspaceProps {
  draft: FeedbackDraft;
  onDraftChange: (draft: FeedbackDraft) => void;
  areas: SelectOption[];
  history: FeedbackHistoryItem[];
  requests: FeatureRequestItem[];
  order: "top" | "new";
  onOrderChange: (order: "top" | "new") => void;
  onSend?: () => void;
  onSendAnother?: () => void;
  sendState?: "idle" | "sending" | "sent" | "error" | "unknown";
  message?: React.ReactNode;
  onVote?: (id: string) => void;
  onHistoryOpen?: (id: string) => void;
  attachment?: { name: string; detail?: string };
  onAttachment?: (file: File) => void;
  onAttachmentRemove?: () => void;
  onAttachmentError?: (message: string) => void;
  state?: CatalogState;
  readOnly?: boolean;
  className?: string;
}

/** Corbel feedback form/rating/request-list anatomy. Sending, uploading, votes and receipts are caller-owned. */
export function FeedbackWorkspace({
  draft,
  onDraftChange,
  areas,
  history,
  requests,
  order,
  onOrderChange,
  onSend,
  onSendAnother,
  sendState = "idle",
  message,
  onVote,
  onHistoryOpen,
  attachment,
  onAttachment,
  onAttachmentRemove,
  onAttachmentError,
  state = "ready",
  readOnly = false,
  className,
}: FeedbackWorkspaceProps) {
  const ratingName = useId(),
    file = useRef<HTMLInputElement>(null),
    [hovered, setHovered] = useState<number | null>(null);
  const successHeading = useRef<HTMLHeadingElement>(null),
    form = useRef<HTMLFormElement>(null),
    previousSendState = useRef(sendState);
  // quality: external-sync — focus follows the externally confirmed result and explicit return to the form.
  useEffect(() => {
    if (state === "ready" && sendState === "sent")
      successHeading.current?.focus();
    else if (state === "ready" && previousSendState.current === "sent")
      form.current?.querySelector<HTMLButtonElement>("button")?.focus();
    previousSendState.current = sendState;
  }, [sendState, state]);
  if (state !== "ready")
    return (
      <section className={cn("tcrm-feedback", className)}>
        {state === "loading" ? (
          <LoadingState title="Carregando feedback" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Feedback bloqueado"
                : state === "empty"
                ? "Nenhum feedback disponível"
                : "Não foi possível carregar feedback"
            }
          />
        )}
      </section>
    );
  const locked = readOnly || sendState === "sending" || sendState === "unknown";
  const valid =
    draft.rating !== null &&
    draft.rating >= 1 &&
    draft.rating <= 5 &&
    areas.some((area) => area.value === draft.area) &&
    draft.message.trim().length >= 10 &&
    draft.message.length <= 600;
  const change = (patch: Partial<FeedbackDraft>) => {
    if (!locked) onDraftChange({ ...draft, ...patch });
  };
  const ordered = [...requests].sort((a, b) =>
    order === "new"
      ? b.createdAt - a.createdAt
      : (b.votes ?? -1) - (a.votes ?? -1)
  );
  return (
    <section
      className={cn("tcrm-feedback", className)}
      aria-label="Feedback e sugestões"
    >
      <Card className="tcrm-feedback__form">
        <header>
          <span className="tcrm-feedback__icon">
            <Icon name="message" />
          </span>
          <span>
            <h2>Compartilhar feedback</h2>
            <p>Ajude a melhorar a experiência com a Taliya.</p>
          </span>
        </header>
        {sendState === "sent" ? (
          <div className="tcrm-feedback__success" role="status">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="34"
                pathLength="100"
                transform="rotate(-90 40 40)"
              />
              <path d="M26 41.5l9.5 9.5L55 31" pathLength="100" />
            </svg>
            <h3 ref={successHeading} tabIndex={-1}>
              Feedback recebido
            </h3>
            <p>
              {message ??
                "Consulte o acompanhamento no histórico de feedbacks."}
            </p>
            <Button
              leadingIcon="plus"
              disabled={!onSendAnother}
              onClick={onSendAnother}
            >
              Enviar outro
            </Button>
          </div>
        ) : (
          <form
            ref={form}
            onSubmit={(event) => {
              event.preventDefault();
              if (valid && !locked) onSend?.();
            }}
          >
            <fieldset disabled={locked}>
              <legend>Qual tipo de feedback?</legend>
              <SegmentedControl
                label="Tipo de feedback"
                value={draft.kind}
                onChange={(value) =>
                  change({ kind: value as FeedbackDraft["kind"] })
                }
                options={[
                  { value: "idea", label: "Ideia" },
                  { value: "problem", label: "Problema" },
                  { value: "praise", label: "Elogio" },
                ]}
              />
            </fieldset>
            <fieldset className="tcrm-feedback__rating" disabled={locked}>
              <legend>Como está sua experiência?</legend>
              <div onPointerLeave={() => setHovered(null)}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} onPointerEnter={() => setHovered(value)}>
                    <input
                      type="radio"
                      name={ratingName}
                      value={value}
                      checked={draft.rating === value}
                      required
                      aria-label={`${value} estrela${value > 1 ? "s" : ""}`}
                      onChange={() => change({ rating: value })}
                    />
                    <span data-active={value <= (hovered ?? draft.rating ?? 0)}>
                      <Icon name="star" />
                    </span>
                  </label>
                ))}
                <small>
                  {draft.rating
                    ? `${draft.rating} de 5`
                    : "Escolha uma avaliação"}
                </small>
              </div>
            </fieldset>
            <Select
              label="Qual área?"
              placeholder="Escolha uma área"
              value={draft.area}
              options={areas}
              disabled={locked}
              onValueChange={(value) => change({ area: value })}
            />
            <Textarea
              label="Sua mensagem"
              value={draft.message}
              onChange={(event) => change({ message: event.target.value })}
              disabled={locked}
              rows={5}
              maxLength={600}
              required
              minLength={10}
              helperText={`${draft.message.length} / 600 caracteres`}
              placeholder="Conte o que mudaria, o que deu errado ou o que gostou."
            />
            <div className="tcrm-feedback__attachment">
              <input
                className="tl-sr-only"
                ref={file}
                type="file"
                tabIndex={-1}
                aria-label="Arquivo de feedback"
                accept="image/png,image/jpeg,image/webp"
                disabled={locked || !onAttachment}
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  if (!selected) return;
                  if (
                    !["image/png", "image/jpeg", "image/webp"].includes(
                      selected.type
                    ) ||
                    selected.size > 10 * 1024 * 1024
                  ) {
                    onAttachmentError?.("Use PNG, JPG ou WebP de até 10 MB.");
                    return;
                  }
                  onAttachment?.(selected);
                }}
              />
              {attachment ? (
                <>
                  <span>
                    <strong>{attachment.name}</strong>
                    <small>{attachment.detail}</small>
                  </span>
                  <IconButton
                    icon="x"
                    label="Remover anexo"
                    size="sm"
                    disabled={locked || !onAttachmentRemove}
                    onClick={onAttachmentRemove}
                  />
                </>
              ) : (
                <>
                  <Button
                    leadingIcon="paperclip"
                    size="sm"
                    disabled={locked || !onAttachment}
                    onClick={() => file.current?.click()}
                  >
                    Anexar captura
                  </Button>
                  <small>Opcional · PNG, JPG ou WebP · até 10 MB</small>
                </>
              )}
            </div>
            {sendState === "unknown" ? (
              <InlineAlert tone="warning" title="Resultado desconhecido">
                Rascunho preservado. Verifique o envio antes de tentar
                novamente.
              </InlineAlert>
            ) : sendState === "error" ? (
              <InlineAlert tone="danger" title="Não foi possível enviar">
                {message}
              </InlineAlert>
            ) : null}
            <footer>
              <small>Avaliação, área e pelo menos 10 caracteres.</small>
              <Button
                type="submit"
                variant="primary"
                leadingIcon="send"
                loading={sendState === "sending"}
                disabled={locked || !valid || !onSend}
              >
                Enviar feedback
              </Button>
            </footer>
          </form>
        )}
      </Card>
      <aside className="tcrm-feedback__side">
        <Card>
          <header>
            <h2>Seus feedbacks</h2>
            <small>{history.length} registrado(s)</small>
          </header>
          <div className="tcrm-feedback__history">
            {history.length ? (
              history.map((item) => (
                <Button
                  key={item.id}
                  variant="ghost"
                  disabled={!onHistoryOpen}
                  onClick={() => onHistoryOpen?.(item.id)}
                >
                  <span>
                    <strong>{item.title}</strong>
                    <small>
                      {item.area} · {item.dateLabel}
                    </small>
                  </span>
                  <Chip tone={item.statusTone}>{item.statusLabel}</Chip>
                </Button>
              ))
            ) : (
              <EmptyState title="Nenhum feedback registrado" />
            )}
          </div>
        </Card>
        <Card>
          <header>
            <h2>Sugestões</h2>
            <SegmentedControl
              compact
              label="Ordenar sugestões"
              value={order}
              onChange={(value) => onOrderChange(value as "top" | "new")}
              options={[
                { value: "top", label: "Mais votadas" },
                { value: "new", label: "Recentes" },
              ]}
            />
          </header>
          <p>Vote nas melhorias que gostaria de ver na Taliya.</p>
          <div className="tcrm-feedback__requests">
            {ordered.map((item) => (
              <div key={item.id}>
                <Button
                  aria-label={`Votar em ${item.title}`}
                  aria-pressed={item.voted ?? false}
                  disabled={!onVote || item.pending || item.voted}
                  variant="ghost"
                  onClick={() => onVote?.(item.id)}
                >
                  <Icon name="arrowUp" size="sm" />
                  {item.votes ?? "—"}
                </Button>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </aside>
    </section>
  );
}
