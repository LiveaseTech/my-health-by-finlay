import { AppShell } from '@/components/layout/AppShell';
import { AuthPanel } from './AuthPanel';
import { USER_PORTALS, type PortalId } from './portals';

interface RoleLoginLayoutProps {
  portalId: PortalId;
}

export function RoleLoginLayout({ portalId }: RoleLoginLayoutProps) {
  const portal = USER_PORTALS[portalId];

  return (
    <AppShell pageTitle={portal.title}>
      <div className="mx-auto max-w-2xl space-y-5">
        <AuthPanel portalId={portalId} />
      </div>
    </AppShell>
  );
}
