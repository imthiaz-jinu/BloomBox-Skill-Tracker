import { Link, useLocation } from "wouter";
import { LayoutDashboard, BookOpen, Clock, User, Menu, X, Timer, Sun, Moon, Home } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useDarkMode } from "@/hooks/useDarkMode";

function BloomBoxLogo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="19" width="26" height="10" rx="3" fill="#FDA481" />
      <rect x="3" y="19" width="26" height="4" rx="2" fill="#B4182D" opacity="0.6" />
      <rect x="15" y="11" width="2" height="10" rx="1" fill="#FDA481" opacity="0.65" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(60 16 8)" opacity="0.75" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#B4182D" transform="rotate(120 16 8)" opacity="0.85" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(180 16 8)" opacity="0.6" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#B4182D" transform="rotate(240 16 8)" opacity="0.75" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(300 16 8)" opacity="0.85" />
      <circle cx="16" cy="8" r="2.8" fill="#54162B" />
      <circle cx="16" cy="8" r="1.4" fill="#FDA481" opacity="0.8" />
    </svg>
  );
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/skills", label: "Skills", icon: BookOpen },
  { href: "/sessions", label: "Sessions", icon: Clock },
  { href: "/timer", label: "Focus Timer", icon: Timer },
  { href: "/profile", label: "Profile", icon: User },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggle } = useDarkMode();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 md:static md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border">
          <BloomBoxLogo size={28} />
          <div className="flex-1">
            <h1 className="font-bold text-sidebar-foreground text-sm leading-tight tracking-tight">BloomBox</h1>
            <p className="text-xs text-muted-foreground opacity-70">Your growth system</p>
          </div>
          <button
            className="md:hidden p-1 rounded-md hover:bg-sidebar-accent transition-colors"
            onClick={() => setMobileOpen(false)}
          >
            <X className="w-4 h-4 text-sidebar-foreground" />
          </button>
        </div>

        {/* Home link */}
        <div className="px-3 pt-3 pb-0">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150"
            onClick={() => setMobileOpen(false)}
          >
            <Home className="w-3.5 h-3.5 flex-shrink-0" />
            Home
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href || (href !== "/dashboard" && location.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-sidebar-border space-y-3">
          <button
            onClick={toggle}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150"
            aria-label="Toggle dark mode"
          >
            {isDark
              ? <><Sun className="w-4 h-4 flex-shrink-0 text-yellow-400" /> Light mode</>
              : <><Moon className="w-4 h-4 flex-shrink-0" /> Dark mode</>
            }
          </button>
          <p className="text-xs text-muted-foreground pl-1 opacity-60">Bloom intentionally.</p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-accent transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 flex-1">
            <BloomBoxLogo size={22} />
            <span className="font-bold text-sm tracking-tight">BloomBox</span>
          </div>
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-accent transition-colors" aria-label="Toggle dark mode">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
