import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccountSettings,
  BillingOverview,
  CrmProductShell,
  SettingsTeamWorkspace,
} from "@taliya/crm";
import type {
  AccountProfile,
  AccountSettingsTab,
  BusinessSettings,
  CatalogState,
  NotificationPreference,
  SettingsTeamMember,
} from "@taliya/crm";
import { Button, InlineAlert, Input, Modal, Select, Stack } from "@taliya/ui";
const meta = {
  title: "CRM / Corbel / Account Settings",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
const initial = {
  profile: {
    name: "Marina · amostra",
    email: "marina@example.invalid",
    role: "Responsável",
    description: "Conta de demonstração",
  } satisfies AccountProfile,
  business: {
    name: "Taliya · amostra",
    email: "equipe@example.invalid",
    currency: "BRL",
    timezone: "America/Sao_Paulo",
    locations: [
      {
        id: "main",
        name: "Unidade de demonstração",
        address: "Endereço sintético",
        hours: "Horário informado pela conta",
      },
    ],
  } satisfies BusinessSettings,
  notifications: [
    {
      id: "messages",
      label: "Conversas",
      description: "Novas interações no app e WhatsApp.",
      email: true,
      push: true,
    },
    {
      id: "reports",
      label: "Relatórios",
      description: "Resumo da operação por período.",
      email: true,
      push: false,
    },
  ] satisfies NotificationPreference[],
};
const initialMembers: SettingsTeamMember[] = [
  {
    id: "owner",
    name: "Marina · amostra",
    email: "marina@example.invalid",
    role: "Responsável",
    status: "active",
    lastAccess: "Amostra",
    isLastAdmin: true,
  },
  {
    id: "member",
    name: "João · amostra",
    email: "joao@example.invalid",
    role: "Operação",
    status: "active",
    lastAccess: "Amostra",
  },
];
function Example({
  state,
  outcome,
  readOnly,
}: {
  state: CatalogState;
  outcome: "confirmed" | "unknown" | "error";
  readOnly: boolean;
}) {
  const [tab, setTab] = useState<AccountSettingsTab>("profile"),
    [saved, setSaved] = useState(initial),
    [draft, setDraft] = useState(initial),
    [saveState, setSaveState] = useState<
      "idle" | "saved" | "unknown" | "error"
    >("idle");
  const [palette, setPalette] = useState<"mono" | "pastel" | "ocean" | "sage">(
      "mono"
    ),
    [mode, setMode] = useState<"light" | "dark">("light"),
    [members, setMembers] = useState(initialMembers),
    [invite, setInvite] = useState(false),
    [email, setEmail] = useState(""),
    [role, setRole] = useState("Operação"),
    [inviteUnknown, setInviteUnknown] = useState(false),
    [inspection, setInspection] = useState<string>();
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);
  const edit = (next: typeof draft) => {
    setSaveState("idle");
    setDraft(next);
  };
  const save = () => {
    if (outcome === "unknown") {
      setSaveState("unknown");
      return;
    }
    if (outcome === "error") {
      setSaveState("error");
      return;
    }
    setSaved(draft);
    setSaveState("saved");
  };
  const roles = [
    { value: "Responsável", label: "Responsável" },
    { value: "Operação", label: "Operação" },
    { value: "Leitura", label: "Leitura" },
  ];
  const team = (
    <SettingsTeamWorkspace
      layout="corbel"
      members={members}
      seats={{
        used: members.filter((member) => member.status !== "inactive").length,
        limit: 10,
      }}
      roleOptions={roles}
      onInvite={
        readOnly
          ? undefined
          : () => {
              setEmail("");
              setInviteUnknown(false);
              setInvite(true);
            }
      }
      onRoleChange={
        readOnly
          ? undefined
          : (member, nextRole) => {
              if (outcome === "confirmed")
                setMembers((items) =>
                  items.map((item) =>
                    item.id === member.id ? { ...item, role: nextRole } : item
                  )
                );
              else
                setInspection(
                  "Alteração de papel não confirmada; dados preservados."
                );
            }
      }
      onMemberAction={
        readOnly
          ? undefined
          : (member, action) => {
              if (outcome !== "confirmed") {
                setInspection("Ação não confirmada; dados preservados.");
                return;
              }
              setMembers((items) =>
                items.map((item) =>
                  item.id !== member.id
                    ? item
                    : {
                        ...item,
                        status:
                          action === "deactivate"
                            ? "inactive"
                            : action === "reactivate"
                            ? "active"
                            : item.status,
                      }
                )
              );
            }
      }
    />
  );
  return (
    <CrmProductShell
      appearance="corbel"
      sidebarItems={[
        { id: "profile", label: "Abrir perfil", icon: "settings" },
      ]}
      utilityItems={[]}
      onSidebarSelect={() => setTab("profile")}
      palette={palette}
      colorMode={mode}
      title="Configurações"
      navItems={[{ id: "settings", label: "Configurações", active: true }]}
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
      pageHeaderActions={
        <span>Amostra sintética · sem alterar contas reais</span>
      }
    >
      <AccountSettings
        state={state}
        readOnly={readOnly}
        tab={tab}
        onTabChange={setTab}
        {...draft}
        palette={palette}
        colorMode={mode}
        dirty={dirty}
        saveState={saveState}
        error={
          saveState === "error"
            ? "Falha sintética; campos preservados."
            : undefined
        }
        onProfileChange={(field, value) =>
          edit({ ...draft, profile: { ...draft.profile, [field]: value } })
        }
        onBusinessChange={(field, value) =>
          edit({ ...draft, business: { ...draft.business, [field]: value } })
        }
        onLocationChange={(id, field, value) =>
          edit({
            ...draft,
            business: {
              ...draft.business,
              locations: draft.business.locations.map((item) =>
                item.id === id ? { ...item, [field]: value } : item
              ),
            },
          })
        }
        onNotificationChange={(id, channel, value) =>
          edit({
            ...draft,
            notifications: draft.notifications.map((item) =>
              item.id === id ? { ...item, [channel]: value } : item
            ),
          })
        }
        onAppearanceChange={(field, value) => {
          if (field === "palette") setPalette(value as typeof palette);
          else setMode(value as typeof mode);
        }}
        currencyOptions={[
          { value: "BRL", label: "Real brasileiro" },
          { value: "USD", label: "Dólar americano" },
        ]}
        timezoneOptions={[
          { value: "America/Sao_Paulo", label: "Brasília — São Paulo" },
          { value: "UTC", label: "UTC" },
        ]}
        onSave={save}
        onReset={() => {
          setDraft(saved);
          setSaveState("idle");
        }}
        team={team}
        billing={
          <BillingOverview
            plans={[
              {
                id: "current",
                name: "Assinatura · amostra",
                current: true,
                features: [
                  "Condições recebidas do checkout existente",
                  "Permissões resolvidas pelo servidor",
                ],
              },
            ]}
            invoices={[]}
          />
        }
      />
      <Modal open={invite} onOpenChange={setInvite} title="Convidar pessoa">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!email.trim() || inviteUnknown) return;
            if (outcome !== "confirmed") {
              setInviteUnknown(true);
              return;
            }
            setMembers((items) => [
              ...items,
              {
                id: `invite-${items.length}`,
                name: email,
                email,
                role,
                status: "invitePending",
                lastAccess: "Convite preparado · amostra",
              },
            ]);
            setInvite(false);
          }}
        >
          <Stack>
            <InlineAlert title="Convite sintético" tone="info">
              Nenhum e-mail é enviado nesta demonstração.
            </InlineAlert>
            <Input
              label="E-mail do convite"
              type="email"
              value={email}
              required
              onChange={(event) => setEmail(event.target.value)}
            />
            <Select
              label="Papel do convite"
              value={role}
              options={roles.filter((item) => item.value !== "Responsável")}
              onValueChange={setRole}
            />
            {inviteUnknown ? (
              <InlineAlert title="Convite não confirmado" tone="warning">
                Campos preservados; consulte o resultado antes de repetir.
              </InlineAlert>
            ) : null}
            <Button type="submit" variant="primary" disabled={inviteUnknown}>
              Preparar convite da amostra
            </Button>
          </Stack>
        </form>
      </Modal>
      <Modal
        open={Boolean(inspection)}
        onOpenChange={(open) => {
          if (!open) setInspection(undefined);
        }}
        title="Resultado da amostra"
      >
        {inspection}
      </Modal>
    </CrmProductShell>
  );
}
export const Settings: StoryObj<{
  state: CatalogState;
  outcome: "confirmed" | "unknown" | "error";
  readOnly: boolean;
}> = {
  args: { state: "ready", outcome: "confirmed", readOnly: false },
  argTypes: {
    state: {
      control: "select",
      options: ["ready", "loading", "empty", "blocked", "unavailable"],
    },
    outcome: { control: "select", options: ["confirmed", "unknown", "error"] },
    readOnly: { control: "boolean" },
  },
  render: (args) => <Example key={args.state} {...args} />,
};
