import React from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CrmWorklistTable } from './patterns/worklist-table';

const rows = [{ id: 'b', name: 'Beatriz', origin: 'Landing' }, { id: 'a', name: 'Ana', origin: 'WhatsApp' }];
const columns = [{ key: 'name', header: 'Nome', sortable: true }, { key: 'origin', header: 'Origem' }];
const mobileLayout = { primaryKey: 'name', rowLabel: (row: typeof rows[number]) => `Abrir ${row.name}` };
afterEach(cleanup);

it('selects only the visible page and disables batch selection when the source is blocked', () => {
  const selectPage = vi.fn();
  const props = { ariaLabel: 'Interessados', rows, columns, selectable: true, selectedRowIds: ['outside-page', 'b'], onSelectAll: selectPage };
  const { rerender } = render(<CrmWorklistTable {...props} />);
  const pageSelection = screen.getByRole('checkbox', { name: 'Selecionar registros desta página' });
  expect(pageSelection).toBePartiallyChecked();
  fireEvent.click(pageSelection);
  expect(selectPage).toHaveBeenCalledExactlyOnceWith(['b', 'a'], true);
  rerender(<CrmWorklistTable {...props} state="blocked" />);
  expect(pageSelection).toBeDisabled();
  expect(screen.getByRole('checkbox', { name: 'Selecionar linha a' })).toBeDisabled();
});

it('uses the same identities, selection and sorted records in cards and table', () => {
  const open = vi.fn(), select = vi.fn();
  render(<CrmWorklistTable ariaLabel="Interessados" rows={rows} columns={columns} mobileLayout={{...mobileLayout, visibleKeys: []}} selectedRowId="a" selectable selectedRowIds={['b']} onRowSelect={open} onSelectionChange={select} />);
  const cards = screen.getByRole('list', { name: 'Interessados em cartões' });
  expect(within(cards).getAllByRole('article')[0]).toHaveTextContent('Beatriz');
  fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Nome' }));
  expect(within(cards).getAllByRole('article')[0]).toHaveTextContent('Ana');
  const first = within(cards).getAllByRole('article')[0]!;
  expect(within(first).getByText('WhatsApp')).not.toBeVisible();
  fireEvent.click(within(first).getByText('Mais informações'));
  expect(within(first).getByText('WhatsApp')).toBeVisible();
  fireEvent.click(within(cards).getByRole('button', { name: 'Abrir Ana' }));
  expect(open).toHaveBeenCalledExactlyOnceWith(rows[1]);
  fireEvent.click(within(cards).getByRole('checkbox', { name: 'Selecionar Ana' }));
  expect(select).toHaveBeenCalledExactlyOnceWith('a', true);
  expect(cards.querySelector('[aria-current="true"]')).toHaveTextContent('Ana');
  expect(rows[0]!.id).toBe('b');
  expect(cards.querySelector('button button')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Ordenar por Nome' }));
  expect(within(cards).getAllByRole('article')[1]!.querySelector('details')).toHaveAttribute('open');
});

it('keeps blocked and confirmed-empty cards distinct and leaves the legacy layout opt-in', () => {
  const { rerender } = render(<CrmWorklistTable ariaLabel="Interessados" rows={rows} columns={columns} mobileLayout={mobileLayout} onRowSelect={vi.fn()} state="blocked" />);
  const cards = screen.getByRole('list', { name: 'Interessados em cartões' });
  expect(within(cards).getByRole('button', { name: 'Abrir Ana' })).toBeDisabled();
  rerender(<CrmWorklistTable ariaLabel="Interessados" rows={rows} columns={columns} mobileLayout={mobileLayout} state="empty" />);
  expect(screen.queryByRole('list', { name: 'Interessados em cartões' })).not.toBeInTheDocument();
  expect(screen.getByText('Nenhum registro')).toBeInTheDocument();
  rerender(<CrmWorklistTable ariaLabel="Interessados" rows={rows} columns={columns} />);
  expect(screen.queryByRole('list', { name: 'Interessados em cartões' })).not.toBeInTheDocument();
  expect(screen.getByRole('table')).toBeInTheDocument();
});
