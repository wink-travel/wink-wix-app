import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SettingsPanel, type SettingsPanelProps } from '../components/SettingsPanel.js';

function makeProps(overrides: Partial<SettingsPanelProps> = {}): SettingsPanelProps {
  return {
    onSave: vi.fn().mockResolvedValue(undefined),
    onTest: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SettingsPanel', () => {
  describe('rendering', () => {
    it('renders the page title', () => {
      render(<SettingsPanel {...makeProps()} />);
      expect(screen.getByText(/Wink Travel — Settings/i)).toBeInTheDocument();
    });

    it('renders Client ID and Client Secret inputs', () => {
      render(<SettingsPanel {...makeProps()} />);
      expect(screen.getByLabelText(/Client ID/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Client Secret/i)).toBeInTheDocument();
    });

    it('renders Save Settings and Test Connection buttons', () => {
      render(<SettingsPanel {...makeProps()} />);
      expect(screen.getByRole('button', { name: /Save Settings/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Test Connection/i })).toBeInTheDocument();
    });

    it('pre-fills Client ID from initialClientId prop', () => {
      render(<SettingsPanel {...makeProps({ initialClientId: 'prefilled-id' })} />);
      const input = screen.getByLabelText(/Client ID/i) as HTMLInputElement;
      expect(input.value).toBe('prefilled-id');
    });
  });

  describe('form validation', () => {
    it('shows error when saving with empty Client ID', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps()} />);

      await user.type(screen.getByLabelText(/Client Secret/i), 'secret');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Client ID is required/i);
    });

    it('shows error when saving with empty Client Secret', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps()} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Client Secret is required/i);
    });

    it('shows validation error on Test Connection with empty fields', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps()} />);

      await user.click(screen.getByRole('button', { name: /Test Connection/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Client ID is required/i);
    });
  });

  describe('save flow', () => {
    it('calls onSave with trimmed clientId and clientSecret', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onSave })} />);

      await user.type(screen.getByLabelText(/Client ID/i), '  my-id  ');
      await user.type(screen.getByLabelText(/Client Secret/i), '  my-secret  ');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith('my-id', 'my-secret');
      });
    });

    it('shows success message after successful save', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps()} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      expect(await screen.findByText(/Settings saved successfully/i)).toBeInTheDocument();
    });

    it('shows error message when onSave rejects', async () => {
      const onSave = vi.fn().mockRejectedValue(new Error('Network error'));
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onSave })} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Network error/i);
    });

    it('disables buttons while saving', async () => {
      let resolveSave!: () => void;
      const onSave = vi.fn(
        () =>
          new Promise<void>((resolve) => {
            resolveSave = resolve;
          }),
      );
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onSave })} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Save Settings/i }));

      expect(screen.getByRole('button', { name: /Saving…/i })).toBeDisabled();
      expect(screen.getByRole('button', { name: /Test Connection/i })).toBeDisabled();

      resolveSave();
    });
  });

  describe('test connection flow', () => {
    it('calls onTest with clientId and clientSecret', async () => {
      const onTest = vi.fn().mockResolvedValue(true);
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onTest })} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Test Connection/i }));

      await waitFor(() => {
        expect(onTest).toHaveBeenCalledWith('my-id', 'my-secret');
      });
    });

    it('shows success status when test passes', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onTest: vi.fn().mockResolvedValue(true) })} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Test Connection/i }));

      expect(await screen.findByText(/Connection test passed/i)).toBeInTheDocument();
    });

    it('shows failure alert when test fails', async () => {
      const user = userEvent.setup();
      render(<SettingsPanel {...makeProps({ onTest: vi.fn().mockResolvedValue(false) })} />);

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Test Connection/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Connection test failed/i);
    });

    it('shows failure alert when onTest throws', async () => {
      const user = userEvent.setup();
      render(
        <SettingsPanel
          {...makeProps({ onTest: vi.fn().mockRejectedValue(new Error('Network error')) })}
        />,
      );

      await user.type(screen.getByLabelText(/Client ID/i), 'my-id');
      await user.type(screen.getByLabelText(/Client Secret/i), 'my-secret');
      await user.click(screen.getByRole('button', { name: /Test Connection/i }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/Connection test failed/i);
    });
  });
});
