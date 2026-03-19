import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PlayerGameView } from './player-game-view';

describe('PlayerGameView', () => {
  it('shows current phase and waiting state', () => {
    render(<PlayerGameView phase="night" status="waiting" />);
    expect(screen.getByText(/night/i)).toBeInTheDocument();
    expect(screen.getByText(/waiting/i)).toBeInTheDocument();
  });

  it('shows role when provided', () => {
    render(<PlayerGameView phase="night" status="waiting" role="Sailor" />);
    expect(screen.getByText(/sailor/i)).toBeInTheDocument();
  });
});
