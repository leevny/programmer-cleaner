import { GarbageItem } from '../types';
import { HardDrive, Database } from 'lucide-react';
import { cn } from '../lib/cn';

interface ResultCardProps {
  item: GarbageItem;
  onToggle: (item: GarbageItem) => void;
}

export function ResultCard({ item, onToggle }: ResultCardProps) {
  const getTypeIcon = () => {
    switch (item.garbage_type) {
      case 'NodeModules':
        return <HardDrive className="w-[18px] h-[18px] text-[#4ADE80]" />;
      case 'JavaBuild':
        return <Database className="w-[18px] h-[18px] text-[#FB923C]" />;
    }
  };

  const getTypeLabel = () => {
    switch (item.garbage_type) {
      case 'NodeModules':
        return 'node_modules';
      case 'JavaBuild':
        return 'Java Build';
    }
  };

  const getTypeTagBg = () => {
    switch (item.garbage_type) {
      case 'NodeModules':
        return 'bg-[#132B1F] text-[#4ADE80]';
      case 'JavaBuild':
        return 'bg-[#2A1F12] text-[#FB923C]';
    }
  };

  const getTypeIconBg = () => {
    switch (item.garbage_type) {
      case 'NodeModules':
        return 'bg-[#132B1F]';
      case 'JavaBuild':
        return 'bg-[#2A1F12]';
    }
  };

  return (
    <div className="flex items-center gap-3.5 px-[18px] py-4 bg-[#252A3A] border border-[#1E2130] rounded-xl hover:border-[#2A2E3F] transition-colors">
      {/* Checkbox */}
      <button
        onClick={() => onToggle(item)}
        className={cn(
          "shrink-0 w-[18px] h-[18px] rounded flex items-center justify-center transition-colors",
          item.selected
            ? "bg-[#5B8DEE]"
            : "bg-[#1E2130] border border-[#2A2E3F]"
        )}
      >
        {item.selected && (
          <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </button>

      {/* Type Icon */}
      <div className={cn("shrink-0 w-9 h-9 rounded-lg flex items-center justify-center", getTypeIconBg())}>
        {getTypeIcon()}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-medium text-[#E8ECF1]">{item.parent_name}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className={cn("text-[11px] px-2 py-0.5 rounded", getTypeTagBg())}>
            {getTypeLabel()}
          </span>
        </div>
        <div
          className="text-[11px] text-[#4B5163] truncate mt-1 font-mono"
          title={item.path}
        >
          {item.path}
        </div>
      </div>

      {/* Size */}
      <div className="shrink-0 text-lg font-semibold text-[#E8ECF1] ml-4">
        {item.size_formatted}
      </div>
    </div>
  );
}
