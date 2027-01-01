import { useEffect, useRef, useState } from "react";
import type { AuthUser } from "../features/auth/types";

interface DashboardHeaderProps {
  user: AuthUser;
  onNewEvent: () => void;
  onSignOut: () => void;
}

export function DashboardHeader({
  user,
  onNewEvent,
  onSignOut,
}: DashboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border py-5">
      <span className="font-serif text-2xl tracking-tight text-text">
        Time Since
      </span>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={onNewEvent}
          className="rounded-md bg-accent px-3.5 py-2 text-xs font-medium text-bg transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
        >
          New event
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="text-xs text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
          >
            Account
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 border border-border bg-surface p-3"
            >
              <p className="truncate border-b border-border pb-2.5 text-xs text-muted">
                {user.email}
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="mt-2.5 w-full text-left text-xs text-text transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
