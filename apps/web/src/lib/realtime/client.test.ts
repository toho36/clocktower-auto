import { describe, expect, it } from 'vitest';
import { createRealtimeClient } from './client';

describe('createRealtimeClient', () => {
  it('exposes connect and subscribe methods', () => {
    const client = createRealtimeClient();
    expect(typeof client.connect).toBe('function');
    expect(typeof client.subscribe).toBe('function');
  });

  it('exposes disconnect and call methods', () => {
    const client = createRealtimeClient();
    expect(typeof client.disconnect).toBe('function');
    expect(typeof client.call).toBe('function');
  });

  it('subscribe returns an unsubscribe function', () => {
    const client = createRealtimeClient();
    const unsub = client.subscribe('rooms', () => {});
    expect(typeof unsub).toBe('function');
  });
});
