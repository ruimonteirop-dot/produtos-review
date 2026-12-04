import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LogoMark, EASE } from "./Base";
import { scrollToId } from "../SmoothScroll";
import { ThemeToggle } from "./ThemeToggle";
import { Link, useLocation } from "react-router-dom";
import { langFromPath, savePref, stripLang, withLang, t } from "../../lib/i18n";

const LangSwitch = () => {
  const { pathname } = useLocation();
  const cur = langFromPath(pathname);
  const base = stripLang(pathname);
  return (
    <div data-testid="lang-switch" role="group" aria-label={t(cur).langLabel} className="flex items-center rounded-full border border-[var(--line)] p-0.5 text-xs font-medium">
      {["pt", "es"].map((l) => (
        <Link key={l} to={withLang(base, l)} hrefLang={l} onClick={() => savePref(l)} aria-current={cur === l ? "true" : undefined}
          className={`rounded-full px-2.5 py-1 uppercase transition-colors ${cur === l ? "bg-[var(--ink)] text-[var(--on-ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
          {l}
        </Link>
      ))}
    </div>
  );
};

export const Header = () => {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  const T = t(lang);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
      data-testid="header-navigation"
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-500 ${scrolled ? "glass border-b border-[var(--line)]" : "bg-transparent border-b border-transparent"}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 h-16 flex items-center justify-between">
        <a href={withLang("/", lang)} data-testid="header-logo" className="flex items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-lg tracking-tight">Myg Reviews</span>
        </a>
        <nav className="hidden md:flex items-center gap-8">
          {T.nav.map(([id, label]) => (
            <button key={id} data-testid={`nav-${id}`} onClick={() => scrollToId(id)} className="text-sm text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
              {label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch />
          <ThemeToggle />
          <button data-testid="header-cta" onClick={() => scrollToId("destaque")} className="hidden sm:inline-block text-sm font-medium rounded-full border border-[var(--ink)] px-4 py-1.5 hover:bg-[var(--ink)] hover:text-[var(--on-ink)] transition-colors">
            {T.latest}
          </button>
        </div>
      </div>
    </motion.header>
  );
};
