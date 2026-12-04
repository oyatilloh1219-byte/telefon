import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { useState } from 'react';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';

export function AndroidCodeView() {
  const [selectedId, setSelectedId] = useState(ANDROID_PROJECT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    ANDROID_PROJECT_FILES.find((f) => f.id === selectedId) ??
    ANDROID_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.content], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4">
        <div className="px-2 pb-3 border-b border-slate-100">
          <h1 className="font-display text-lg font-bold text-slate-900">
            Android loyiha fayllari
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            com.example.ovozliyardamchi · {ANDROID_PROJECT_FILES.length} ta fayl
          </p>
        </div>

        <div className="mt-2 space-y-1">
          {ANDROID_PROJECT_FILES.map((file) => {
            const isSelected = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedId(file.id)}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl text-left flex items-center gap-3 transition-colors ${
                  isSelected
                    ? 'bg-teal-50 text-teal-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <FileCode2
                  className={`w-4 h-4 shrink-0 ${
                    isSelected ? 'text-teal-600' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-sm truncate">{file.title}</div>
                  <div className="text-[11px] font-mono text-slate-500 truncate">
                    {file.path}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-slate-900 truncate">
              {activeFile.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeFile.description}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-4 h-4 text-teal-600" />
                  <span>Nusxalandi</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Nusxa olish</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Yuklab olish</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-950 text-slate-100 p-5 overflow-x-auto max-h-[640px]">
          <pre className="text-xs sm:text-[13px] leading-relaxed font-mono">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
