import { useState } from 'react';
import type { Meta } from '@storybook/react-vite';
import { CrmProductShell } from '@taliya/crm';
import { Button, Panel, PanelBody, Stack, MetaText, Chip, InlineGroup } from '@taliya/ui';

const meta: Meta = {
  title: 'Foundations / Tokens / Corbel',
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'CB01: opt-in semantic theme for the Corbel appearance. Existing shell geometry is intentionally unchanged in this token preview. Urbanist is bundled locally. CB02 geometry and full visual acceptance remain pending.' } }
  }
};
export default meta;

export function Theme() {
  const [selected, setSelected] = useState('commercial');
  const items = [
    { id: 'commercial', label: 'Comercial' },
    { id: 'accounts', label: 'Prestadores' },
    { id: 'conversations', label: 'Conversas e IA' }
  ];
  return (
    <div data-taliya-theme="corbel">
      <CrmProductShell
        variant="internal"
        title="Aparência Corbel"
        subtitle="Prévia de tokens · geometria do shell ainda em ajuste"
        navItems={items.map(item => ({ ...item, active: item.id === selected }))}
        onNavChange={setSelected}
        regions={{ browserChrome: false, sidebar: false, backButton: false, globalActions: false }}
      >
        <Panel><PanelBody><Stack>
          <strong>{items.find(item => item.id === selected)?.label}</strong>
          <MetaText>Somente demonstração visual. Sem conexão, consulta ou alteração de dados.</MetaText>
          <InlineGroup><Chip tone="success">Conectado</Chip><Chip tone="warning">Atenção</Chip><Chip tone="danger">Falha</Chip></InlineGroup>
          <Button variant="primary">Inspecionar aparência</Button>
          <Button variant="secondary">Ação secundária</Button>
          <Button disabled>Indisponível</Button>
        </Stack></PanelBody></Panel>
      </CrmProductShell>
    </div>
  );
}
