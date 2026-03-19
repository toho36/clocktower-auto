import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { HostDashboard } from './host-dashboard';

describe('HostDashboard', () => {
  it('shows override and audit controls', () => {
    render(<HostDashboard />);
    expect(screen.getByText(/override controls/i)).toBeInTheDocument();
    expect(screen.getByText(/audit log/i)).toBeInTheDocument();
  });

  it('shows game phase', () => {
    render(<HostDashboard phase="night" />);
    expect(screen.getByText(/night/i)).toBeInTheDocument();
  });
});
