import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { ResultCard } from './components/ResultCard';
import { ActionBar } from './components/ActionBar';
import { GarbageItem } from './types';
import { invoke } from '@tauri-apps/api/core';
import { message, confirm } from '@tauri-apps/plugin-dialog';
import { Scan, ChevronDown, Info, CheckSquare, Square, SquareX } from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';
import { listen } from '@tauri-apps/api/event';

interface ScanProgress {
  current: number;
  total: number;
  found: number;
  size: number;
  size_formatted: string;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '';
  const GB = 1024 * 1024 * 1024;
  const MB = 1024 * 1024;
  if (bytes >= GB) return `${(bytes / GB).toFixed(2)} G`;
  return `${(bytes / MB).toFixed(2)} M`;
}

function App() {
  const [items, setItems] = useState<GarbageItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [, setSelectedPath] = useState<string | null>(null);
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedItems = useMemo(() => items.filter((i) => i.selected), [items]);

  const allSize = useMemo(() => {
    const sum = items.reduce((acc, item) => acc + item.size, 0);
    return formatSize(sum);
  }, [items]);

  const selectedSize = useMemo(() => {
    const sum = selectedItems.reduce((acc, item) => acc + item.size, 0);
    return formatSize(sum);
  }, [selectedItems]);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const doScan = useCallback(async (path: string) => {
    setScanning(true);
    setItems([]);
    setProgress({ current: 0, total: 1, found: 0, size: 0, size_formatted: '' });

    const unlisten = await listen<ScanProgress>('scan-progress', (event) => {
      setProgress(event.payload);
    });

    try {
      const newItems = await invoke('scan_path', { path });
      setItems((newItems as GarbageItem[]).map((i) => ({ ...i, selected: false })));
    } catch (e) {
      console.error('扫描失败:', e);
      await message(`扫描失败: ${e}`, { title: '错误' });
    } finally {
      unlisten();
      setScanning(false);
      setProgress(null);
    }
  }, []);

  const handleScanClick = async () => {
    if (scanning) {
      await invoke('stop_scan');
      return;
    }
    const confirmed = await confirm(
      '全盘扫描将扫描 D 盘，确定要执行吗？',
      { title: '确认全盘扫描', okLabel: '确定', cancelLabel: '取消' }
    );
    if (!confirmed) return;
    await doScan('D:\\');
  };

  const handleSelectDir = async () => {
    setDropdownOpen(false);
    if (scanning) return;
    const selected = await open({ directory: true, multiple: false });
    if (selected && typeof selected === 'string') {
      setSelectedPath(selected);
      await doScan(selected);
    }
  };

  const handleToggleItem = (item: GarbageItem) => {
    setItems((prev) =>
      prev.map((i) =>
        i.path === item.path ? { ...i, selected: !i.selected } : i
      )
    );
  };

  const handleSelectAll = () => {
    setItems((prev) => prev.map((i) => ({ ...i, selected: true })));
  };

  const handleDeselectAll = () => {
    setItems((prev) => prev.map((i) => ({ ...i, selected: false })));
  };

  const handleDelete = async (mode: 'trash' | 'permanent') => {
    const paths = selectedItems.map((i) => i.path);
    if (paths.length === 0) return;

    const confirmed = await confirm(
      `确定要${mode === 'trash' ? '删除到回收站' : '永久删除'} ${paths.length} 项吗？`,
      { title: '确认删除', okLabel: '确定', cancelLabel: '取消' }
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const errors = await invoke('delete_items', { paths, mode });
      if (Array.isArray(errors) && errors.length > 0) {
        await message(`部分删除失败:\n${errors.join('\n')}`, { title: '错误' });
      } else {
        await message('删除成功！', { title: '提示' });
      }
      setItems((prev) => prev.filter((i) => !i.selected));
    } catch (e) {
      await message(`删除失败: ${e}`, { title: '错误' });
    } finally {
      setDeleting(false);
    }
  };

  const pct = progress && progress.total > 0
    ? Math.round((progress.current / progress.total) * 100)
    : 0;

  return (
    <div className="flex flex-col h-screen bg-[#0F1115] text-[#E8ECF1]">
      {/* Header */}
      <header className="h-[127px] bg-[#252A3A] px-6 flex items-center justify-between shrink-0">
        <img src="/logo.png" alt="Programmer Cleaner" className="h-[101px] w-auto object-contain" />
        <div className="relative" ref={dropdownRef}>
          <div className="flex items-stretch">
            <button
              onClick={handleScanClick}
              className="flex items-center gap-2 px-5 h-10 bg-[#5B8DEE] hover:bg-[#4A7DD9] text-white text-sm font-medium rounded-l-lg transition-colors disabled:opacity-50"
            >
              {scanning ? <SquareX className="w-4 h-4" /> : <Scan className="w-4 h-4" />}
              <span>{scanning ? '停止扫描' : '全盘扫描'}</span>
            </button>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              disabled={scanning}
              className="flex items-center justify-center px-2.5 h-10 bg-[#5B8DEE] hover:bg-[#4A7DD9] text-white rounded-r-lg border-l border-[#4A7DD9] transition-colors disabled:opacity-50"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
          {dropdownOpen && !scanning && (
            <div className="absolute right-0 mt-2 w-40 bg-[#1E2130] border border-[#2A2E3F] rounded-lg shadow-lg overflow-hidden z-50">
              <button
                onClick={handleSelectDir}
                className="w-full text-left px-4 py-2.5 text-sm text-[#C4C9D4] hover:bg-[#252A3A] transition-colors"
              >
                指定目录
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Body */}
      <main className="flex-1 overflow-auto bg-[#1E2230] p-6 px-7">
        {scanning && items.length === 0 ? (
          <div className="space-y-4">
            {/* Progress Area */}
            <div className="space-y-1.5">
              <div className="h-1 w-full bg-[#2A3045] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5B8DEE] transition-all duration-300 rounded-full"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="text-[11px] text-[#6B7280]">
                {pct}% · 已发现 {progress?.found ?? 0} 项{progress?.size_formatted ? `，共 ${progress.size_formatted}` : ''}
              </div>
            </div>

            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin w-10 h-10 border-4 border-[#5B8DEE] border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-[#8B93A7]">正在扫描...</p>
              </div>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-[#4B5163]">
              <p className="text-lg mb-2">选择目录开始扫描</p>
              <p className="text-sm">发现 node_modules 和 Java 构建产物</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Progress Area */}
            {scanning && (
              <div className="space-y-1.5">
                <div className="h-1 w-full bg-[#2A3045] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5B8DEE] transition-all duration-300 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#6B7280]">
                  {pct}% · 已发现 {progress?.found ?? 0} 项{progress?.size_formatted ? `，共 ${progress.size_formatted}` : ''}
                </div>
              </div>
            )}

            {/* Summary Banner */}
            <div className="flex items-center gap-3 bg-[#1A2A4A] border border-[#1E2A4A] rounded-xl px-[18px] py-3.5 text-sm">
              <Info className="w-4 h-4 text-[#5B8DEE] shrink-0" />
              <span className="text-[#8BACE0]">
                共检测出 <span className="font-bold">{items.length}</span> 项垃圾，总计 <span className="font-bold">{allSize}</span>
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#8B93A7]">
                已选择 <span className="font-semibold text-[#E8ECF1]">{selectedItems.length}</span> 项
                {selectedSize && (
                  <span className="text-[#6B7280]"> · 共 <span className="font-semibold text-[#E8ECF1]">{selectedSize}</span></span>
                )}
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleSelectAll}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#8B93A7] bg-[#1E2130] rounded-md hover:bg-[#252A3A] hover:text-[#C4C9D4] transition-colors"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  全选
                </button>
                <button
                  onClick={handleDeselectAll}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#8B93A7] bg-[#1E2130] rounded-md hover:bg-[#252A3A] hover:text-[#C4C9D4] transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                  取消全选
                </button>
              </div>
            </div>

            {/* Results List */}
            <div className="grid gap-2.5">
              {items.map((item) => (
                <ResultCard
                  key={item.path}
                  item={item}
                  onToggle={handleToggleItem}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Action Bar */}
      <ActionBar
        selectedCount={selectedItems.length}
        onDelete={handleDelete}
        deleting={deleting}
      />
    </div>
  );
}

export default App
