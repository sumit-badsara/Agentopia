import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Template } from '../types';

interface TemplateFormProps {
  template: Template;
  onBack: () => void;
  onLaunch: (prompt: string) => void;
}

export function TemplateForm({ template, onBack, onLaunch }: TemplateFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const v of template.variables) {
      initial[v.name] = v.default || '';
    }
    return initial;
  });

  function buildPrompt(): string {
    let prompt = template.prompt;

    for (const v of template.variables) {
      const val = values[v.name] || '';
      prompt = prompt.replace(new RegExp(`\\{\\{${v.name}\\}\\}`, 'g'), val);
    }

    // Simple {{#if var}}...{{/if}} handling
    prompt = prompt.replace(
      /\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g,
      (_match, varName, content) => {
        return values[varName]?.trim() ? content : '';
      },
    );

    return prompt.trim();
  }

  const canLaunch = template.variables
    .filter((v) => v.required)
    .every((v) => values[v.name]?.trim());

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-surface border border-border-subtle rounded-xl max-w-[480px] w-full max-h-[80vh] flex flex-col shadow-lg">
          {/* Header */}
          <div className="flex items-center gap-3 px-6 py-4 border-b border-border-subtle">
            <button
              onClick={onBack}
              className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <h2 className="text-base font-semibold text-text-primary">{template.name}</h2>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {template.variables.length === 0 ? (
              <p className="text-sm text-text-muted">This template has no variables. Ready to launch.</p>
            ) : (
              template.variables.map((v) => (
                <div key={v.name}>
                  <label className="block text-xs font-medium text-text-muted mb-1.5">
                    {v.label}
                    {v.required && <span className="text-red-400 ml-0.5">*</span>}
                  </label>
                  <input
                    type="text"
                    value={values[v.name] || ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [v.name]: e.target.value }))}
                    placeholder={v.placeholder}
                    className="w-full bg-muted border border-border-subtle rounded-md px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted/50 focus:border-blue-500 focus:outline-none transition-colors duration-200"
                  />
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border-subtle">
            <button
              onClick={onBack}
              className="px-4 py-2 rounded-md border border-slate-600 text-text-muted text-sm font-medium hover:text-text-primary hover:border-slate-500 hover:bg-white/[0.05] transition-all duration-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => onLaunch(buildPrompt())}
              disabled={!canLaunch}
              className="px-4 py-2 rounded-md bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer"
            >
              Launch
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
