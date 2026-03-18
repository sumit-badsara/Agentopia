import { useState, useEffect } from 'react';
import { X, Folder, ArrowLeft, Check } from 'lucide-react';

interface DirEntry {
  name: string;
  path: string;
}

interface BrowseResult {
  current: string;
  parent: string;
  dirs: DirEntry[];
}

interface FolderPickerProps {
  onSelect: (path: string) => void;
  onCancel: () => void;
}

export function FolderPicker({ onSelect, onCancel }: FolderPickerProps) {
  const [current, setCurrent] = useState('');
  const [parent, setParent] = useState('');
  const [dirs, setDirs] = useState<DirEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [manualPath, setManualPath] = useState('');

  function browse(path?: string) {
    setLoading(true);
    const url = path ? `/api/browse?path=${encodeURIComponent(path)}` : '/api/browse';
    fetch(url)
      .then((r) => r.json())
      .then((data: BrowseResult) => {
        setCurrent(data.current);
        setParent(data.parent);
        setDirs(data.dirs);
        setManualPath(data.current);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    browse();
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onCancel} />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-surface border border-border-subtle rounded-xl max-w-[540px] w-full max-h-[70vh] flex flex-col shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
            <h2 className="text-base font-semibold text-text-primary">Select Working Directory</h2>
            <button
              onClick={onCancel}
              className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          {/* Path input */}
          <div className="px-6 pt-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={manualPath}
                onChange={(e) => setManualPath(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') browse(manualPath);
                }}
                className="flex-1 bg-muted border border-border-subtle rounded-md px-3 py-2 text-sm text-text-primary font-mono placeholder:text-text-muted/50 focus:border-blue-500 focus:outline-none"
                placeholder="/path/to/project"
              />
              <button
                onClick={() => browse(manualPath)}
                className="px-3 py-2 rounded-md bg-surface-elevated text-text-muted text-sm hover:text-text-primary transition-colors cursor-pointer"
              >
                Go
              </button>
            </div>
          </div>

          {/* Directory listing */}
          <div className="flex-1 overflow-y-auto px-6 py-3 min-h-0">
            {loading ? (
              <div className="text-text-muted text-sm text-center py-8">Loading...</div>
            ) : (
              <div className="space-y-0.5">
                {/* Up one level */}
                {current !== parent && (
                  <button
                    onClick={() => browse(parent)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-muted hover:bg-white/[0.05] hover:text-text-primary transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>..</span>
                  </button>
                )}

                {dirs.map((dir) => (
                  <button
                    key={dir.path}
                    onClick={() => browse(dir.path)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-text-primary hover:bg-white/[0.05] transition-colors cursor-pointer"
                  >
                    <Folder size={14} className="text-blue-400 shrink-0" />
                    <span className="truncate">{dir.name}</span>
                  </button>
                ))}

                {dirs.length === 0 && (
                  <p className="text-xs text-text-muted/50 text-center py-4">No subdirectories</p>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border-subtle">
            <span className="text-xs text-text-muted truncate max-w-[300px] font-mono">{current}</span>
            <div className="flex gap-2">
              <button
                onClick={onCancel}
                className="px-4 py-2 rounded-md border border-slate-600 text-text-muted text-sm font-medium hover:text-text-primary hover:border-slate-500 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => onSelect(current)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors duration-200 cursor-pointer"
              >
                <Check size={14} />
                Select
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
