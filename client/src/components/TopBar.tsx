import { SpawnDropdown } from './SpawnDropdown';
import { BurgerMenu } from './BurgerMenu';

interface TopBarProps {
  onScratch: () => void;
  onAgentTeam: () => void;
  onCustom: () => void;
  onTemplates: () => void;
  onSettings: () => void;
}

export function TopBar({ onScratch, onAgentTeam, onCustom, onTemplates, onSettings }: TopBarProps) {
  return (
    <header className="h-12 bg-surface border-b border-border-subtle flex items-center justify-between px-4 sticky top-0 z-20">
      <SpawnDropdown
        onScratch={onScratch}
        onAgentTeam={onAgentTeam}
        onCustom={onCustom}
      />
      <BurgerMenu
        onTemplates={onTemplates}
        onSettings={onSettings}
      />
    </header>
  );
}
