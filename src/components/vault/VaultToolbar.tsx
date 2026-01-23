import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  Upload,
  FolderPlus,
  Search,
  Filter,
  User,
  Grid3X3,
  List,
  FileText,
  CalendarIcon,
} from 'lucide-react';

interface VaultToolbarProps {
  onUpload: (files: File[]) => void;
  onCreateFolder: () => void;
  onSearch: (query: string) => void;
  onFaceSearch: () => void;
  searchQuery: string;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  dateFilter: { start?: Date; end?: Date };
  onDateFilterChange: (filter: { start?: Date; end?: Date }) => void;
  uploaderFilter: string | null;
  onUploaderFilterChange: (uploader: string | null) => void;
  uploaders: string[];
  selectedCount: number;
  onGenerateReport: () => void;
  isUploading?: boolean;
}

export const VaultToolbar: React.FC<VaultToolbarProps> = ({
  onUpload,
  onCreateFolder,
  onSearch,
  onFaceSearch,
  searchQuery,
  viewMode,
  onViewModeChange,
  dateFilter,
  onDateFilterChange,
  uploaderFilter,
  onUploaderFilterChange,
  uploaders,
  selectedCount,
  onGenerateReport,
  isUploading = false,
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onUpload(acceptedFiles);
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-b p-3 transition-colors',
        isDragActive && 'ring-2 ring-primary ring-inset'
      )}
      style={{
        background: isDragActive 
          ? 'rgba(255, 255, 255, 0.1)' 
          : 'rgba(255, 255, 255, 0.05)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <input {...getInputProps()} />

      {isDragActive && (
        <div 
          className="absolute inset-0 z-10 flex items-center justify-center backdrop-blur-sm"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <div 
            className="rounded-lg p-6 shadow-lg"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Upload 
              className="mx-auto mb-2 h-8 w-8" 
              style={{ stroke: 'rgba(255, 255, 255, 0.9)' }}
            />
            <p className="font-medium" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Drop files to upload</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {/* Upload Button */}
        <Button 
          onClick={open} 
          disabled={isUploading}
          className="font-heading font-medium transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <Upload className="mr-2 h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          {isUploading ? 'Uploading...' : 'Upload'}
        </Button>

        {/* New Folder */}
        <Button 
          variant="outline" 
          onClick={onCreateFolder}
          className="font-heading font-medium transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <FolderPlus className="mr-2 h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          New Folder
        </Button>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search 
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" 
            style={{ stroke: 'rgba(255, 255, 255, 0.5)' }}
          />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-9 font-sans"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          />
        </div>

        {/* Face Search */}
        <Button 
          variant="outline" 
          onClick={onFaceSearch}
          className="font-heading font-medium transition-all hover:scale-105"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            color: 'rgba(255, 255, 255, 0.9)',
          }}
        >
          <User className="mr-2 h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          Face Search
        </Button>

        {/* Date Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              size="icon"
              className="transition-all hover:scale-105"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              <CalendarIcon className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              selected={{
                from: dateFilter.start,
                to: dateFilter.end,
              }}
              onSelect={(range) => {
                onDateFilterChange({
                  start: range?.from,
                  end: range?.to,
                });
              }}
            />
            {(dateFilter.start || dateFilter.end) && (
              <div className="border-t p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDateFilterChange({})}
                  className="w-full font-heading font-medium"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'rgba(255, 255, 255, 0.9)',
                  }}
                >
                  Clear filter
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* Uploader Filter */}
        <Select
          value={uploaderFilter || 'all'}
          onValueChange={(value) => onUploaderFilterChange(value === 'all' ? null : value)}
        >
          <SelectTrigger 
            className="w-[140px] font-heading font-medium"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <Filter className="mr-2 h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
            <SelectValue placeholder="Uploader" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Uploaders</SelectItem>
            {uploaders.map((uploader) => (
              <SelectItem key={uploader} value={uploader}>
                {uploader}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* View Mode Toggle */}
        <div className="flex rounded-md" style={{ border: '1px solid rgba(255, 255, 255, 0.2)' }}>
          <Button
            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="rounded-r-none transition-all hover:scale-105"
            onClick={() => onViewModeChange('grid')}
            style={{
              background: viewMode === 'grid' 
                ? 'rgba(255, 255, 255, 0.1)' 
                : 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <Grid3X3 className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            className="rounded-l-none transition-all hover:scale-105"
            onClick={() => onViewModeChange('list')}
            style={{
              background: viewMode === 'list' 
                ? 'rgba(255, 255, 255, 0.1)' 
                : 'rgba(255, 255, 255, 0.05)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <List className="h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
          </Button>
        </div>

        {/* Generate Report Button */}
        {selectedCount > 0 && (
          <Button 
            onClick={onGenerateReport} 
            className="ml-auto font-heading font-medium transition-all hover:scale-105"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            <FileText className="mr-2 h-4 w-4" style={{ stroke: 'rgba(255, 255, 255, 0.9)' }} />
            Generate Report ({selectedCount})
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {(dateFilter.start || dateFilter.end || uploaderFilter) && (
        <div className="mt-2 flex items-center gap-2 text-sm" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          <span>Filters:</span>
          {dateFilter.start && (
            <span 
              className="rounded px-2 py-0.5"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              From: {format(dateFilter.start, 'MMM d, yyyy')}
            </span>
          )}
          {dateFilter.end && (
            <span 
              className="rounded px-2 py-0.5"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              To: {format(dateFilter.end, 'MMM d, yyyy')}
            </span>
          )}
          {uploaderFilter && (
            <span 
              className="rounded px-2 py-0.5"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'rgba(255, 255, 255, 0.9)',
              }}
            >
              Uploader: {uploaderFilter}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
