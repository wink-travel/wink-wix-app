import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LayoutPicker, type LayoutPickerProps, type LayoutOption } from '../components/LayoutPicker.js';

const MOCK_LAYOUTS: LayoutOption[] = [
  { id: 'grid', name: 'Grid', description: 'Grid layout' },
  { id: 'list', name: 'List', description: 'List layout' },
  { id: 'carousel', name: 'Carousel', description: 'Carousel layout' },
];

function makeProps(overrides: Partial<LayoutPickerProps> = {}): LayoutPickerProps {
  return {
    value: '',
    onChange: vi.fn(),
    fetchLayouts: vi.fn().mockResolvedValue(MOCK_LAYOUTS),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LayoutPicker', () => {
  describe('loading state', () => {
    it('shows loading indicator initially', () => {
      render(
        <LayoutPicker
          {...makeProps({
            fetchLayouts: () => new Promise(() => undefined), // never resolves
          })}
        />,
      );

      expect(screen.getByRole('status')).toHaveTextContent(/Loading layout options/i);
    });
  });

  describe('successful load', () => {
    it('renders a select dropdown after loading', async () => {
      render(<LayoutPicker {...makeProps()} />);

      await waitFor(() => {
        expect(screen.getByRole('combobox')).toBeInTheDocument();
      });
    });

    it('renders all layout options', async () => {
      render(<LayoutPicker {...makeProps()} />);

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Grid' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'List' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Carousel' })).toBeInTheDocument();
      });
    });

    it('shows the placeholder option when value is empty', async () => {
      render(<LayoutPicker {...makeProps({ value: '' })} />);

      await waitFor(() => {
        expect(screen.getByRole('option', { name: /Select a layout/i })).toBeInTheDocument();
      });
    });

    it('pre-selects the layout matching the value prop', async () => {
      render(<LayoutPicker {...makeProps({ value: 'list' })} />);

      await waitFor(() => {
        const select = screen.getByRole('combobox') as HTMLSelectElement;
        expect(select.value).toBe('list');
      });
    });

    it('calls onChange with new layout id when user selects', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<LayoutPicker {...makeProps({ onChange })} />);

      await waitFor(() => screen.getByRole('combobox'));

      await user.selectOptions(screen.getByRole('combobox'), 'grid');
      expect(onChange).toHaveBeenCalledWith('grid');
    });

    it('calls onLoadComplete with no argument on success', async () => {
      const onLoadComplete = vi.fn();
      render(<LayoutPicker {...makeProps({ onLoadComplete })} />);

      await waitFor(() => {
        expect(onLoadComplete).toHaveBeenCalledWith();
      });
    });
  });

  describe('error state', () => {
    it('shows error message when fetchLayouts rejects', async () => {
      render(
        <LayoutPicker
          {...makeProps({
            fetchLayouts: vi.fn().mockRejectedValue(new Error('API unavailable')),
          })}
        />,
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(/API unavailable/i);
    });

    it('shows generic error message when cause is not an Error', async () => {
      render(
        <LayoutPicker
          {...makeProps({
            fetchLayouts: vi.fn().mockRejectedValue('string error'),
          })}
        />,
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(/Failed to load layout options/i);
    });

    it('calls onLoadComplete with error message on failure', async () => {
      const onLoadComplete = vi.fn();
      render(
        <LayoutPicker
          {...makeProps({
            fetchLayouts: vi.fn().mockRejectedValue(new Error('Fetch failed')),
            onLoadComplete,
          })}
        />,
      );

      await waitFor(() => {
        expect(onLoadComplete).toHaveBeenCalledWith('Fetch failed');
      });
    });

    it('retries on Retry button click', async () => {
      const fetchLayouts = vi.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockResolvedValueOnce(MOCK_LAYOUTS);

      const user = userEvent.setup();
      render(<LayoutPicker {...makeProps({ fetchLayouts })} />);

      await screen.findByRole('alert');
      await user.click(screen.getByRole('button', { name: /Retry/i }));

      await waitFor(() => {
        expect(screen.getByRole('combobox')).toBeInTheDocument();
      });

      expect(fetchLayouts).toHaveBeenCalledTimes(2);
    });
  });

  describe('disabled state', () => {
    it('disables the select when disabled prop is true', async () => {
      render(<LayoutPicker {...makeProps({ disabled: true })} />);

      await waitFor(() => {
        const select = screen.getByRole('combobox') as HTMLSelectElement;
        expect(select).toBeDisabled();
      });
    });
  });

  describe('empty layouts', () => {
    it('renders an empty select when API returns no layouts', async () => {
      render(<LayoutPicker {...makeProps({ fetchLayouts: vi.fn().mockResolvedValue([]) })} />);

      await waitFor(() => {
        const select = screen.getByRole('combobox') as HTMLSelectElement;
        // Only the placeholder option should be present
        expect(select.options.length).toBe(1);
      });
    });
  });
});
