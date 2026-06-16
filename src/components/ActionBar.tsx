import { Trash2, Trash } from 'lucide-react';

interface ActionBarProps {
  selectedCount: number;
  onDelete: (mode: 'trash' | 'permanent') => void;
  deleting: boolean;
}

export function ActionBar({
  selectedCount,
  onDelete,
  deleting,
}: ActionBarProps) {
  return (
    <div className="h-[62px] bg-[#252A3A] border-t border-[#1E2130] px-7 flex items-center justify-end shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onDelete('trash')}
          disabled={selectedCount === 0 || deleting}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1E2130] border border-[#2A2E3F] text-[#C4C9D4] text-[13px] rounded-lg hover:bg-[#2A3045] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-4 h-4 text-[#8B93A7]" />
          删除到回收站
        </button>
        <button
          onClick={() => onDelete('permanent')}
          disabled={selectedCount === 0 || deleting}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#DC2626] text-white text-[13px] font-medium rounded-lg hover:bg-[#B91D1D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash className="w-4 h-4" />
          永久删除
        </button>
      </div>
    </div>
  );
}
