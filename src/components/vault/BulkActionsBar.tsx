import React from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, FolderInput, Download, X, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BulkActionsBarProps {
  selectedCount: number;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onBulkMove: () => void;
  onBulkDownload: () => void;
  className?: string;
}

export const BulkActionsBar: React.FC<BulkActionsBarProps> = ({
  selectedCount,
  onSelectAll,
  onClearSelection,
  onBulkDelete,
  onBulkMove,
  onBulkDownload,
  className,
}) => {
  if (selectedCount === 0) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-2 bg-primary/5 border-b border-primary/20",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <CheckSquare className="h-4 w-4 text-primary" />
        <span className="font-medium text-sm">
          {selectedCount} selected
        </span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onSelectAll}
          className="text-xs"
        >
          Select All
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          className="text-xs"
        >
          <X className="h-3 w-3 mr-1" />
          Clear
        </Button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onBulkDownload}
        >
          <Download className="h-4 w-4 mr-1" />
          Download
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onBulkMove}
        >
          <FolderInput className="h-4 w-4 mr-1" />
          Move
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={onBulkDelete}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Delete
        </Button>
      </div>
    </div>
  );
};
