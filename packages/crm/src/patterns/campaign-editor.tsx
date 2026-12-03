import React, { useId } from "react";
import { Button, InlineAlert, Input, Modal, Select, Stack } from "@taliya/ui";
import type { SelectOption } from "@taliya/ui";

export interface CampaignDraft {
  name: string;
  subject: string;
  preview: string;
  audience: string;
}
export interface CampaignEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  draft: CampaignDraft;
  audiences: SelectOption[];
  onDraftChange?: (draft: CampaignDraft) => void;
  onSubmit?: () => void;
  readOnly?: boolean;
  saveState?: "idle" | "saving" | "error" | "unknown";
  error?: React.ReactNode;
  submitLabel?: string;
}

/** Corbel email/xe fields (60/90/120), promoted from the example. No campaign store or delivery. */
export function CampaignEditor({
  open,
  onOpenChange,
  title = "Campanha",
  draft,
  audiences,
  onDraftChange,
  onSubmit,
  readOnly = false,
  saveState = "idle",
  error,
  submitLabel = "Salvar rascunho",
}: CampaignEditorProps) {
  const formId = useId();
  const locked = readOnly || saveState === "saving" || saveState === "unknown";
  const valid =
    Boolean(draft.name.trim() && draft.subject.trim()) &&
    draft.name.length <= 60 &&
    draft.subject.length <= 90 &&
    draft.preview.length <= 120 &&
    audiences.some((item) => item.value === draft.audience && !item.disabled);
  const change = (field: keyof CampaignDraft, value: string) => {
    if (!locked) onDraftChange?.({ ...draft, [field]: value });
  };
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            disabled={locked || !onSubmit || !valid}
          >
            {saveState === "saving" ? "Salvando…" : submitLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        aria-label="Rascunho da campanha"
        onSubmit={(event) => {
          event.preventDefault();
          if (!locked && valid) onSubmit?.();
        }}
      >
        <Stack>
          <Input
            label="Nome da campanha"
            value={draft.name}
            maxLength={60}
            required
            readOnly={locked || !onDraftChange}
            onChange={(event) => change("name", event.target.value)}
          />
          <Input
            label="Assunto"
            value={draft.subject}
            maxLength={90}
            required
            readOnly={locked || !onDraftChange}
            onChange={(event) => change("subject", event.target.value)}
          />
          <Input
            label="Texto de prévia"
            value={draft.preview}
            maxLength={120}
            readOnly={locked || !onDraftChange}
            onChange={(event) => change("preview", event.target.value)}
          />
          <Select
            label="Público"
            value={draft.audience}
            options={audiences}
            disabled={locked || !onDraftChange || !audiences.length}
            onValueChange={(value) => change("audience", value)}
          />
          {saveState === "unknown" ? (
            <InlineAlert tone="warning" title="Resultado desconhecido">
              Rascunho preservado. Consulte o recibo antes de tentar novamente.
            </InlineAlert>
          ) : null}
          {error ? (
            <InlineAlert tone="danger" title="Não foi possível salvar">
              {error}
            </InlineAlert>
          ) : null}
        </Stack>
      </form>
    </Modal>
  );
}
