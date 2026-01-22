import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { Upload, Check, X } from 'lucide-react';

interface UploadFile {
  name: string;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
}

interface UploadProgressProps {
  files: UploadFile[];
  isVisible: boolean;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({ files, isVisible }) => {
  if (!isVisible || files.length === 0) return null;

  const completedCount = files.filter(f => f.status === 'complete').length;
  const totalProgress = files.reduce((acc, f) => acc + f.progress, 0) / files.length;

  return (
    <Card className="fixed bottom-4 right-4 z-50 w-80 p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-primary" />
          <span className="font-medium">Uploading Files</span>
        </div>
        <span className="text-sm text-muted-foreground">
          {completedCount}/{files.length}
        </span>
      </div>

      <Progress value={totalProgress} className="mb-3" />

      <div className="max-h-32 space-y-2 overflow-auto">
        {files.slice(0, 5).map((file, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            {file.status === 'complete' ? (
              <Check className="h-3 w-3 text-green-500" />
            ) : file.status === 'error' ? (
              <X className="h-3 w-3 text-destructive" />
            ) : (
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            )}
            <span className="flex-1 truncate">{file.name}</span>
            <span className="text-muted-foreground">{file.progress}%</span>
          </div>
        ))}
        {files.length > 5 && (
          <p className="text-center text-xs text-muted-foreground">
            +{files.length - 5} more files
          </p>
        )}
      </div>
    </Card>
  );
};
