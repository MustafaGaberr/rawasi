"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = { value: string; label: string };

export interface RawasiSelectProps {
  id?: string;
  name?: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  activeHighlight?: boolean;
  className?: string;
}

export function RawasiSelect({
  id,
  name,
  label,
  value,
  options,
  onChange,
  activeHighlight = false,
  className,
}: RawasiSelectProps) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-trigger`;
  const labelId = `${autoId}-label`;
  const listboxId = `${autoId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const [highlighted, setHighlighted] = useState(selectedIndex);

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function openMenu(initialIndex = selectedIndex) {
    setHighlighted(Math.max(0, Math.min(options.length - 1, initialIndex)));
    setOpen(true);
  }

  function closeMenu(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function commit(nextValue: string) {
    onChange(nextValue);
    closeMenu(true);
  }

  function onTriggerKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!options.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) openMenu(selectedIndex);
      else setHighlighted((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) openMenu(selectedIndex);
      else setHighlighted((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      if (!open) openMenu(0);
      else setHighlighted(0);
    } else if (e.key === "End") {
      e.preventDefault();
      if (!open) openMenu(options.length - 1);
      else setHighlighted(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) openMenu(selectedIndex);
      else if (options[highlighted]) commit(options[highlighted].value);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closeMenu(true);
    } else if (e.key === "Tab" && open) {
      setOpen(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className={className ? `rs-select ${className}` : "rs-select"}
      data-open={open}
      data-active={Boolean(activeHighlight && value)}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <span id={labelId} className="rs-select-label">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        id={triggerId}
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={open && highlighted >= 0 ? `${listboxId}-opt-${highlighted}` : undefined}
        className="rs-select-trigger"
        onClick={() => (open ? closeMenu(false) : openMenu(selectedIndex))}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="rs-select-value">{selectedOption?.label ?? ""}</span>
        <ChevronDown size={18} aria-hidden="true" className="rs-select-chevron" />
      </button>
      <ul
        id={listboxId}
        role="listbox"
        aria-labelledby={labelId}
        hidden={!open}
        className="rs-select-menu"
      >
        {options.map((opt, idx) => {
          const isSelected = opt.value === value;
          const isHighlighted = idx === highlighted;
          return (
            <li
              key={opt.value || `__all_${idx}`}
              id={`${listboxId}-opt-${idx}`}
              role="option"
              aria-selected={isSelected}
              data-highlighted={isHighlighted}
              onMouseEnter={() => setHighlighted(idx)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => commit(opt.value)}
            >
              <span>{opt.label}</span>
              {isSelected ? <Check size={16} aria-hidden="true" className="rs-select-check" /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
