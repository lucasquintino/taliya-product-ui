import React, { useRef } from "react";
import {
  Avatar,
  Card,
  EmptyState,
  InlineAlert,
  Input,
  LoadingState,
  SegmentedControl,
  Select,
  Toggle,
  cn,
} from "@taliya/ui";
import type { SelectOption } from "@taliya/ui";
import { UnsavedChangesBar } from "../domains/billing/billing-settings-workspaces.js";
import type { CatalogState } from "./provider-catalog.js";

export type AccountSettingsTab =
  | "profile"
  | "business"
  | "notifications"
  | "team"
  | "billing";
export interface AccountProfile {
  name: string;
  email: string;
  role: string;
  description?: string;
  avatarSrc?: string;
}
export interface BusinessSettings {
  name: string;
  email: string;
  currency: string;
  timezone: string;
  locations: Array<{
    id: string;
    name: string;
    address: string;
    hours: string;
  }>;
}
export interface NotificationPreference {
  id: string;
  label: string;
  description?: string;
  email: boolean;
  push: boolean;
}
export interface AccountSettingsProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  tab: AccountSettingsTab;
  onTabChange: (tab: AccountSettingsTab) => void;
  state?: CatalogState;
  profile: AccountProfile;
  business: BusinessSettings;
  notifications: NotificationPreference[];
  onProfileChange?: (field: "name" | "email", value: string) => void;
  onBusinessChange?: (
    field: "name" | "email" | "currency" | "timezone",
    value: string
  ) => void;
  onLocationChange?: (
    id: string,
    field: "address" | "hours",
    value: string
  ) => void;
  onNotificationChange?: (
    id: string,
    channel: "email" | "push",
    value: boolean
  ) => void;
  currencyOptions?: SelectOption[];
  timezoneOptions?: SelectOption[];
  palette: "mono" | "pastel" | "ocean" | "sage";
  colorMode: "light" | "dark";
  onAppearanceChange?: (field: "palette" | "colorMode", value: string) => void;
  team?: React.ReactNode;
  billing?: React.ReactNode;
  readOnly?: boolean;
  dirty?: boolean;
  saveState?: "idle" | "saving" | "saved" | "error" | "unknown";
  error?: React.ReactNode;
  onSave?: () => void;
  onReset?: () => void;
}

/** Corbel settings profile/store/notifications anatomy; controlled drafts and persistence belong to the consumer. */
export function AccountSettings({
  tab,
  onTabChange,
  state = "ready",
  profile,
  business,
  notifications,
  onProfileChange,
  onBusinessChange,
  onLocationChange,
  onNotificationChange,
  currencyOptions = [],
  timezoneOptions = [],
  palette,
  colorMode,
  onAppearanceChange,
  team,
  billing,
  readOnly = false,
  dirty = false,
  saveState = "idle",
  error,
  onSave,
  onReset,
  className,
  ...props
}: AccountSettingsProps) {
  const form = useRef<HTMLFormElement>(null);
  if (state !== "ready")
    return (
      <section className={cn("tcrm-account-settings", className)} {...props}>
        {state === "loading" ? (
          <LoadingState title="Carregando configurações" variant="skeleton" />
        ) : (
          <EmptyState
            title={
              state === "blocked"
                ? "Configurações bloqueadas"
                : state === "empty"
                ? "Sem configuração disponível"
                : "Configurações indisponíveis"
            }
          />
        )}
      </section>
    );
  const locked = readOnly || saveState === "saving" || saveState === "unknown";
  return (
    <section
      className={cn("tcrm-account-settings", className)}
      aria-label="Configurações da conta"
      {...props}
    >
      <div className="tcrm-account-settings__tabs">
        <SegmentedControl
          label="Seções de configurações"
          value={tab}
          onChange={(value) => onTabChange(value as AccountSettingsTab)}
          options={[
            { value: "profile", label: "Perfil" },
            { value: "business", label: "Negócio" },
            { value: "notifications", label: "Notificações" },
            { value: "team", label: "Equipe" },
            { value: "billing", label: "Plano e cobrança" },
          ]}
        />
      </div>
      {tab === "team" ? (
        team ?? <EmptyState title="Equipe indisponível" />
      ) : tab === "billing" ? (
        billing ?? <EmptyState title="Cobrança indisponível" />
      ) : (
        <form
          ref={form}
          onSubmit={(event) => {
            event.preventDefault();
            if (dirty && !locked) onSave?.();
          }}
        >
          {tab === "profile" ? (
            <>
              <Card className="tcrm-account-section">
                <header>
                  <h2>Seu perfil</h2>
                  <p>Como você aparece para a equipe e no histórico.</p>
                </header>
                <div className="tcrm-settings-profile">
                  <div className="tcrm-settings-profile__identity">
                    <Avatar
                      name={profile.name}
                      src={profile.avatarSrc}
                      size="lg"
                    />
                    <span>
                      <strong>{profile.name}</strong>
                      <small>{profile.description ?? profile.role}</small>
                    </span>
                  </div>
                  <div className="tcrm-settings-fields">
                    <Input
                      label="Nome completo"
                      value={profile.name}
                      readOnly={locked || !onProfileChange}
                      onChange={(event) =>
                        onProfileChange?.("name", event.target.value)
                      }
                      required
                    />
                    <Input
                      label="E-mail"
                      type="email"
                      value={profile.email}
                      readOnly={locked || !onProfileChange}
                      onChange={(event) =>
                        onProfileChange?.("email", event.target.value)
                      }
                      required
                    />
                    <Input
                      className="tcrm-settings-fields__wide"
                      label="Papel"
                      value={profile.role}
                      readOnly
                      helperText="Seu papel é definido pelos responsáveis da conta."
                    />
                  </div>
                </div>
              </Card>
              <Card className="tcrm-account-section">
                <header>
                  <h2>Aparência</h2>
                  <p>Preferências de apresentação deste dispositivo.</p>
                </header>
                <div className="tcrm-settings-preference">
                  <span>
                    <strong>Tema</strong>
                    <small>Escolha claro ou escuro.</small>
                  </span>
                  <SegmentedControl
                    compact
                    label="Tema"
                    value={colorMode}
                    onChange={(value) =>
                      onAppearanceChange?.("colorMode", value)
                    }
                    options={[
                      {
                        value: "light",
                        label: "Claro",
                        disabled: !onAppearanceChange,
                      },
                      {
                        value: "dark",
                        label: "Escuro",
                        disabled: !onAppearanceChange,
                      },
                    ]}
                  />
                </div>
                <div className="tcrm-settings-preference">
                  <span>
                    <strong>Paleta</strong>
                    <small>
                      Os estados preservam seu significado em todas as cores.
                    </small>
                  </span>
                  <SegmentedControl
                    label="Paleta"
                    value={palette}
                    onChange={(value) => onAppearanceChange?.("palette", value)}
                    options={["mono", "pastel", "ocean", "sage"].map(
                      (value) => ({
                        value,
                        label: value.charAt(0).toUpperCase() + value.slice(1),
                        disabled: !onAppearanceChange,
                      })
                    )}
                  />
                </div>
              </Card>
            </>
          ) : null}
          {tab === "business" ? (
            <>
              <Card className="tcrm-account-section">
                <header>
                  <h2>Dados do negócio</h2>
                  <p>Identidade e preferências usadas nas operações.</p>
                </header>
                <div className="tcrm-settings-fields">
                  <Input
                    label="Nome do negócio"
                    value={business.name}
                    readOnly={locked || !onBusinessChange}
                    onChange={(event) =>
                      onBusinessChange?.("name", event.target.value)
                    }
                    required
                  />
                  <Input
                    label="E-mail do negócio"
                    type="email"
                    value={business.email}
                    readOnly={locked || !onBusinessChange}
                    onChange={(event) =>
                      onBusinessChange?.("email", event.target.value)
                    }
                  />
                  <Select
                    label="Moeda"
                    value={business.currency}
                    options={currencyOptions}
                    disabled={
                      locked || !onBusinessChange || !currencyOptions.length
                    }
                    onValueChange={(value) =>
                      onBusinessChange?.("currency", value)
                    }
                  />
                  <Select
                    label="Fuso horário"
                    value={business.timezone}
                    options={timezoneOptions}
                    disabled={
                      locked || !onBusinessChange || !timezoneOptions.length
                    }
                    onValueChange={(value) =>
                      onBusinessChange?.("timezone", value)
                    }
                  />
                </div>
              </Card>
              {business.locations.map((location) => (
                <Card className="tcrm-account-section" key={location.id}>
                  <header>
                    <h2>{location.name}</h2>
                  </header>
                  <div className="tcrm-settings-fields">
                    <Input
                      label="Endereço"
                      value={location.address}
                      readOnly={locked || !onLocationChange}
                      onChange={(event) =>
                        onLocationChange?.(
                          location.id,
                          "address",
                          event.target.value
                        )
                      }
                    />
                    <Input
                      label="Horário de atendimento"
                      value={location.hours}
                      readOnly={locked || !onLocationChange}
                      onChange={(event) =>
                        onLocationChange?.(
                          location.id,
                          "hours",
                          event.target.value
                        )
                      }
                    />
                  </div>
                </Card>
              ))}
            </>
          ) : null}
          {tab === "notifications" ? (
            <Card className="tcrm-account-section">
              <header>
                <h2>Preferências de notificações</h2>
                <p>Escolha os canais para cada categoria disponível.</p>
              </header>
              <div className="tcrm-settings-notifications">
                <div className="tcrm-settings-notifications__labels">
                  <span>Categoria</span>
                  <span>E-mail</span>
                  <span>No app</span>
                </div>
                {notifications.map((item) => (
                  <div className="tcrm-settings-preference" key={item.id}>
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                    <Toggle
                      aria-label={`${item.label} por e-mail`}
                      pressed={item.email}
                      disabled={locked || !onNotificationChange}
                      onPressedChange={(value) =>
                        onNotificationChange?.(item.id, "email", value)
                      }
                    />
                    <Toggle
                      aria-label={`${item.label} no app`}
                      pressed={item.push}
                      disabled={locked || !onNotificationChange}
                      onPressedChange={(value) =>
                        onNotificationChange?.(item.id, "push", value)
                      }
                    />
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
          {saveState === "unknown" ? (
            <InlineAlert
              title="Resultado da gravação desconhecido"
              tone="warning"
            >
              O rascunho foi preservado. Consulte o resultado antes de tentar
              novamente.
            </InlineAlert>
          ) : null}
          {error ? (
            <InlineAlert title="Não foi possível salvar" tone="danger">
              {error}
            </InlineAlert>
          ) : null}
          {dirty ||
          saveState === "saving" ||
          saveState === "saved" ||
          saveState === "error" ? (
            <UnsavedChangesBar
              state={
                saveState === "saving"
                  ? "saving"
                  : saveState === "saved"
                  ? "saved"
                  : saveState === "error"
                  ? "error"
                  : "dirty"
              }
              disabled={locked || !onSave}
              onSave={() => form.current?.requestSubmit()}
              onCancel={onReset}
            />
          ) : null}
        </form>
      )}
    </section>
  );
}
