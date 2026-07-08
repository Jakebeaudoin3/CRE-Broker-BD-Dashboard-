import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  ContactRound,
  FileSearch,
  ListChecks,
  Map,
  Search,
  Upload,
  Users,
  Wand2
} from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRE Broker BD Dashboard",
  description: "Track expiring tenant leases and prioritize broker outreach."
};

const navItems = [
  { href: "/", label: "Leases", icon: BarChart3 },
  { href: "/opportunities/new", label: "Add Opportunity", icon: Wand2 },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/contacts", label: "Contacts", icon: ContactRound },
  { href: "/activities", label: "Activities", icon: CalendarClock },
  { href: "/pipeline", label: "Pipeline", icon: ListChecks },
  { href: "/om-parser", label: "OM Parser", icon: FileSearch },
  { href: "/maps", label: "Maps", icon: Map },
  { href: "/discovery", label: "Discovery", icon: Search },
  { href: "/import-export", label: "CSV", icon: Upload },
  { href: "/reminders", label: "Reminders", icon: Bell },
  { href: "/team", label: "Team", icon: Users }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <div className="brand">CRE Broker BD Dashboard</div>
            <nav className="nav" aria-label="Main navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
