import { Suspense, type ReactNode } from "react";
import Shell, { type NavItem } from "@/components/dash/Shell";

const items: NavItem[] = [
  {
    label: "Overview",
    href: "/patient",
    d: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "Book a visit",
    group: "My health",
    href: "/patient/book",
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5zM12 12v5M9.5 14.5h5",
  },
  {
    label: "Appointments",
    group: "My health",
    href: "/patient/appointments",
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  },
  {
    label: "Records",
    group: "My health",
    href: "/patient/records",
    d: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  },
  {
    label: "Prescriptions",
    group: "My health",
    href: "/patient/prescriptions",
    d: "M9 3h6v4H9zM6 7h12v14H6zM12 11v6M9 14h6",
  },
  {
    label: "Lab results",
    group: "My health",
    href: "/patient/labs",
    d: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  },
  {
    label: "Files",
    group: "My health",
    href: "/patient/files",
    d: "M4 7h6l2 2h8v10H4z",
  },
  {
    label: "Referrals",
    group: "Care",
    href: "/patient/referrals",
    d: "M5 12h14M13 6l6 6-6 6",
  },
  {
    label: "Transfers",
    group: "Care",
    href: "/patient/transfers",
    d: "M7 7h13l-4-4M17 17H4l4 4",
  },
  {
    label: "Children",
    group: "Care",
    href: "/patient/children",
    d: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  },
  {
    label: "Messages",
    group: "Care",
    href: "/patient/messages",
    d: "M4 5h16v11H8l-4 4z",
  },
  {
    label: "Notifications",
    group: "Account",
    href: "/patient/notifications",
    d: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  },
  {
    label: "Settings",
    group: "Account",
    href: "/patient/settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2",
  },
];

export default function PatientLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell role="patient" items={items}>
        {children}
      </Shell>
    </Suspense>
  );
}