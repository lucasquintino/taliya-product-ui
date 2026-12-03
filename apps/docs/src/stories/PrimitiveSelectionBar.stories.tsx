import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Checkbox, ProductThemeProvider, SelectionBar, Stack } from "@taliya/ui";

const meta = { title: "Primitives / SelectionBar", component: SelectionBar, parameters: { layout: "padded", controls: { disable: true }, docs: { description: { component: "Barra de seleção Corbel com contagem e ações fornecidas. Fixtures sintéticas; a seleção e a autorização pertencem ao consumidor." } } } } satisfies Meta<typeof SelectionBar>;
export default meta;

function Example() {
  const [selected, setSelected] = useState(["a", "b"]);
  const [message, setMessage] = useState("");
  return <ProductThemeProvider theme="corbel"><div data-taliya-theme="corbel"><Stack><strong>Seleção da página de demonstração</strong>{["a", "b"].map(id => <Checkbox key={id} label={`Amostra ${id.toUpperCase()}`} checked={selected.includes(id)} onChange={event => { const checked = event.target.checked; setSelected(previous => checked ? [...previous, id] : previous.filter(item => item !== id)); }} />)}<p role="status">{message}</p><SelectionBar selectedCount={selected.length} onClear={() => setSelected([])}><Button size="sm" onClick={() => setMessage(`Consulta de ${selected.length} amostras solicitada apenas nesta demonstração.`)}>Consultar amostra</Button></SelectionBar></Stack></div></ProductThemeProvider>;
}

export const Default: StoryObj<typeof SelectionBar> = { args: { selectedCount: 2 }, render: () => <Example /> };
