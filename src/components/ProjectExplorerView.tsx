import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import { AndroidProjectFile, ProjectFileCategory } from '../types/app';
import { triggerTextDownload } from '../utils/zipBuilder';

interface ProjectExplorerViewProps {
  files: AndroidProjectFile[];
  onNotify: (msg: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | ProjectFileCategory; label: string }> = [
  { id: 'all', label: 'All Files' },
  { id: 'kotlin', label: 'Kotlin' },
  { id: 'compose', label: 'Compose UI' },
  { id: 'manifest', label: 'Manifest' },
  { id: 'resources', label: 'XML Resources' },
  { id: 'gradle', label: 'Gradle' },
  { id: 'tests', label: 'Unit Tests' },
  { id: 'docs', label: 'Docs' },
];

export function ProjectExplorerView({
  files,
  onNotify,
}: ProjectExplorerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ProjectFileCategory>('all');
  const [selectedPath, setSelectedPath] = useState<string>(
    'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/VolumeAccessibilityService.kt'
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files.filter((file) => {
      const matchesCategory = activeCategory === 'all' || file.category === activeCategory;
      const matchesQuery =
        q.length === 0 ||
        file.name.toLowerCase().includes(q) ||
        file.path.toLowerCase().includes(q) ||
        file.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [files, activeCategory, searchQuery]);

  const activeFile = useMemo(() => {
    return (
      filteredFiles.find((f) => f.path === selectedPath) ??
      filteredFiles[0] ??
      files.find((f) => f.path === selectedPath) ??
      files[0]
    );
  }, [filteredFiles, files, selectedPath]);

  const codeLines = useMemo(() => activeFile.content.replace(/\n$/, '').split('\n'), [activeFile]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      onNotify(`Copied ${activeFile.name} to clipboard.`);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      onNotify('Clipboard unavailable in this browser context.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          Android Studio Project
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Browse, copy, or export all <span className="tabular-nums font-semibold">{files.length}</span>{' '}
          source files for <span className="font-mono text-xs text-slate-800">com.volumepowerpro.app</span>.
          Dashboard defaults are injected directly into{' '}
          <span className="font-mono text-xs text-slate-800">AppSettings.kt</span>.
        </p>
      </div>

      {/* Category filter + search */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          role="tablist"
          aria-label="Filter project files by category"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter files (e.g. Accessibility)"
            aria-label="Search Android project files"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
          />
        </div>
      </div>

      {/* Main split pane: File list | Code viewer */}
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-12">
        {/* File Explorer Column */}
        <div className="border-b border-slate-200 lg:col-span-4 lg:border-b-0 lg:border-r xl:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <FolderOpen className="h-3.5 w-3.5 text-slate-500" />
              <span>VolumePowerPro/</span>
            </span>
            <span className="tabular-nums text-slate-400">{filteredFiles.length}</span>
          </div>

          <div className="thin-scroll max-h-[320px] overflow-y-auto lg:max-h-[640px]">
            {filteredFiles.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-xs font-medium text-slate-700">No matching files</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-2 text-xs font-semibold text-[#0F766E] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredFiles.map((file) => {
                  const isActive = activeFile.path === file.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E] ${
                        isActive ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <FileCode2
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#0F766E]' : 'text-slate-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`truncate font-mono text-xs font-medium ${
                            isActive ? 'text-[#0F766E]' : 'text-slate-900'
                          }`}
                        >
                          {file.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {file.path.replace('VolumePowerPro/', '')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Code Viewer Column */}
        <div className="flex min-w-0 flex-col lg:col-span-8 xl:col-span-9">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-semibold text-slate-900">
                {activeFile.path}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{activeFile.description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerTextDownload(activeFile.name, activeFile.content);
                  onNotify(`Downloaded ${activeFile.name}.`);
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>File</span>
              </button>
            </div>
          </div>

          <div className="thin-scroll max-h-[600px] overflow-auto bg-[#0F172A] p-4 font-mono text-[12px] leading-relaxed text-slate-100">
            <table className="w-full border-collapse">
              <tbody>
                {codeLines.map((line, index) => (
                  <tr key={index} className="hover:bg-white/5">
                    <td className="w-10 select-none pr-4 text-right align-top tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre text-slate-100">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
