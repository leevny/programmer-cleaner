import { FolderOpen } from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';

interface ScannerPanelProps {
  scanning: boolean;
  selectedPath: string | null;
  onPathSelect: (path: string) => void;
}

export function ScannerPanel({
  scanning,
  selectedPath,
  onPathSelect,
}: ScannerPanelProps) {
  const handleSelectPath = async () => {
    const selected = await open({
      directory: true,
      multiple: false,
    });
    if (selected && typeof selected === 'string') {
      onPathSelect(selected);
    }
  };

  return (
    <div className="w-[260px] bg-[#22273A] border-r border-[#1E2130] flex flex-col gap-5 p-5 shrink-0">
      <h2 className="text-sm font-semibold text-[#8B93A7]">扫描控制</h2>

      <div className="flex flex-col gap-3">
        {/* 选择目录按钮 */}
        <button
          onClick={handleSelectPath}
          disabled={scanning}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-[#2A3045] border border-[#2A2E3F] text-[#C4C9D4] text-sm rounded-lg hover:bg-[#323A52] transition-colors disabled:opacity-50"
        >
          <FolderOpen className="w-4 h-4 text-[#8B93A7]" />
          <span>选择目录</span>
        </button>

        {/* 路径显示 */}
        {selectedPath && (
          <div className="text-xs text-[#6B7280] bg-[#2A3045] p-2.5 rounded-md break-all font-mono">
            {selectedPath}
          </div>
        )}
      </div>
    </div>
  );
}
