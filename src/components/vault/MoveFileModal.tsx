import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Folder, ChevronRight, Check } from 'lucide-react';
import type { FileItem, FolderTreeNode } from '@/lib/types';

interface MoveFileModalProps {
  file: FileItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: FolderTreeNode[];
  onMove: (file: FileItem, destinationPath: string) => void;
}

export const MoveFileModal: React.FC<MoveFileModalProps> = ({
  file,
  open,
  onOpenChange,
  folders,
  onMove,
}) => {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  if (!file) return null;

  const toggleExpand = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const renderFolder = (folder: FolderTreeNode, depth: number = 0): React.ReactNode => {
    const isExpanded = expandedFolders.has(folder.path);
    const isSelected = selectedPath === folder.path;
    const isCurrentLocation = folder.path === file.path;
    const hasChildren = folder.children && folder.children.length > 0;

    return (
      <div key={folder.path}>
        <div
          className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-colors ${
            isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
          } ${isCurrentLocation ? 'opacity-50' : ''}`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => !isCurrentLocation && setSelectedPath(folder.path)}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpand(folder.path);
              }}
              className="p-0.5"
            >
              <ChevronRight
                className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              />
            </button>
          ) : (
            <div className="w-5" />
          )}
          <Folder className={`h-4 w-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
          <span className="flex-1 truncate text-sm">{folder.name}</span>
          {isSelected && <Check className="h-4 w-4 text-primary" />}
          {isCurrentLocation && (
            <span className="text-xs text-muted-foreground">(current)</span>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div>
            {folder.children!.map((child) => renderFolder(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const handleMove = () => {
    if (selectedPath && file) {
      onMove(file, selectedPath);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Move File</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Select destination folder for <span className="font-medium">{file.filename}</span>
          </p>

          <ScrollArea className="h-64 rounded-lg border p-2">
            {/* Root folder */}
            <div
              className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-colors ${
                selectedPath === '/' ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
              }`}
              onClick={() => setSelectedPath('/')}
            >
              <div className="w-5" />
              <Folder className={`h-4 w-4 ${selectedPath === '/' ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="flex-1 text-sm">Root</span>
              {selectedPath === '/' && <Check className="h-4 w-4 text-primary" />}
            </div>
            
            {folders.map((folder) => renderFolder(folder))}
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleMove} disabled={!selectedPath || selectedPath === file.path}>
            Move Here
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
