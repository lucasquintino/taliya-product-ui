import { useState } from 'react';
import type { Meta } from '@storybook/react-vite';
import type { CrmShellSidebarItem } from '@taliya/crm';
import { CrmProductShell } from '@taliya/crm';
import { Button, MetaText, Panel, PanelBody, Stack } from '@taliya/ui';

const meta: Meta = {
  title: 'CRM / Shell / Corbel',
  parameters: { layout: 'fullscreen', docs: { description: { component: 'CB02: shell Corbel opt-in, com navegação e ferramentas controladas pelo consumidor. Somente dados demonstrativos; não comprova integração nem aceite visual do Internal.' } } }
};
export default meta;

export function Navigation() {
  const [selected, setSelected] = useState('commercial');
  const [tool, setTool] = useState('');
  const destinations = [
    { id: 'today', label: 'Hoje', disabled: true },
    { id: 'commercial', label: 'Comercial' },
    { id: 'accounts', label: 'Prestadores' },
    { id: 'conversations', label: 'Conversas e IA' },
    { id: 'finance', label: 'Financeiro', disabled: true },
    { id: 'analytics', label: 'Análises', disabled: true },
    { id: 'operations', label: 'Operações', disabled: true }
  ];
  const title = destinations.find(item => item.id === selected)?.label ?? 'Comercial';
  return <CrmProductShell
    appearance="corbel"
    title={title}
    variant="internal"
    navItems={destinations.map(item => ({ ...item, active: item.id === selected }))}
    onNavChange={setSelected}
    sidebarItems={([
      { id: 'search', label: 'Buscar', icon: 'search' },
      { id: 'integrations', label: 'Integrações', icon: 'link' },
      { id: 'admin', label: 'Administração', icon: 'settings' },
      { id: 'help', label: 'Ajuda', icon: 'help' }
    ] satisfies CrmShellSidebarItem[]).map(item => ({ ...item, active: item.id === tool }))}
    utilityItems={[]}
    onSidebarSelect={item => setTool(item.id)}
    regions={{ browserChrome: false, backButton: false, globalActions: false }}
    pageHeaderActions={<Button variant="secondary" onClick={() => setTool('updated')}>Atualizar</Button>}
  >
    <Panel><PanelBody><Stack>
      <strong>{title}</strong>
      <MetaText>Prévia da estrutura visual. As áreas indisponíveis ainda estão planejadas.</MetaText>
      <p role="status">{tool ? `Interação demonstrativa: ${tool}` : 'Escolha uma seção ou ferramenta.'}</p>
    </Stack></PanelBody></Panel>
  </CrmProductShell>;
}
