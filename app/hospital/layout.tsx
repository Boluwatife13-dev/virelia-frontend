import { Suspense, type ReactNode } from "react";
import Shell, { type NavItem } from "@/components/dash/Shell";

const items: NavItem[] = [
  {
    label: "Overview",
    href: "/hospital",
    d: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "Staff",
    group: "People",
    href: "/hospital/staff",
    d: "M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M2 21a6 6 0 0 1 12 0M14 21a4.5 4.5 0 0 1 8 0",
  },
  {
    label: "Ratings",
    group: "People",
    href: "/hospital/ratings",
    d: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  },
  {
    label: "Referrals",
    group: "Patients",
    href: "/hospital/referrals",
    d: "M5 12h14M13 6l6 6-6 6",
  },
  {
    label: "Record transfers",
    group: "Patients",
    href: "/hospital/transfers",
    d: "M7 3h7l5 5v13H7zM14 3v5h5M10 14h6M13 11l3 3-3 3",
  },
  {
    label: "Disputes",
    group: "Patients",
    href: "/hospital/disputes",
    d: "M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  },
  {
    label: "Activity log",
    group: "Hospital",
    href: "/hospital/activity",
    d: "M9 12l2 2 4-4M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  },
  {
    label: "Hospital profile",
    group: "Hospital",
    href: "/hospital/profile",
    d: "M4 21V7l8-4 8 4v14M9 21v-5h6v5M12 8v4M10 10h4",
  },
  {
    label: "Notifications",
    group: "Account",
    href: "/hospital/notifications",
    d: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  },
  {
    label: "Settings",
    group: "Account",
    href: "/hospital/settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2",
  },
];

export default function HospitalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell role="hospital_admin" items={items}>
        {children}
      </Shell>
    </Suspense>
  );
}