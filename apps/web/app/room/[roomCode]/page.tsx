import { PlayerGameView } from '../../../src/features/game/player-game-view';

export default function RoomPage() {
  // TODO: Get real state from SpacetimeDB subscription
  return <PlayerGameView phase="setup" status="waiting for players" />;
}
