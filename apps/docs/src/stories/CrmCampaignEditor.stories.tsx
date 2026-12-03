import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CampaignEditor,
  CrmProductShell,
  type CampaignDraft,
} from "@taliya/crm";
import { Button } from "@taliya/ui";

const meta = {
  title: "CRM / Corbel / Campaign Editor",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
function Example({ unknown = false }: { unknown?: boolean }) {
  const [open, setOpen] = useState(true),
    [draft, setDraft] = useState<CampaignDraft>({
      name: "",
      subject: "",
      preview: "",
      audience: "demo",
    });
  return (
    <CrmProductShell
      appearance="corbel"
      title="Campanhas"
      navItems={[]}
      sidebarItems={[]}
      utilityItems={[]}
      regions={{
        browserChrome: false,
        backButton: false,
        globalActions: false,
      }}
    >
      <Button onClick={() => setOpen(true)}>Nova campanha</Button>
      <CampaignEditor
        open={open}
        onOpenChange={setOpen}
        draft={draft}
        onDraftChange={setDraft}
        audiences={[{ value: "demo", label: "Público sintético" }]}
        saveState={unknown ? "unknown" : "idle"}
        onSubmit={() => setOpen(false)}
      />
    </CrmProductShell>
  );
}
export const Editor: StoryObj = { render: () => <Example /> };
export const Unknown: StoryObj = { render: () => <Example unknown /> };
