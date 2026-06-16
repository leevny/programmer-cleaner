export type GarbageType = 'NodeModules' | 'JavaBuild';

export interface GarbageItem {
  path: string;
  parent_name: string;
  garbage_type: GarbageType;
  size: number;
  size_formatted: string;
  selected?: boolean;
}
