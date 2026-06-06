import { usePermissions } from '../../hooks/usePermissions';

export function RoleGuard({
  actions,
  children,
  fallback = null,
}: {
  actions: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { can } = usePermissions();
  return can(...actions) ? <>{children}</> : <>{fallback}</>;
}
