import { HostDashboard } from '../../../src/features/host/host-dashboard';

export default function HostPage() {
  // TODO: Get real state from SpacetimeDB subscription
  return <HostDashboard phase="setup" playerCount={0} />;
}
