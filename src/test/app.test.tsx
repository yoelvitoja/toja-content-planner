import { describe, expect, it, vi } from 'vitest';
import { render, screen, within, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { loadItems, loadPrefs } from '../core/storage';

const startWithDemo = async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /start with demo data/i }));
  return user;
};

describe('App', () => {
  it('shows the welcome card on first run and can start empty', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { name: /welcome/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /start empty/i }));
    expect(screen.queryByRole('heading', { name: /welcome/i })).not.toBeInTheDocument();
    expect(loadPrefs().seeded).toBe(true);
  });

  it('loads fictional demo data and persists it locally', async () => {
    await startWithDemo();
    expect(screen.getByText(/13 items|of 13 items/i)).toBeInTheDocument();
    await waitFor(() => expect(loadItems().length).toBe(13));
  });

  it('creates a new item via the editor and validates the title', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /start empty/i }));
    await user.click(screen.getByRole('button', { name: /new item/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /^save$/i }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent(/title is required/i);

    await user.type(within(dialog).getByLabelText(/^title/i), 'My first reel');
    await user.selectOptions(within(dialog).getByLabelText(/^platform/i), 'tiktok');
    await user.selectOptions(within(dialog).getByLabelText(/^status/i), 'recording');
    fireEvent.change(within(dialog).getByLabelText(/publish date/i), { target: { value: '2026-03-14' } });
    await user.type(within(dialog).getByLabelText(/^script/i), 'Hook then CTA');
    await user.click(within(dialog).getByRole('button', { name: /^save$/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(loadItems()).toHaveLength(1));
    expect(loadItems()[0]).toMatchObject({ title: 'My first reel', platform: 'tiktok', status: 'recording', date: '2026-03-14', script: 'Hook then CTA' });
  });

  it('filters by platform and status and by text, and clears filters', async () => {
    const user = await startWithDemo();
    await user.click(screen.getByRole('tab', { name: /list/i }));
    const rows = () => within(screen.getByRole('table')).getAllByRole('row').length - 1;
    expect(rows()).toBe(13);

    await user.click(screen.getByText(/platform · status/i));
    await user.click(screen.getByRole('checkbox', { name: 'TikTok' }));
    expect(rows()).toBe(3);
    await user.click(screen.getByRole('checkbox', { name: 'Idea' }));
    expect(rows()).toBe(1);

    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(rows()).toBe(13);
    await user.type(screen.getByRole('searchbox'), 'cold brew');
    expect(rows()).toBe(1);
  });

  it('filters by date range', async () => {
    const user = await startWithDemo();
    await user.click(screen.getByRole('tab', { name: /list/i }));
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2999-01-01' } });
    expect(screen.getByText(/no items match/i)).toBeInTheDocument();
  });

  it('switches language to Spanish and back, persisting the choice', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText(/language/i), 'es');
    expect(screen.getByRole('button', { name: /nueva pieza/i })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('es');
    expect(loadPrefs().lang).toBe('es');
    await user.selectOptions(screen.getByLabelText(/idioma/i), 'en');
    expect(screen.getByRole('button', { name: /new item/i })).toBeInTheDocument();
  });

  it('switches theme and applies it to the document', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText(/theme/i), 'dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.selectOptions(screen.getByLabelText(/theme/i), 'system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(loadPrefs().theme).toBe('system');
  });

  it('moves a card to the next status on the board', async () => {
    const user = await startWithDemo();
    await user.click(screen.getByRole('tab', { name: /board/i }));
    const idea = screen.getByRole('region', { name: 'Idea' });
    const before = within(idea).getAllByRole('article').length;
    await user.click(within(idea).getAllByRole('button', { name: /move to next status/i })[0]!);
    expect(within(idea).getAllByRole('article').length).toBe(before - 1);
  });

  it('edits and deletes an item (with confirmation)', async () => {
    const user = await startWithDemo();
    await user.click(screen.getByRole('tab', { name: /list/i }));
    await user.click(screen.getByRole('button', { name: /cold brew at home/i }));
    const dialog = screen.getByRole('dialog');
    const title = within(dialog).getByLabelText(/^title/i);
    await user.clear(title);
    await user.type(title, 'Renamed');
    await user.click(within(dialog).getByRole('button', { name: /^save$/i }));
    expect(screen.getByRole('button', { name: 'Renamed' })).toBeInTheDocument();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: 'Renamed' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /delete/i }));
    expect(screen.queryByRole('button', { name: 'Renamed' })).not.toBeInTheDocument();
    expect(loadItems()).toHaveLength(12);
  });

  it('closes the editor with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /new item/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('imports a CSV file, merging into existing data', async () => {
    const user = await startWithDemo();
    await user.click(screen.getByRole('button', { name: /import & export/i }));
    const csv = 'title,platform,status,date\n"Imported, with comma",linkedin,review,2026-05-05\n';
    const file = new File([csv], 'plan.csv', { type: 'text/csv' });
    await user.upload(screen.getByLabelText(/choose a file/i), file);
    expect(await screen.findByText(/1 items ready to import/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /import now/i }));
    await waitFor(() => expect(loadItems()).toHaveLength(14));
    expect(loadItems().find((i) => i.title === 'Imported, with comma')).toMatchObject({ platform: 'linkedin', status: 'review' });
  });

  it('shows a clear error for an invalid import file', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /import & export/i }));
    await user.upload(screen.getByLabelText(/choose a file/i), new File(['nope'], 'bad.json', { type: 'application/json' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/not valid json/i);
  });

  it('exports JSON and CSV through a download link', async () => {
    const user = await startWithDemo();
    const create = vi.fn((blob: Blob) => (blob ? 'blob:x' : ''));
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await user.click(screen.getByRole('button', { name: /import & export/i }));
    await user.click(screen.getByRole('button', { name: /export json/i }));
    await user.click(screen.getByRole('button', { name: /export csv/i }));
    expect(create).toHaveBeenCalledTimes(2);
    expect(click).toHaveBeenCalledTimes(2);
    const jsonBlob = create.mock.calls[0]![0];
    const parsed = JSON.parse(await jsonBlob.text());
    expect(parsed.format).toBe('toja-content-planner');
    expect(parsed.items).toHaveLength(13);
  });

  it('opens the calendar day editor with the clicked date prefilled', async () => {
    const user = await startWithDemo();
    const cell = document.querySelector('.cal-cell:not(.out)')!;
    const date = cell.getAttribute('data-date')!;
    await user.click(within(cell as HTMLElement).getByRole('button', { name: /add item on/i }));
    expect(within(screen.getByRole('dialog')).getByLabelText(/publish date/i)).toHaveValue(date);
  });

  it('reschedules an item by dropping it on another day', async () => {
    await startWithDemo();
    const backlogChip = within(screen.getByRole('complementary')).getAllByRole('button')[0]!;
    const target = document.querySelector('.cal-cell:not(.out)')!;
    const data = new Map<string, string>();
    const dataTransfer = { setData: (k: string, v: string) => data.set(k, v), getData: (k: string) => data.get(k) ?? '', effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(backlogChip, { dataTransfer });
    fireEvent.dragOver(target, { dataTransfer });
    fireEvent.drop(target, { dataTransfer });
    const date = target.getAttribute('data-date');
    await waitFor(() => expect(loadItems().filter((i) => i.date === date).length).toBeGreaterThan(0));
    expect(loadItems().filter((i) => !i.date)).toHaveLength(2);
  });

  it('deletes all data after confirmation', async () => {
    const user = await startWithDemo();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByRole('button', { name: /import & export/i }));
    await user.click(screen.getByRole('button', { name: /delete all data/i }));
    await waitFor(() => expect(loadItems()).toHaveLength(0));
  });
});
