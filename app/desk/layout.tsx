import { Suspense, type ReactNode } from "react";
import Shell, { type NavItem } from "@/components/dash/Shell";

const items: NavItem[] = [
  {
    label: "Overview",
    href: "/desk",
    d: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    label: "Appointments",
    group: "Front desk",
    href: "/desk/appointments",
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  },
  {
    label: "Patients",
    group: "Front desk",
    href: "/desk/patients",
    d: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  },
  {
    label: "Book a visit",
    group: "Front desk",
    href: "/desk/book",
    d: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5zM12 12v5M9.5 14.5h5",
  },
  {
    label: "Lab",
    group: "Services",
    href: "/desk/labs",
    d: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  },
  {
    label: "Pharmacy",
    group: "Services",
    href: "/desk/pharmacy",
    d: "M9 3h6v4H9zM6 7h12v14H6zM12 11v6M9 14h6",
  },
  {
    label: "Children",
    group: "Records",
    href: "/desk/children",
    d: "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M16 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M3 20a5 5 0 0 1 10 0M13 20a3.5 3.5 0 0 1 7 0",
  },
  {
    label: "Consents",
    group: "Records",
    href: "/desk/consents",
    d: "M9 12l2 2 4-4M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  },
  {
    label: "Notifications",
    group: "Account",
    href: "/desk/notifications",
    d: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
  },
  {
    label: "Settings",
    group: "Account",
    href: "/desk/settings",
    d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2",
  },
];

export default function DeskLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell role="front_desk" items={items}>
        {children}
      </Shell>
    </Suspense>
  );
}