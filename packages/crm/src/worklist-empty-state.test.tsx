import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CrmWorklistTable } from './patterns/worklist-table';

afterEach(cleanup);
it('distinguishes unavailable population from a confirmed empty query', () => {
  const props = { ariaLabel: 'População', columns: [{ key: 'id', header: 'ID' }], rows: [], emptyTitle: 'Nenhum interessado encontrado', blockedTitle: 'Leitura não confirmada' };
  const { rerender } = render(<CrmWorklistTable {...props} state="blocked" />);
  expect(screen.getByText('Leitura não confirmada')).toBeInTheDocument();
  expect(screen.queryByText('Nenhum interessado encontrado')).not.toBeInTheDocument();
  rerender(<CrmWorklistTable {...props} state="empty" />);
  expect(screen.getByText('Nenhum interessado encontrado')).toBeInTheDocument();
  expect(screen.queryByText('Leitura não confirmada')).not.toBeInTheDocument();
});
