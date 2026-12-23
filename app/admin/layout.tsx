import { Suspense, type ReactNode } from "react";
import Shell, { type NavItem } from "@/components/dash/Shell";

const items: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    d: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "Applications",
    group: "Hospitals",
    href: "/admin/applications",
    d: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4",
  },
  {
    label: "Hospitals",
    group: "Hospitals",
    href: "/admin/hospitals",
    d: "M4 21V7l8-4 8 4v14M9 21v-5h6v5M12 8v4M10 10h4",
  },
  {
    label: "Performance",
    group: "Hospitals",
    href: "/admin/performance",
    d: "M4 20h16M7 16v-5M12 16V7M17 16v-8",
  },
  {
    label: "Accounts",
    group: "Support",
    href: "/admin/accounts",
    d: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  },
  {
    label: "Audit log",
    group: "Support",
    href: "/admin/audit",
    d: "M9 12l2 2 4-4M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  },
  {
    label: "Notifications",
    group: "Account",
    href: "/admin/notifications",
    d: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  },
  {
    label: "Settings",
    group: "Account",
    href: "/admin/settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2",
  },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell role="platform_admin" items={items}>
        {children}
      </Shell>
    </Suspense>
  );
}