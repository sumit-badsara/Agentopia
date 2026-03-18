import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Template } from '../types';
import { TemplateForm } from './TemplateForm';

interface TemplateBrowserProps {
  onClose: () => void;
  onLaunch: (prompt: string, title: string, workloadType: string, templateId: string) => void;
}

export function TemplateBrowser({ onClose, onLaunch }: TemplateBrowserProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((data) => {
        setTemplates(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (selected) setSelected(null);
        else onClose();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose, selected]);

  if (selected) {
    return (
      <TemplateForm
        template={selected}
        onBack={() => setSelected(null)}
        onLaunch={(prompt) => {
          onLaunch(prompt, selected.name, selected.type, selected.id);
          onClose();
        }}
      />
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-surface border border-border-subtle rounded-xl max-w-[640px] w-full max-h-[80vh] flex flex-col shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
            <h2 className="text-base font-semibold text-text-primary">Templates</h2>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="text-text-muted text-sm text-center py-8">Loading templates...</div>
            ) : templates.length === 0 ? (
              <div className="text-text-muted text-sm text-center py-8">No templates found</div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelected(t)}
                    className="text-left bg-muted border border-border-subtle rounded-lg p-4 hover:border-blue-500 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <h3 className="text-sm font-medium text-text-primary">{t.name}</h3>
                      <span className="px-1.5 py-0.5 rounded bg-surface-elevated text-[10px] uppercase tracking-wider text-text-muted font-medium">
                        {t.type}
                      </span>
                    </div>
                    {t.description && (
                      <p className="mt-1.5 text-xs text-text-muted line-clamp-2">{t.description}</p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
