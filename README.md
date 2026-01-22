# Campus Media Vault + Document Vault

A full-featured React + Vite + TypeScript application for managing campus media files with AI-powered report generation, document management, and advanced file operations.

## ✨ Features

### Data Vault (`/vault`)

#### File Management
- **Drag & Drop Upload**: Drag files anywhere to upload with real-time progress indicators
- **Bulk Upload**: Upload multiple files simultaneously with per-file progress tracking
- **File Grid/List View**: Toggle between grid and list views with thumbnail previews
- **Multi-Select**: Select multiple files for bulk operations
- **Drag & Drop File Moving**: Drag files onto folders to move them instantly
- **Bulk Actions**: Delete, move, or download multiple selected files at once

#### Folder Management
- **Hierarchical Folder Tree**: Expand/collapse folders with visual hierarchy
- **Droppable Folders**: Drop files onto folders in the tree to move them
- **Create Subfolders**: Create folders at any level in the hierarchy

#### Search & Filter
- **Text Search**: Search files by name and content
- **Face Search**: Upload an image to find matching faces across all media using AI
- **Date Range Filter**: Filter files by upload date
- **Uploader Filter**: Filter by who uploaded the file

#### File Actions
- **Preview**: Full preview modal with file details
- **Download**: Direct file downloads (single or bulk)
- **Move**: Move files between folders
- **Delete**: Delete files with confirmation
- **Save to Documents**: Copy reports to the document vault

#### AI Report Generation
- **Smart Reports**: Generate reports from selected files using AI prompts
- **Canvas Editor**: Fabric.js-based editor for customizing report layouts
- **Export Options**: Export to PDF, DOCX, or TXT formats

### Document Vault (`/documents`)
- **Document List**: Sortable table view with search
- **Document Preview**: Full preview with metadata
- **AI Q&A**: Chat-based document querying with RAG and source highlighting

### Upload Progress
- **Real-time Progress**: See upload progress for each file
- **Status Indicators**: Visual indicators for pending, uploading, complete, and error states
- **Collapsible Panel**: Minimize the upload panel while uploads continue
- **Error Handling**: Clear error messages for failed uploads

### Authentication
- Google OAuth via Supabase
- Protected routes for authenticated users only

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + Vite |
| Language | TypeScript |
| Styling | TailwindCSS |
| UI Components | shadcn/ui |
| Routing | React Router DOM |
| State Management | TanStack Query |
| Canvas Editor | Fabric.js |
| File Handling | react-dropzone |
| Auth | Supabase (Google OAuth) |
| API Client | Custom fetch wrapper with XHR progress |

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/              # App header, navigation
│   ├── ui/                  # shadcn/ui components
│   └── vault/               # Vault-specific components
│       ├── BulkActionsBar.tsx       # Multi-select actions toolbar
│       ├── BulkDeleteModal.tsx      # Bulk delete confirmation
│       ├── BulkMoveModal.tsx        # Bulk move folder picker
│       ├── CanvasEditor.tsx         # Fabric.js report editor
│       ├── DeleteConfirmModal.tsx   # Single file delete confirm
│       ├── DraggableFileCard.tsx    # Draggable file grid item
│       ├── DropZoneOverlay.tsx      # Full-page drop indicator
│       ├── DroppableFolderItem.tsx  # Folder tree item with drop
│       ├── FaceSearchModal.tsx      # Face search interface
│       ├── FileGrid.tsx             # Grid/list file display
│       ├── FilePreviewModal.tsx     # File preview with actions
│       ├── FolderTree.tsx           # Sidebar folder navigation
│       ├── MoveFileModal.tsx        # Single file move picker
│       ├── UploadProgress.tsx       # Legacy upload progress
│       ├── UploadProgressPanel.tsx  # Enhanced progress panel
│       └── VaultToolbar.tsx         # Top toolbar with actions
├── contexts/
│   └── AuthContext.tsx      # Supabase auth context
├── hooks/
│   ├── useCanvasEditor.ts   # Fabric.js canvas logic
│   ├── useFileUpload.ts     # Upload with XHR progress
│   ├── useVaultData.ts      # API data fetching/mutations
│   └── useVaultState.ts     # UI state management
├── lib/
│   ├── api.ts               # Centralized API client (13 endpoints)
│   ├── types.ts             # TypeScript types
│   └── utils.ts             # Utility functions
└── pages/
    ├── Dashboard.tsx        # Main dashboard
    ├── DocumentsPage.tsx    # Document vault
    ├── Landing.tsx          # Public landing page
    ├── SettingsPage.tsx     # Settings with API URL override
    └── VaultPage.tsx        # Data vault main page
```

## 🔧 Environment Variables

```env
VITE_API_URL=https://api.example.com  # Your backend API URL
VITE_SUPABASE_URL=<auto-configured>   # Supabase project URL
VITE_SUPABASE_PUBLISHABLE_KEY=<auto-configured>  # Supabase anon key
```

## 🚀 Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test
```

## 🔌 API Integration

All API calls are centralized in `src/lib/api.ts`. The API client:
- Uses `VITE_API_URL` as the base URL (with optional localStorage override)
- Automatically attaches Supabase access tokens for authentication
- Uses XMLHttpRequest for uploads to enable progress tracking
- Provides typed responses for all endpoints

See [INTEGRATION.md](./INTEGRATION.md) for the complete API contract.

### Backend Endpoints (13 total)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | File uploads with multipart/form-data |
| GET | `/api/folder` | Get folder contents |
| POST | `/api/create-folder` | Create new folder |
| POST | `/api/face-search` | AI face recognition search |
| GET | `/api/search` | Text search files |
| POST | `/api/generate-report` | AI report generation |
| POST | `/api/save-document` | Save report to documents |
| GET | `/api/documents` | List all documents |
| POST | `/api/documents/query` | AI document Q&A |
| GET | `/api/file/:id/download` | Download file |
| DELETE | `/api/file/:id` | Delete file |
| POST | `/api/file/:id/move` | Move file to folder |
| GET | `/api/health` | Health check |

## 🎨 UI Features

### Drag & Drop
- **File Upload**: Drop files anywhere on the vault page
- **File Moving**: Drag files onto folders to move them
- **Visual Feedback**: Clear overlay indicators during drag operations

### Bulk Operations
- **Select Multiple**: Click checkboxes to select files
- **Select All**: Quick select all files in current folder
- **Bulk Actions Bar**: Appears when files are selected with Delete, Move, Download options

### Upload Progress
- **Per-file Progress**: Individual progress bars for each file
- **Overall Progress**: Combined progress indicator
- **Expandable Panel**: Minimize while uploads continue
- **Auto-dismiss**: Panel auto-hides after successful uploads

## 📦 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy

### Manual Build

```bash
npm run build
# Deploy contents of `dist/` folder to your hosting provider
```

## 🔧 Development Notes

### Mock Data
The application includes fallback mock data for development when the API is unavailable. This allows frontend development without a running backend.

### API URL Override
For testing different backend environments, use the Settings page to override the API URL (stored in localStorage).

### Canvas Editor
The canvas editor uses Fabric.js for rendering and editing report layouts. It supports:
- Text editing (double-click to edit)
- Element positioning with drag
- Multi-page navigation
- Export to PDF, DOCX, and TXT formats

### State Architecture
- **useVaultState**: UI-only state (selections, view mode, filters)
- **useVaultData**: API interactions and server state
- **useFileUpload**: Upload queue and progress tracking

## 📄 License

MIT
