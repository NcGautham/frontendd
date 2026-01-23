import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCanvasEditor } from '@/hooks/useCanvasEditor';
import { 
  Type, 
  Square, 
  Trash2, 
  FileText, 
  FileType, 
  File, 
  ChevronLeft, 
  ChevronRight,
  Download
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { CanvasPayload } from '@/lib/types';

interface CanvasEditorProps {
  canvasPayload?: CanvasPayload | null;
  onExport?: (format: 'pdf' | 'docx' | 'txt') => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ canvasPayload }) => {
  const {
    initCanvas,
    isReady,
    loadPayload,
    addText,
    addRect,
    deleteSelected,
    exportToPDF,
    exportToDocx,
    exportToTxt,
    currentPage,
    totalPages,
    goToPage,
  } = useCanvasEditor({ canvasId: 'report-canvas', width: 280, height: 400 });

  useEffect(() => {
    const cleanup = initCanvas();
    return () => {
      if (cleanup) cleanup();
    };
  }, [initCanvas]);

  useEffect(() => {
    if (isReady && canvasPayload) {
      loadPayload(canvasPayload);
    }
  }, [isReady, canvasPayload, loadPayload]);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Report Editor</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={!isReady}
              className="font-heading font-medium transition-all hover:scale-105"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              <Download className="mr-1 h-3 w-3" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={exportToPDF}>
              <FileText className="mr-2 h-4 w-4" />
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={exportToDocx}>
              <FileType className="mr-2 h-4 w-4" />
              Export as DOCX
            </DropdownMenuItem>
            <DropdownMenuItem onClick={exportToTxt}>
              <File className="mr-2 h-4 w-4" />
              Export as TXT
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Canvas Toolbar */}
      <div className="mb-2 flex gap-1">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={addText} 
          title="Add Text" 
          className="h-8 w-8 transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <Type className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={addRect} 
          title="Add Rectangle" 
          className="h-8 w-8 transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <Square className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
        </Button>
        <Separator orientation="vertical" className="mx-1 h-6 self-center" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={deleteSelected} 
          title="Delete Selected" 
          className="h-8 w-8 transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'rgba(255, 100, 100, 0.9)',
          }}
        >
          <Trash2 className="h-4 w-4" style={{ stroke: 'rgba(255, 100, 100, 0.9)' }} />
        </Button>
      </div>

      {/* Canvas */}
      <Card 
        className="flex-1 overflow-hidden p-2"
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div className="flex h-full items-center justify-center">
          <canvas id="report-canvas" className="rounded border shadow-sm" style={{ borderColor: 'rgba(255, 255, 255, 0.2)' }} />
        </div>
      </Card>

      {/* Page Navigation */}
      {totalPages > 1 && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 0}
            className="h-7 w-7 transition-all hover:scale-105"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <ChevronLeft className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          </Button>
          <span className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            Page {currentPage + 1} of {totalPages}
          </span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages - 1}
            className="h-7 w-7 transition-all hover:scale-105"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <ChevronRight className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          </Button>
        </div>
      )}

      {!canvasPayload && (
        <p className="mt-2 text-center text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>
          Select files and generate a report to see preview
        </p>
      )}
    </div>
  );
};
