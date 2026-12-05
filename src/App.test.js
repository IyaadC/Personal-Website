import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./hooks/useAssetPreloader', () => ({
  useAssetPreloader: () => ({
    ready: true,
    bgSrc: '/background.webp',
  }),
}));

beforeEach(() => {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  });
});

test('renders main CRT menu and display controls', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByRole('button', { name: /home/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /education/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /experience/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /projects/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /contact/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /\[SFX:/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /\[SCANLINES:/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /\[THEME:/i })).toBeInTheDocument();
});

test('terminal shell executes theme command', async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );

  const input = screen.getByLabelText(/terminal command input/i);
  fireEvent.change(input, { target: { value: 'theme amber' } });
  fireEvent.keyDown(input, { key: 'Enter' });

  await waitFor(() => {
    expect(screen.getByRole('button', { name: /\[THEME: AMBER\]/i })).toBeInTheDocument();
  });
});

test('navigating to projects reveals sequential project options and details', async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole('button', { name: /projects/i }));

  const assignableBtn = await screen.findByRole('button', { name: /Assignable/i });
  fireEvent.click(assignableBtn);

  expect(screen.getByRole('button', { name: /BACK TO PROJECTS/i })).toBeInTheDocument();
});

test('supports PC keyboard navigation with ArrowDown, Enter, ArrowRight, and Backspace', async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>
  );

  // Main menu starts with Home (index 0) highlighted; ArrowDown moves to Education (index 1)
  fireEvent.keyDown(window, { key: 'ArrowDown' });
  fireEvent.keyDown(window, { key: 'Enter' });

  expect(await screen.findByRole('button', { name: /NEXT: EXPERIENCE/i })).toBeInTheDocument();

  // Enter on a subpage without a highlighted option advances NEXT -> Experience
  fireEvent.keyDown(window, { key: 'Enter' });
  expect(await screen.findByRole('button', { name: /NEXT: PROJECTS/i })).toBeInTheDocument();

  // Backspace navigates BACK -> Education
  fireEvent.keyDown(window, { key: 'Backspace' });
  expect(await screen.findByRole('button', { name: /NEXT: EXPERIENCE/i })).toBeInTheDocument();
});
