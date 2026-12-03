import { useRef, useState } from "react";
import type { Meta } from "@storybook/react-vite";
import { Button, ProductThemeProvider, Stack, Toast, ToastStack } from "@taliya/ui";

const meta = { title: "Primitives / ToastStack", component: ToastStack, parameters: { layout: "padded", docs: { description: { component: "Pilha Corbel com dados preparados e IDs estáveis. Duração é opcional; resultado desconhecido permanece visível até fechamento explícito. Nenhuma operação externa." } } } } satisfies Meta<typeof ToastStack>;
export default meta;

export function CorbelFeedback() {
  const sequence = useRef(0);
  const [items, setItems] = useState<Array<{ id: string; title: string; duration?: number }>>([]);
  return <ProductThemeProvider theme="corbel"><div data-taliya-theme="corbel"><Stack><strong>Feedback sintético</strong><Button onClick={() => { const id = ++sequence.current; setItems(previous => [...previous, { id: `persistent-${id}`, title: `Aviso persistente ${id}` }, { id: `transient-${id}`, title: `Aviso temporário ${id}`, duration: 3600 }]); }}>Adicionar avisos</Button><p>Aviso temporário fecha após3600ms; o persistente depende de fechamento explícito.</p><ToastStack>{items.map(item => <Toast key={item.id} title={item.title} autoDismissMs={item.duration} onClose={() => setItems(previous => previous.filter(row => row.id !== item.id))}>Somente demonstração da apresentação.</Toast>)}</ToastStack></Stack></div></ProductThemeProvider>;
}
