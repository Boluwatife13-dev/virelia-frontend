import { Suspense, type ReactNode } from "react";
import Shell, { type NavItem } from "@/components/dash/Shell";

const items: NavItem[] = [
  {
    label: "Overview",
    href: "/doctor",
    d: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "Appointments",
    group: "Clinic",
    href: "/doctor/appointments",
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  },
  {
    label: "Patients",
    group: "Clinic",
    href: "/doctor/patients",
    d: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  },
  {
    label: "Referrals",
    group: "Clinic",
    href: "/doctor/referrals",
    d: "M5 12h14M13 6l6 6-6 6",
  },
  {
    label: "Messages",
    group: "Clinic",
    href: "/doctor/messages",
    d: "M4 5h16v11H8l-4 4z",
  },
  {
    label: "Schedule",
    group: "Account",
    href: "/doctor/schedule",
    d: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  },
  {
    label: "Notifications",
    group: "Account",
    href: "/doctor/notifications",
    d: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  },
  {
    label: "Settings",
    group: "Account",
    href: "/doctor/settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2",
  },
];

export default function DoctorLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell role="doctor" items={items}>
        {children}
      </Shell>
    </Suspense>
  );
}