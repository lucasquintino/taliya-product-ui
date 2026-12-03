import { useId, useState } from 'react';
import type { Meta } from '@storybook/react-vite';
import { CrmProductShell } from '@taliya/crm';
import { AvatarStack, Button, Checkbox, Drawer, Input, Panel, PanelBody, Radio, Stack, MetaText, Chip, InlineGroup, Select, SegmentedControl, Modal, Toggle } from '@taliya/ui';

const meta: Meta = {
  title: 'Foundations / Tokens / Corbel',
  parameters: { layout: 'fullscreen', docs: { description: { component: 'Paletas extraídas do código Corbel: mono, pastel, ocean e sage, claro/escuro. Prévia sintética da biblioteca; não comprova integração ou aceite visual global.' } } }
};
export default meta;

export function Theme() {
  const channelName = useId();
  const [selected, setSelected] = useState('commercial');
  const [palette, setPalette] = useState<'mono' | 'pastel' | 'ocean' | 'sage'>('mono');
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const [panel, setPanel] = useState<"modal" | "wide-modal" | "wide-drawer" | null>(null);
  const [checked, setChecked] = useState(false);
  const [radio, setRadio] = useState('app');
  const [enabled, setEnabled] = useState(false);
  const items = [{ id: 'commercial', label: 'Comercial' }, { id: 'accounts', label: 'Prestadores' }, { id: 'conversations', label: 'Conversas e IA' }];
  return <CrmProductShell appearance="corbel" palette={palette} colorMode={mode} variant="internal" title="Aparência" pageHeaderActions={<MetaText>Amostra sintética</MetaText>} navItems={items.map(item => ({ ...item, active: item.id === selected }))} onNavChange={setSelected} sidebarItems={[]} utilityItems={[]} regions={{ browserChrome: false, sidebar: false, backButton: false, globalActions: false }}>
    <Stack>
      <InlineGroup wrap>
        <Select label="Paleta" value={palette} onValueChange={value => setPalette(value as typeof palette)} options={[{value:'mono',label:'Monocromático'},{value:'pastel',label:'Pastel'},{value:'ocean',label:'Oceano'},{value:'sage',label:'Sálvia'}]} />
        <SegmentedControl label="Modo de aparência" value={mode} onChange={value => setMode(value as typeof mode)} options={[{value:'light',label:'Claro'},{value:'dark',label:'Escuro'}]} />
      </InlineGroup>
      <Panel><PanelBody><Stack>
        <strong>{items.find(item => item.id === selected)?.label}</strong>
        <MetaText>Demonstração de superfícies e estados. Sem consulta ou alteração de dados.</MetaText>
        <InlineGroup><Chip tone="success">Disponível</Chip><Chip tone="warning">Atenção</Chip><Chip tone="danger">Falha</Chip></InlineGroup>
        <InlineGroup wrap><Button variant="primary" onClick={() => setPanel("modal")}>Inspecionar painel</Button><Button variant="secondary" onClick={() => setPanel("modal")}>Ação secundária</Button><Button disabled>Indisponível</Button><Button onClick={() => setPanel("wide-modal")}>Formulário amplo</Button><Button onClick={() => setPanel("wide-drawer")}>Painel amplo</Button></InlineGroup>
        <InlineGroup wrap><Checkbox label="Selecionar amostra" checked={checked} onChange={event => setChecked(event.target.checked)} /><Checkbox label="Seleção parcial" indeterminate disabled /><Toggle label="Preferência da amostra" pressed={enabled} onPressedChange={setEnabled} /><Radio name={channelName} label="App" value="app" checked={radio === 'app'} onChange={() => setRadio('app')} /><Radio name={channelName} label="WhatsApp" value="whatsapp" checked={radio === 'whatsapp'} onChange={() => setRadio('whatsapp')} /></InlineGroup>
        <Input label="Campo com validação" error="Exemplo de validação; rascunho preservado." defaultValue="Amostra sintética" />
        <AvatarStack people={[{id:'a',name:'Ana Exemplo'},{id:'b',name:'Bruno Exemplo'},{id:'c',name:'Clara Exemplo'},{id:'d',name:'Davi Exemplo'}]} />
      </Stack></PanelBody></Panel>
      <Modal open={panel === "modal" || panel === "wide-modal"} size={panel === "wide-modal" ? "lg" : "md"} onOpenChange={value => { if (!value) setPanel(null); }} title="Painel de aparência" description="O painel herda a paleta da página sem alterar o documento inteiro." footer={<Button variant="primary" onClick={() => setPanel(null)}>Concluir</Button>}><p>Superfície flutuante com a mesma aparência da página.</p></Modal>
      <Drawer width="wide" open={panel === "wide-drawer"} onOpenChange={value => { if (!value) setPanel(null); }} title="Painel amplo" description="Variante de 640px extraída do Corbel; amostra sem fonte externa." footer={<Button onClick={() => setPanel(null)}>Concluir painel</Button>}><p>O painel recebe conteúdo preparado pelo consumidor.</p></Drawer>
    </Stack>
  </CrmProductShell>;
}
