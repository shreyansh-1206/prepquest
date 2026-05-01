import AppShell from '@/components/layout/AppShell';
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
