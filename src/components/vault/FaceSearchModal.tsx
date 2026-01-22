import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Upload, User, FileImage, X } from 'lucide-react';
import { faceSearch } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import type { FaceSearchResult } from '@/lib/types';

interface FaceSearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResultClick?: (result: FaceSearchResult) => void;
}

export const FaceSearchModal: React.FC<FaceSearchModalProps> = ({
  open,
  onOpenChange,
  onResultClick,
}) => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<FaceSearchResult[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults([]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'] },
    multiple: false,
  });

  const handleSearch = async () => {
    if (!selectedImage) return;

    setIsSearching(true);
    try {
      const response = await faceSearch(selectedImage);
      setResults(response.results);
      if (response.results.length === 0) {
        toast({ title: 'No matches found', description: 'No faces matching the uploaded image were found.' });
      }
    } catch (error) {
      toast({ title: 'Search failed', description: 'Failed to perform face search. Please try again.', variant: 'destructive' });
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResults([]);
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      handleClear();
    }
    onOpenChange(open);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Face Search
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Upload Section */}
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Upload a photo to find matching faces in your vault.
            </p>

            {!selectedImage ? (
              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                  isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="mx-auto mb-2 h-10 w-10 text-muted-foreground" />
                <p className="text-sm font-medium">
                  {isDragActive ? 'Drop the image here' : 'Drag & drop an image'}
                </p>
                <p className="text-xs text-muted-foreground">or click to select</p>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={previewUrl!}
                  alt="Selected"
                  className="h-48 w-full rounded-lg border object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute right-2 top-2 h-7 w-7"
                  onClick={handleClear}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <Button
              onClick={handleSearch}
              disabled={!selectedImage || isSearching}
              className="w-full"
            >
              {isSearching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSearching ? 'Searching...' : 'Search Faces'}
            </Button>
          </div>

          {/* Results Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Results</p>
              {results.length > 0 && (
                <Badge variant="secondary">{results.length} matches</Badge>
              )}
            </div>

            <ScrollArea className="h-64 rounded-lg border">
              {results.length === 0 ? (
                <div className="flex h-full items-center justify-center p-4">
                  <p className="text-center text-sm text-muted-foreground">
                    {isSearching ? 'Searching...' : 'Upload an image to search'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 p-2">
                  {results.map((result) => (
                    <Card
                      key={result.file_id}
                      className="cursor-pointer p-3 transition-colors hover:bg-muted/50"
                      onClick={() => onResultClick?.(result)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded bg-muted">
                          <FileImage className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="truncate text-sm font-medium">{result.filename}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {result.folder_path}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {(result.distance_score * 100).toFixed(0)}% match
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(result.size_bytes)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
