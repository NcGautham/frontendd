import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Upload, Check, X, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UploadingFile } from '@/hooks/useFileUpload';

interface UploadProgressPanelProps {
  files: UploadingFile[];
  isVisible: boolean;
  onClear: () => void;
  onClearAll: () => void;
}

export const UploadProgressPanel: React.FC<UploadProgressPanelProps> = ({
  files,
  isVisible,
  onClear,
  onClearAll,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  if (!isVisible || files.length === 0) return null;

  const completedCount = files.filter(f => f.status === 'complete').length;
  const errorCount = files.filter(f => f.status === 'error').length;
  const uploadingCount = files.filter(f => f.status === 'uploading' || f.status === 'pending').length;
  const totalProgress = files.reduce((acc, f) => acc + f.progress, 0) / files.length;

  const isAllComplete = uploadingCount === 0;
  const hasErrors = errorCount > 0;

  return (
    <Card className="fixed bottom-4 right-4 z-50 w-96 shadow-lg overflow-hidden">
      {/* Header */}
      <div 
        className={cn(
          "flex items-center justify-between p-3 cursor-pointer transition-colors",
          isAllComplete && !hasErrors && "bg-green-500/10",
          hasErrors && "bg-destructive/10"
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          {isAllComplete && !hasErrors ? (
            <Check className="h-5 w-5 text-green-500" />
          ) : hasErrors ? (
            <AlertCircle className="h-5 w-5 text-destructive" />
          ) : (
            <Upload className="h-5 w-5 text-primary animate-pulse" />
          )}
          <div>
            <span className="font-medium">
              {isAllComplete 
                ? hasErrors 
                  ? `Upload completed with ${errorCount} error(s)` 
                  : 'Upload complete'
                : 'Uploading files...'}
            </span>
            <span className="ml-2 text-sm text-muted-foreground">
              {completedCount}/{files.length}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {isAllComplete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onClearAll();
              }}
            >
              Dismiss
            </Button>
          )}
          {isExpanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {!isAllComplete && (
        <Progress value={totalProgress} className="h-1 rounded-none" />
      )}

      {/* File List */}
      {isExpanded && (
        <ScrollArea className="max-h-64">
          <div className="p-3 space-y-2">
            {files.map((file) => (
              <div 
                key={file.id} 
                className={cn(
                  "flex items-center gap-3 p-2 rounded-md text-sm",
                  file.status === 'error' && "bg-destructive/5"
                )}
              >
                {/* Status Icon */}
                <div className="flex-shrink-0">
                  {file.status === 'complete' ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : file.status === 'error' ? (
                    <X className="h-4 w-4 text-destructive" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{file.name}</p>
                  {file.status === 'error' && file.error && (
                    <p className="text-xs text-destructive truncate">{file.error}</p>
                  )}
                </div>

                {/* Progress */}
                {file.status !== 'complete' && file.status !== 'error' && (
                  <span className="flex-shrink-0 text-xs text-muted-foreground w-12 text-right">
                    {file.progress}%
                  </span>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </Card>
  );
};
