import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { JoinForm } from './join-form';

describe('JoinForm', () => {
  it('asks for room code and nickname', () => {
    render(<JoinForm />);
    expect(screen.getByLabelText(/room code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/nickname/i)).toBeInTheDocument();
  });

  it('has a join button', () => {
    render(<JoinForm />);
    expect(screen.getByRole('button', { name: /join game/i })).toBeInTheDocument();
  });
});
