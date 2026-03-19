import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { LandingPage } from './landing-page';

describe('LandingPage', () => {
  it('shows the product promise', () => {
    render(<LandingPage />);
    expect(screen.getByText(/automatic storyteller/i)).toBeInTheDocument();
  });

  it('has a link to join a room', () => {
    render(<LandingPage />);
    expect(screen.getByRole('link', { name: /join a room/i })).toBeInTheDocument();
  });
});
