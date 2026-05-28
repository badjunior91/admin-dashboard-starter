import {
  BarChart3,
  ChevronDown,
  CircleGauge,
  ClipboardList,
  CreditCard,
  LogOut,
  Menu,
  Moon,
  Package,
  Settings,
  Sun,
  Tags,
  UserRound,
  UsersRound,
  X
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";

const roleLabels = {
  ADMIN: "Διαχειριστής",
  MANAGER: "Υπεύθυνος",
  USER: "Χρήστης"
};

type NavItem = {
  label: string;
  icon: LucideIcon;
  path: string;
  submenu?: Array<{
    label: string;
    path: string;
  }>;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

type ThemeMode = "light" | "dark";

const themeStorageKey = "killthemouse-theme";

const navSections: NavSection[] = [
  {
    title: "Επισκόπηση",
    items: [{ label: "Αρχική", icon: CircleGauge, path: "/home" }]
  },
  {
    title: "Εργασίες",
    items: [
      {
        label: "Παραγγελίες",
        icon: ClipboardList,
        path: "/orders",
        submenu: [
          { label: "Νέα παραγγελία", path: "/orders/new" },
          { label: "Ημερολόγιο", path: "/orders/calendar" }
        ]
      },
      {
        label: "Πελάτες",
        icon: UsersRound,
        path: "/customers",
        submenu: [
          { label: "Λίστα πελατών", path: "/customers/list" },
          { label: "Τμήματα", path: "/customers/segments" }
        ]
      },
      { label: "Προϊόντα", icon: Package, path: "/products" },
      { label: "Πληρωμές", icon: CreditCard, path: "/payments" }
    ]
  },
  {
    title: "Σύστημα",
    items: [
      {
        label: "Αναφορές",
        icon: BarChart3,
        path: "/reports",
        submenu: [
          { label: "Πωλήσεις", path: "/reports/sales" },
          { label: "Εξαγωγές", path: "/reports/exports" }
        ]
      },
      { label: "Κατηγορίες", icon: Tags, path: "/settings" }
    ]
  }
];

const navItems = navSections.flatMap((section) => section.items);

const pageTitles: Record<string, string> = {
  "/home": "Αρχική",
  "/orders": "Παραγγελίες",
  "/orders/new": "Νέα παραγγελία",
  "/orders/calendar": "Ημερολόγιο παραγγελιών",
  "/customers": "Πελάτες",
  "/customers/list": "Λίστα πελατών",
  "/customers/segments": "Τμήματα πελατών",
  "/products": "Προϊόντα",
  "/payments": "Πληρωμές",
  "/reports": "Αναφορές",
  "/reports/sales": "Αναφορές πωλήσεων",
  "/reports/exports": "Εξαγωγές",
  "/settings": "Κατηγορίες"
};

const isDesktopViewport = () => (typeof window === "undefined" ? true : window.matchMedia("(min-width: 640px)").matches);

const getInitialTheme = (): ThemeMode => {
  if (typeof window === "undefined") {
    return "light";
  }

  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark";
  }

  try {
    const storedTheme = window.localStorage.getItem(themeStorageKey);
    if (storedTheme === "light" || storedTheme === "dark") {
      return storedTheme;
    }
  } catch {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const submenuIdForPath = (path: string) => `dashboard-submenu-${path.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-|-$/g, "")}`;

const activeParentLabelForPath = (path: string) =>
  navItems.find((item) => item.submenu?.length && (item.path === path || item.submenu.some((submenuItem) => submenuItem.path === path)))?.label ?? null;

const sidebarHoverCloseDelayMs = 190;

export function DashboardPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const sidebarRef = useRef<HTMLElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const accountFirstItemRef = useRef<HTMLButtonElement>(null);
  const sidebarCollapseTimerRef = useRef<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(isDesktopViewport);
  const [sidebarOpen, setSidebarOpen] = useState(isDesktopViewport);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openNavItem, setOpenNavItem] = useState<string | null>(null);
  const [language, setLanguage] = useState<"el" | "en">("el");
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);

  const displayName = user?.firstName || user?.lastName ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : user?.email;
  const role = user ? roleLabels[user.role] : "";
  const currentTitle = pageTitles[location.pathname] ?? "Αρχική";
  const isDarkMode = themeMode === "dark";
  const showMenuIcon = isDesktop ? sidebarOpen : !sidebarOpen;
  const sidebarExpanded = isDesktop ? sidebarOpen || sidebarHoverOpen : sidebarOpen;
  const sidebarTextExpanded = sidebarExpanded;
  const headerExpanded = isDesktop ? sidebarExpanded : false;
  const headerTextExpanded = headerExpanded;
  const headerWidthClass = headerExpanded ? "w-64" : "w-[72px]";

  const clearSidebarCollapseTimer = () => {
    if (sidebarCollapseTimerRef.current) {
      window.clearTimeout(sidebarCollapseTimerRef.current);
      sidebarCollapseTimerRef.current = null;
    }
  };

  const closeDesktopSidebar = () => {
    clearSidebarCollapseTimer();
    setSidebarHoverOpen(false);
    setSidebarOpen(false);
  };

  const closeDesktopHoverSidebar = () => {
    clearSidebarCollapseTimer();
    sidebarCollapseTimerRef.current = window.setTimeout(() => {
      setSidebarHoverOpen(false);
      sidebarCollapseTimerRef.current = null;
    }, sidebarHoverCloseDelayMs);
  };

  const toggleSidebar = () => {
    if (isDesktop && sidebarOpen) {
      closeDesktopSidebar();
      return;
    }

    clearSidebarCollapseTimer();
    setSidebarOpen((current) => !current);
    setSidebarHoverOpen(false);
  };

  const goToPath = (path: string) => {
    navigate(path);
    setSidebarHoverOpen(isDesktop && !sidebarOpen);
    if (!isDesktop) {
      setSidebarOpen(false);
    }
  };

  const toggleTheme = () => {
    setThemeMode((current) => (current === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", themeMode === "dark");

    try {
      window.localStorage.setItem(themeStorageKey, themeMode);
    } catch {
      // Theme still changes for the current session if storage is unavailable.
    }
  }, [themeMode]);

  useEffect(() => {
    return () => {
      clearSidebarCollapseTimer();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const query = window.matchMedia("(min-width: 640px)");
    const syncViewport = () => {
      const nextIsDesktop = query.matches;
      setIsDesktop(nextIsDesktop);
      setSidebarOpen(nextIsDesktop);
      setSidebarHoverOpen(false);
      setOpenNavItem(activeParentLabelForPath(window.location.pathname));
    };

    syncViewport();
    query.addEventListener("change", syncViewport);
    return () => query.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    const nextTitle = `Killthemouse - ${currentTitle}`;
    document.title = nextTitle;
  }, [currentTitle]);

  useEffect(() => {
    if (sidebarOpen && !isDesktop) {
      sidebarRef.current?.focus();
    }
  }, [isDesktop, sidebarOpen]);

  useEffect(() => {
    if (accountOpen) {
      accountFirstItemRef.current?.focus();
    }
  }, [accountOpen]);

  useEffect(() => {
    setOpenNavItem(activeParentLabelForPath(location.pathname));
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#f3f6fb] text-ink transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center border-b border-slate-200/80 bg-white/90 shadow-[0_1px_20px_rgba(15,23,42,0.07)] backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-slate-950/85 dark:shadow-black/20">
        <div className={`${headerWidthClass} flex min-w-0 items-center transition-[width] duration-200 ease-out`}>
          <div
            className={`min-w-0 flex-1 overflow-hidden transition-[max-width,opacity] duration-150 ease-out ${
              headerTextExpanded ? "max-w-[180px] opacity-100" : "max-w-0 opacity-0"
            }`}
            aria-hidden={!headerTextExpanded}
          >
            <p
              className={`truncate pl-5 text-base font-bold text-slate-950 transition-transform duration-150 ease-out dark:text-white sm:text-lg ${
                headerTextExpanded ? "translate-x-0" : "-translate-x-full"
              }`}
            >
              killthemouse
            </p>
          </div>
          <button
            type="button"
            aria-label={sidebarOpen ? "Κλείσιμο μενού" : "Άνοιγμα μενού"}
            aria-expanded={sidebarOpen}
            onClick={toggleSidebar}
            className={`${headerExpanded ? "mr-4" : "mx-auto"} relative grid h-10 w-10 shrink-0 place-items-center rounded-md text-slate-600 transition-[background-color,margin,color] duration-200 ease-out hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white`}
          >
            {showMenuIcon ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
          </button>
        </div>

        <div className="flex min-w-0 items-center justify-end gap-2 px-2 sm:px-4">
          <div
            className="relative grid h-8 w-[74px] grid-cols-2 rounded-md bg-slate-950/95 p-0.5 shadow-sm ring-1 ring-black/5 transition-colors duration-300 dark:bg-white/10 dark:ring-white/10"
            role="group"
            aria-label="Επιλογή γλώσσας"
          >
            <span
              className={`absolute left-0.5 top-0.5 h-7 w-[35px] rounded-[5px] bg-white shadow-sm transition-transform duration-300 ease-out dark:bg-gradient-to-br dark:from-slate-700 dark:to-emerald-500 dark:shadow-emerald-950/30 ${
                language === "en" ? "translate-x-[35px]" : "translate-x-0"
              }`}
              aria-hidden="true"
            />
            <button
              type="button"
              aria-label="Ελληνικά"
              aria-pressed={language === "el"}
              onClick={() => setLanguage("el")}
              className={`relative z-10 rounded-[5px] text-xs font-bold leading-none transition-colors duration-200 ${
                language === "el" ? "text-slate-950 dark:text-white" : "text-white/65 hover:text-white"
              }`}
            >
              EL
            </button>
            <button
              type="button"
              aria-label="English"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
              className={`relative z-10 rounded-[5px] text-xs font-bold leading-none transition-colors duration-200 ${
                language === "en" ? "text-slate-950 dark:text-white" : "text-white/65 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            aria-label={isDarkMode ? "Λειτουργία ημέρας" : "Λειτουργία νύχτας"}
            aria-pressed={isDarkMode}
            onClick={toggleTheme}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-slate-200/80 bg-white text-slate-600 shadow-sm transition-all hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-white/10 dark:bg-white/10 dark:text-amber-200 dark:hover:border-amber-300/30 dark:hover:bg-amber-300/10 dark:hover:text-amber-100 sm:h-10 sm:w-10"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <div className="relative flex items-center justify-end px-2 sm:px-4">
          <button
            ref={accountButtonRef}
            type="button"
            aria-expanded={accountOpen}
            aria-haspopup="menu"
            onClick={() => setAccountOpen((current) => !current)}
            className="flex min-w-0 max-w-[260px] items-center gap-2 rounded-md p-1 text-left transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:hover:bg-white/10 sm:gap-3 sm:px-3 sm:py-2"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-gradient-to-br from-slate-950 to-emerald-700 text-white shadow-sm dark:from-slate-700 dark:to-emerald-500 sm:h-10 sm:w-10">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">{displayName}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{role}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400 lg:block" />
          </button>

          {accountOpen ? (
            <div
              className="absolute right-0 top-14 z-50 w-64 max-w-[calc(100vw-1rem)] rounded-md border border-slate-200/80 bg-white p-2 shadow-2xl shadow-slate-950/10 ring-1 ring-black/5 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/30 dark:ring-white/10"
              role="menu"
              aria-label="Μενού χρήστη"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setAccountOpen(false);
                  accountButtonRef.current?.focus();
                }
              }}
            >
              <button
                ref={accountFirstItemRef}
                type="button"
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:text-slate-300 dark:hover:bg-white/10"
                role="menuitem"
              >
                <UserRound className="h-4 w-4" />
                Ο λογαριασμός μου
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:text-slate-300 dark:hover:bg-white/10"
                role="menuitem"
              >
                <Settings className="h-4 w-4" />
                Ρυθμίσεις
              </button>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 rounded px-3 py-2 text-left text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500/30 dark:text-red-300 dark:hover:bg-red-500/15"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" />
                Αποσύνδεση
              </button>
            </div>
          ) : null}
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {sidebarOpen ? (
          <button
            type="button"
            aria-label="Κλείσιμο μενού"
            className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] sm:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        ) : null}
        <aside
          ref={sidebarRef}
          tabIndex={sidebarOpen && !isDesktop ? -1 : undefined}
          role={sidebarOpen && !isDesktop ? "dialog" : undefined}
          aria-modal={sidebarOpen && !isDesktop ? true : undefined}
          aria-hidden={!isDesktop && !sidebarOpen ? true : undefined}
          aria-label="Κύριο μενού"
          onMouseEnter={() => {
            if (isDesktop && !sidebarOpen) {
              clearSidebarCollapseTimer();
              setSidebarHoverOpen(true);
            }
          }}
          onMouseLeave={() => {
            if (isDesktop && !sidebarOpen && sidebarHoverOpen) {
              closeDesktopHoverSidebar();
              return;
            }

            setSidebarHoverOpen(false);
          }}
          onBlur={(event) => {
            if (isDesktop && !sidebarOpen && !event.currentTarget.contains(event.relatedTarget)) {
              closeDesktopHoverSidebar();
            }
          }}
          className={`fixed bottom-0 left-0 top-0 z-50 flex flex-col overflow-hidden border-r border-slate-200/80 bg-white/95 shadow-2xl shadow-slate-950/10 backdrop-blur-xl transition-[width,transform,background-color,border-color] duration-300 ease-out dark:border-white/10 dark:bg-slate-900/95 dark:shadow-black/30 sm:relative sm:top-auto sm:z-auto sm:shadow-none ${
            sidebarOpen ? "w-64 translate-x-0" : "w-64 -translate-x-full sm:translate-x-0"
          } ${
            sidebarExpanded ? "sm:w-64" : "sm:w-[72px]"
          }`}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-5 dark:border-white/10 sm:hidden">
            <p className="text-lg font-bold text-slate-950 dark:text-white">killthemouse</p>
            <button
              type="button"
              aria-label="Κλείσιμο μενού"
              onClick={() => setSidebarOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className={`${sidebarExpanded ? "w-64" : "w-64 sm:w-[72px]"} flex-1 p-3 transition-[width] duration-300 ease-out`} aria-label="Κύρια πλοήγηση">
            {navSections.map((section) => (
              <div key={section.title} className={sidebarExpanded ? "mb-3 last:mb-0" : "mb-3 last:mb-0"}>
                <div className="relative h-7">
                  <p
                    className={`absolute inset-x-0 top-0 overflow-hidden whitespace-nowrap px-[14px] pt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 transition-[opacity,transform] duration-300 ease-out dark:text-slate-400 ${
                      sidebarTextExpanded ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"
                    }`}
                    aria-hidden={!sidebarTextExpanded}
                  >
                    {section.title}
                  </p>
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-1/2 h-px w-7 -translate-x-1/2 rounded-full bg-emerald-500/45 transition-[opacity,transform,width,background-color] duration-300 ease-out dark:bg-emerald-300/45 ${
                      sidebarExpanded ? "scale-x-50 opacity-0" : "scale-x-100 opacity-100"
                    }`}
                  />
                </div>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const hasSubmenu = Boolean(item.submenu?.length);
                  const isDirectlyActive = location.pathname === item.path;
                  const isChildActive = Boolean(item.submenu?.some((submenuItem) => submenuItem.path === location.pathname));
                  const expanded = sidebarTextExpanded && openNavItem === item.label;
                  const active = isDirectlyActive || isChildActive || (hasSubmenu && expanded);
                  const submenuId = submenuIdForPath(item.path);

                  return (
                    <div key={item.label} className="mb-1">
                      <button
                        type="button"
                        aria-label={item.label}
                        aria-expanded={hasSubmenu ? expanded : undefined}
                        aria-controls={hasSubmenu ? submenuId : undefined}
                        aria-current={isDirectlyActive ? "page" : undefined}
                        tabIndex={!isDesktop && !sidebarOpen ? -1 : undefined}
                        onClick={() => {
                          if (!sidebarExpanded) {
                            setSidebarHoverOpen(true);
                            if (hasSubmenu) {
                              setOpenNavItem(item.label);
                            } else {
                              goToPath(item.path);
                            }
                            return;
                          }

                          if (hasSubmenu) {
                            setOpenNavItem((current) => (current === item.label ? null : item.label));
                            return;
                          }

                          goToPath(item.path);
                        }}
                        className={`group relative flex h-11 items-center overflow-hidden rounded-md text-left text-sm font-medium transition-all duration-300 ease-out ${
                          sidebarExpanded ? "w-full justify-start pl-[14px] pr-3" : "w-12 justify-center px-0"
                        } ${
                          active
                            ? "bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-100 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-400/20"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                        }`}
                      >
                        <span
                          className={`grid h-5 w-5 shrink-0 place-items-center transition-transform duration-200 ease-out ${
                            sidebarExpanded ? "group-hover:translate-x-0.5" : "group-hover:scale-110"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span
                          className={`min-w-0 flex-1 truncate whitespace-nowrap transition-[margin,max-width,opacity,transform] duration-300 ease-out ${
                            sidebarTextExpanded ? "ml-3 max-w-[170px] translate-x-0 opacity-100" : "ml-0 max-w-0 -translate-x-3 opacity-0"
                          }`}
                          aria-hidden={!sidebarTextExpanded}
                        >
                          {item.label}
                        </span>
                        {hasSubmenu ? (
                          <ChevronDown
                            className={`h-4 shrink-0 transition-[opacity,transform,width] duration-300 ease-out ${
                              expanded ? "rotate-180" : "rotate-0"
                            } ${
                              sidebarTextExpanded ? "w-4 translate-x-0 opacity-100" : "w-0 -translate-x-2 opacity-0"
                            }`}
                            aria-hidden={!sidebarTextExpanded}
                          />
                        ) : null}
                      </button>

                      {hasSubmenu ? (
                        <div
                          id={submenuId}
                          className={`grid transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
                            expanded ? "grid-rows-[1fr] translate-x-0 opacity-100" : "grid-rows-[0fr] -translate-x-2 opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="relative ml-[24px] border-l border-slate-200 py-1 pl-4 dark:border-white/10">
                              {item.submenu?.map((submenuItem) => (
                                <button
                                  key={submenuItem.path}
                                  type="button"
                                  tabIndex={expanded ? 0 : -1}
                                  aria-current={location.pathname === submenuItem.path ? "page" : undefined}
                                  onClick={() => goToPath(submenuItem.path)}
                                  className={`block w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                                    location.pathname === submenuItem.path
                                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200"
                                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                                  }`}
                                >
                                  {submenuItem.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-950 dark:text-white">{currentTitle}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Διαδρομή: {location.pathname}</p>
          </div>

          <section className="grid gap-4 md:grid-cols-3">
            {[
              ["Συνεδρία", "Ενεργή"],
              ["Ρόλος", role],
              ["Γλώσσα", language === "el" ? "Ελληνικά" : "English"]
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border border-slate-200/80 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-white/80 transition-colors duration-300 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/20 dark:ring-white/5">
                <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-emerald-500 to-sky-500" />
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">{value}</p>
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}
