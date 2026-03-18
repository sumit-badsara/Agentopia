import { useState, useRef, useEffect } from 'react';
import { Menu, BookOpen, Settings, Info } from 'lucide-react';

interface BurgerMenuProps {
  onTemplates: () => void;
  onSettings: () => void;
}

export function BurgerMenu({ onTemplates, onSettings }: BurgerMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const items = [
    { icon: BookOpen, label: 'Templates', onClick: onTemplates },
    { icon: Settings, label: 'Settings', onClick: onSettings },
    { icon: Info, label: 'About', onClick: () => {} },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 flex items-center justify-center rounded-md text-text-muted hover:bg-white/[0.08] hover:text-text-primary transition-all duration-150 cursor-pointer"
        aria-label="Menu"
      >
        <Menu size={20} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 min-w-[180px] bg-surface-elevated border border-slate-600 rounded-lg shadow-lg z-10 p-1">
          {items.map(({ icon: Icon, label, onClick }) => (
            <button
              key={label}
              onClick={() => { onClick(); setOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded text-sm text-text-primary hover:bg-white/[0.08] transition-colors duration-150 cursor-pointer"
            >
              <Icon size={16} className="text-text-muted" />
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
