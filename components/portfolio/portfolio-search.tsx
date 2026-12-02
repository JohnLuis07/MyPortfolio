"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

type Entry = { title: string; detail: string; keywords: string; href: string; repo?: string };

export default function PortfolioSearch({ entries, onProject }: { entries: Entry[]; onProject: (repo: string, trigger: HTMLButtonElement | null) => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const matches = entries.filter(entry =>
    `${entry.title} ${entry.detail} ${entry.keywords}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return <>
    <button ref={trigger} type="button" className="finder-trigger" aria-label="Search portfolio" onClick={() => dialog.current?.showModal()}>
      <Search size={18}/><span>Search</span>
    </button>
    <dialog ref={dialog} className="portfolio-finder" aria-labelledby="finder-heading" onClose={() => setQuery("")}>
      <div className="finder-title"><h2 id="finder-heading">Search portfolio</h2><button aria-label="Close search" onClick={() => dialog.current?.close()}><X size={20}/></button></div>
      <label><Search size={20}/><input autoFocus type="search" aria-label="Search portfolio entries" placeholder="Try Android, projects, or warehouse" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <div className="finder-results">
        {matches.map(entry => <a key={entry.repo ?? entry.href} href={entry.href} onClick={event => {
          dialog.current?.close();
          if (entry.repo) {
            event.preventDefault();
            onProject(entry.repo, trigger.current);
            return;
          }
          const target = document.getElementById(entry.href.slice(1));
          if (target && target.tabIndex < 0) target.setAttribute("tabindex", "-1");
          target?.focus({ preventScroll: true });
        }}><strong>{entry.title}</strong><small>{entry.detail}</small></a>)}
        {matches.length === 0 && <p role="status">No matches. Try a section name or technology.</p>}
      </div>
    </dialog>
  </>;
}
