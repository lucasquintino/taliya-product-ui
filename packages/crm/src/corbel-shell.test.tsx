import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CrmProductShell } from './patterns/shell-product';
import { Drawer } from '@taliya/ui';

afterEach(cleanup);

it('keeps portaled record details inside the shell theme without changing the document theme', () => {
  render(<CrmProductShell appearance="corbel" palette="sage" colorMode="dark" title="Registros" regions={{ topbar: false, sidebar: false, browserChrome: false }} drawer={<Drawer open title="Registro sintético">Detalhes preparados</Drawer>} />);
  const dialog = screen.getByRole('dialog', { name: 'Registro sintético' });
  expect(dialog.closest('[data-taliya-theme="corbel"]')).not.toBeNull();
  expect(dialog.closest('[data-taliya-theme="corbel"]')).toHaveAttribute('data-palette', 'sage');
  expect(dialog.closest('[data-taliya-theme="corbel"]')).toHaveAttribute('data-color-mode', 'dark');
  expect(document.documentElement).not.toHaveAttribute('data-taliya-theme');
});

describe('Corbel shell opt-in', () => {
  it('preserves the default shell and its caller-controlled regions', () => {
    const { container } = render(<CrmProductShell title="Comercial" regions={{ browserChrome: false, sidebar: false, globalActions: false, backButton: false }}>Conteúdo</CrmProductShell>);
    expect(container.querySelector('[data-component="CrmProductShell"]')).not.toHaveAttribute('data-taliya-theme');
    expect(container.querySelector('.tcrm-product-shell-stage')).toBeInTheDocument();
    expect(screen.queryByLabelText('Ferramentas')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Voltar' })).not.toBeInTheDocument();
  });

  it('forwards destinations and tools without activating disabled destinations', () => {
    const onNavChange = vi.fn();
    const onSidebarSelect = vi.fn();
    render(<CrmProductShell appearance="corbel" title="Comercial" navItems={[{ id: 'commercial', label: 'Comercial', active: true }, { id: 'accounts', label: 'Prestadores' }, { id: 'planned', label: 'Financeiro', disabled: true }]} sidebarItems={[{ id: 'settings', label: 'Administração', icon: 'settings' }]} utilityItems={[]} onNavChange={onNavChange} onSidebarSelect={onSidebarSelect} regions={{ browserChrome: false, globalActions: false, backButton: false }} />);
    expect(screen.getByRole('button', { name: 'Comercial' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Prestadores' }));
    fireEvent.click(screen.getByRole('button', { name: 'Financeiro' }));
    expect(onNavChange).toHaveBeenCalledExactlyOnceWith('accounts');
    fireEvent.click(screen.getByRole('button', { name: 'Administração' }));
    expect(onSidebarSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'settings' }));
  });

  it('keeps content, metadata, actions and drawers in the same theme boundary', () => {
    const { container } = render(<CrmProductShell appearance="corbel" title="Prestadores" pageHeaderMeta="Fonte consultada" pageHeaderActions={<button>Atualizar</button>} drawer={<aside aria-label="Detalhe">Recibo</aside>} regions={{ browserChrome: false, sidebar: false, topbar: false }}>Lista</CrmProductShell>);
    const root = container.querySelector('[data-taliya-theme="corbel"]');
    expect(root).toContainElement(screen.getByLabelText('Detalhe'));
    expect(root).toContainElement(screen.getByText('Fonte consultada'));
    expect(screen.getByRole('main')).toHaveTextContent('Lista');
    expect(screen.getByRole('button', { name: 'Atualizar' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Seções' })).not.toBeInTheDocument();
  });
});


it('describes planned navigation without adding a long visible suffix', () => {
  render(<CrmProductShell appearance="corbel" title="Comercial" navItems={[{ id: 'product', label: 'Produto', description: 'Planejado', disabled: true }]} regions={{ browserChrome: false, sidebar: false, globalActions: false, backButton: false }} />);
  const planned = screen.getByRole('button', { name: 'Produto · Planejado' });
  expect(planned).toBeDisabled();
  expect(planned).toHaveAttribute('title', 'Planejado');
  expect(planned).toHaveTextContent(/^Produto$/);
});
