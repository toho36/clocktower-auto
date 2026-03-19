/**
 * SpacetimeDB realtime client contract.
 * This is a stub for the client-side API that will connect to SpacetimeDB.
 */

export interface RealtimeClient {
  connect: (roomCode: string) => Promise<void>;
  disconnect: () => void;
  subscribe: (table: string, callback: (data: unknown) => void) => () => void;
  call: (reducer: string, args: unknown[]) => Promise<void>;
}

/**
 * Create a realtime client instance.
 * In production this will connect to SpacetimeDB.
 * Currently returns a stub for development.
 */
export function createRealtimeClient(): RealtimeClient {
  const subscriptions = new Map<string, Set<(data: unknown) => void>>();

  return {
    connect: async (_roomCode: string) => {
      // TODO: Connect to SpacetimeDB instance
    },

    disconnect: () => {
      subscriptions.clear();
    },

    subscribe: (table: string, callback: (data: unknown) => void) => {
      if (!subscriptions.has(table)) {
        subscriptions.set(table, new Set());
      }
      subscriptions.get(table)!.add(callback);

      // Return unsubscribe function
      return () => {
        subscriptions.get(table)?.delete(callback);
      };
    },

    call: async (_reducer: string, _args: unknown[]) => {
      // TODO: Call SpacetimeDB reducer
    },
  };
}
