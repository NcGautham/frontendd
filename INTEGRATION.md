# INTEGRATION.md — Campus Media Vault Technical Specification

This document defines the complete feature set, API contract, and frontend implementation details for backend development.

## Table of Contents

1. [Frontend Features](#frontend-features)
2. [Environment Variables](#environment-variables)
3. [Authentication](#authentication)
4. [Endpoints](#endpoints)
   - [File Operations](#file-operations)
   - [Folder Operations](#folder-operations)
   - [Search Operations](#search-operations)
   - [Report Generation](#report-generation)
   - [Document Vault](#document-vault)
   - [System](#system)
5. [Types Reference](#types-reference)
6. [Frontend Architecture](#frontend-architecture)

---

## Frontend Features

### Data Vault (`/vault`)

#### File Upload & Management
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Drag & Drop Upload** | Drop files anywhere on the page to upload | `react-dropzone` with `DropZoneOverlay.tsx` |
| **Bulk Upload** | Upload multiple files simultaneously | `useFileUpload.ts` with XHR progress tracking |
| **Real-time Progress** | Per-file upload progress bars | `UploadProgressPanel.tsx` with percentage display |
| **Grid/List View** | Toggle between thumbnail grid and detailed list | `FileGrid.tsx` with view mode toggle |
| **File Preview** | Modal with full preview and metadata | `FilePreviewModal.tsx` |

#### Drag & Drop File Movement
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Draggable Files** | Files can be dragged to move between folders | `DraggableFileCard.tsx` with HTML5 drag API |
| **Droppable Folders** | Drop files onto folder tree items | `DroppableFolderItem.tsx` with visual feedback |
| **Instant Movement** | Files move immediately on drop | Calls `POST /api/file/:id/move` |

#### Multi-Select & Bulk Operations
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Multi-Select** | Checkbox selection on files | `useVaultState.ts` tracks selected IDs |
| **Select All** | One-click select all files in view | `BulkActionsBar.tsx` |
| **Bulk Delete** | Delete multiple files at once | `BulkDeleteModal.tsx` with confirmation |
| **Bulk Move** | Move multiple files to a folder | `BulkMoveModal.tsx` with folder picker |
| **Bulk Download** | Download selected files as zip | Client-side zip generation |

#### Folder Navigation
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Hierarchical Tree** | Expandable/collapsible folder tree | `FolderTree.tsx` with recursive nodes |
| **Create Folder** | Create subfolders at any level | Modal → `POST /api/create-folder` |
| **Breadcrumb Path** | Current path shown in toolbar | `VaultToolbar.tsx` |

#### Search & Filter
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Text Search** | Debounced search (3+ chars) | `GET /api/search` with 300ms debounce |
| **Face Search** | AI face recognition search | `FaceSearchModal.tsx` → `POST /api/face-search` |
| **Date Filter** | Filter by upload date range | `VaultToolbar.tsx` filters |
| **Uploader Filter** | Filter by who uploaded | Dropdown with unique uploaders |

#### AI Report Generation
| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Generate Report** | AI creates report from selected files | `POST /api/generate-report` |
| **Canvas Editor** | Fabric.js editor for layout editing | `CanvasEditor.tsx` + `useCanvasEditor.ts` |
| **Export PDF** | Export canvas to PDF | `jspdf` library |
| **Export DOCX** | Export canvas to Word document | `docx` library |
| **Export TXT** | Export text content only | Native text export |
| **Save to Documents** | Save report to Document Vault | `POST /api/save-document` |

### Document Vault (`/documents`)

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Document List** | Sortable table of all documents | `DocumentsPage.tsx` |
| **Document Preview** | Full preview modal | Reuses `FilePreviewModal.tsx` |
| **AI Q&A Chat** | RAG-based document querying | `POST /api/documents/query` |
| **Source Highlighting** | Shows relevant snippets in answers | Response includes `sources` array |

### Upload Progress System

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Upload Queue** | Queue multiple files for upload | `useFileUpload.ts` state management |
| **Per-File Progress** | Individual progress bars | XHR `onprogress` events |
| **Status States** | pending, uploading, complete, error | Visual indicators per file |
| **Collapsible Panel** | Minimize while uploads continue | `UploadProgressPanel.tsx` |
| **Auto-Dismiss** | Panel hides after completion | 3-second delay after all complete |
| **Error Handling** | Clear error messages per file | Retry option for failed uploads |

### Authentication

| Feature | Description | Implementation |
|---------|-------------|----------------|
| **Google OAuth** | Sign in with Google | Supabase Auth |
| **Protected Routes** | Redirect unauthenticated users | `ProtectedRoute.tsx` |
| **Session Persistence** | Token stored in Supabase session | Auto-refresh on expiry |
| **Auth Header** | All API calls include Bearer token | `api.ts` auto-attaches token |

---

## Environment Variables

```env
VITE_API_URL=https://api.example.com  # Backend base URL
VITE_SUPABASE_URL=<auto-configured>   # Supabase project URL
VITE_SUPABASE_PUBLISHABLE_KEY=<auto-configured>  # Supabase anon key
```

The frontend can override `VITE_API_URL` via localStorage (`api_url_override`) for testing.

---

## Authentication

All protected endpoints require:
```
Authorization: Bearer <supabase_access_token>
```

The frontend obtains this token from the Supabase auth session:
```typescript
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;
```

---

## Endpoints

### File Operations

#### 1. POST /api/upload
Upload one or more files to a folder. Uses `multipart/form-data` for file transfer.

**Request:**
```
Content-Type: multipart/form-data

files[]       - File[] - One or more files to upload
folder_path   - string - Destination folder path (e.g., "/events/2024")
uploader_id   - string - User ID of the uploader
```

**Response:** `200 OK`
```json
{
  "uploaded": [
    {
      "file_id": "abc123",
      "filename": "photo.jpg",
      "folder_path": "/events",
      "size_bytes": 2400000,
      "created_at": "2024-01-15T10:30:00Z",
      "uploader_id": "user123"
    }
  ]
}
```

**Notes:**
- The frontend uses XMLHttpRequest (not fetch) to enable upload progress tracking
- Each file should be uploaded individually when progress tracking is needed

---

#### 2. GET /api/file/:id/download
Download a file by ID.

**Response:** File stream with appropriate Content-Type header

**Headers:**
```
Content-Type: <mime-type>
Content-Disposition: attachment; filename="<filename>"
```

---

#### 3. DELETE /api/file/:id
Delete a file permanently.

**Response:** `200 OK`
```json
{
  "success": true
}
```

---

#### 4. POST /api/file/:id/move
Move a file to a different folder.

**Request:**
```json
{
  "destination_path": "/new-folder"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "new_path": "/new-folder/photo.jpg"
}
```

---

### Folder Operations

#### 5. GET /api/folder?path=<path>
Get the contents of a folder.

**Query Parameters:**
- `path` (required): Folder path (e.g., "/" for root, "/events/2024")

**Response:** `200 OK`
```json
{
  "path": "/events",
  "description": "Campus events folder",
  "items": [
    {
      "id": "file-abc",
      "filename": "photo.jpg",
      "type": "file",
      "uploader_id": "user1",
      "uploader_name": "John Doe",
      "size_bytes": 2400000,
      "created_at": "2024-01-15T10:30:00Z",
      "path": "/events",
      "thumbnail_url": "/api/file/file-abc/thumbnail"
    },
    {
      "id": "folder-xyz",
      "filename": "2024",
      "type": "folder",
      "uploader_id": "user1",
      "size_bytes": 0,
      "created_at": "2024-01-10T08:00:00Z",
      "path": "/events"
    }
  ]
}
```

---

#### 6. POST /api/create-folder
Create a new folder.

**Request:**
```json
{
  "folder_path": "/events/2024",
  "description": "2024 events",
  "creator_id": "user123"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "folder": {
    "folder_path": "/events/2024",
    "description": "2024 events",
    "created_at": "2024-01-15T10:30:00Z",
    "created_by": "user123"
  }
}
```

---

### Search Operations

#### 7. GET /api/search?query=<query>&folder=<folder>
Search files by text content or filename.

**Query Parameters:**
- `query` (required): Search query string
- `folder` (optional): Limit search to specific folder

**Response:** `200 OK`
```json
{
  "results": [
    {
      "id": "abc",
      "filename": "photo.jpg",
      "folder_path": "/events",
      "snippet": "...matching text context...",
      "uploader_id": "user1",
      "created_at": "2024-01-15T10:30:00Z",
      "size_bytes": 2400000
    }
  ]
}
```

---

#### 8. POST /api/face-search
Search for matching faces in uploaded images using AI/ML face recognition.

**Request:** `multipart/form-data`
```
image - File - Reference image containing a face
```

**Response:** `200 OK`
```json
{
  "results": [
    {
      "file_id": "abc",
      "filename": "photo.jpg",
      "folder_path": "/events",
      "uploader_id": "user1",
      "created_at": "2024-01-15T10:30:00Z",
      "size_bytes": 2400000,
      "distance_score": 0.12
    }
  ]
}
```

**Notes:**
- `distance_score` is the similarity score (lower = more similar)
- Results should be sorted by distance_score ascending

---

### Report Generation

#### 9. POST /api/generate-report
Generate an AI-powered report from selected files.

**Request:**
```json
{
  "selected_file_ids": ["id1", "id2", "id3"],
  "prompt": "Create a summary report of these campus events",
  "page_count": 1,
  "author_id": "user123",
  "save_to_documents": false
}
```

**Response:** `200 OK`
```json
{
  "report_id": "rpt123",
  "download_url": "/api/file/rpt123/download",
  "document_path": "/reports/summary.pdf",
  "canvas_payload": {
    "version": "1.0",
    "pages": [
      {
        "width": 800,
        "height": 600,
        "elements": [
          {
            "id": "elem1",
            "type": "text",
            "x": 50,
            "y": 50,
            "text": "Campus Events Summary",
            "fontSize": 24,
            "fontFamily": "Arial",
            "fill": "#000000"
          },
          {
            "id": "elem2",
            "type": "image",
            "x": 50,
            "y": 100,
            "width": 200,
            "height": 150,
            "src": "/api/file/id1/download"
          }
        ]
      }
    ]
  }
}
```

**Canvas Element Types:**
- `text`: Text element with fontSize, fontFamily, fill, text
- `image`: Image element with src, width, height
- `rect`: Rectangle with fill, stroke, strokeWidth
- `line`: Line with stroke, strokeWidth

---

#### 10. POST /api/save-document
Save a generated report to the document vault.

**Request:**
```json
{
  "report_id": "rpt123",
  "destination_folder_path": "/reports"
}
```

**Response:** `200 OK`
```json
{
  "document_id": "doc456",
  "path": "/reports/summary.pdf",
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

### Document Vault

#### 11. GET /api/documents
List all documents in the document vault.

**Response:** `200 OK`
```json
[
  {
    "document_id": "doc1",
    "filename": "report.pdf",
    "path": "/reports",
    "created_by": "user1",
    "created_at": "2024-01-15T10:30:00Z",
    "size_bytes": 5200000
  }
]
```

---

#### 12. POST /api/documents/query
Query documents using AI-powered RAG (Retrieval Augmented Generation).

**Request:**
```json
{
  "document_ids": ["doc1", "doc2"],
  "question": "What are the main topics discussed?",
  "user_id": "user123"
}
```

**Response:** `200 OK`
```json
{
  "answer": "The main topics discussed are...",
  "sources": [
    {
      "document_id": "doc1",
      "chunk_id": "chunk-abc",
      "score": 0.95,
      "text_snippet": "...relevant excerpt from the document..."
    }
  ]
}
```

---

### System

#### 13. GET /api/health
Health check endpoint.

**Response:** `200 OK`
```json
{
  "status": "ok"
}
```

---

## Types Reference

All TypeScript types are defined in `src/lib/types.ts`. Key types:

```typescript
interface FileItem {
  id: string;
  filename: string;
  type: 'file' | 'folder';
  uploader_id: string;
  uploader_name?: string;
  size_bytes: number;
  created_at: string;
  path: string;
  thumbnail_url?: string;
}

interface FolderInfo {
  path: string;
  description: string;
  items: FileItem[];
}

interface FaceSearchResult {
  file_id: string;
  filename: string;
  folder_path: string;
  uploader_id: string;
  created_at: string;
  size_bytes: number;
  distance_score: number;
}

interface CanvasPayload {
  version: string;
  pages: CanvasPage[];
}

interface CanvasPage {
  width: number;
  height: number;
  elements: CanvasElement[];
}

interface CanvasElement {
  id: string;
  type: 'text' | 'image' | 'rect' | 'line';
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fill?: string;
  src?: string;
  stroke?: string;
  strokeWidth?: number;
}
```

---

## Error Handling

All endpoints should return appropriate HTTP status codes:

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (invalid input) |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found |
| 500 | Internal Server Error |

Error response format:
```json
{
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

---

## Frontend Architecture

### State Management

```
┌─────────────────────────────────────────────────────────┐
│                      VaultPage.tsx                       │
│  (Orchestrates all vault functionality)                  │
└─────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ useVaultState │   │ useVaultData  │   │ useFileUpload │
│ (UI State)    │   │ (API State)   │   │ (Upload Queue)│
├───────────────┤   ├───────────────┤   ├───────────────┤
│ • selectedIds │   │ • files       │   │ • uploadQueue │
│ • viewMode    │   │ • folderTree  │   │ • progress    │
│ • searchQuery │   │ • loading     │   │ • uploadFile()│
│ • filters     │   │ • mutations   │   │ • cancelUpload│
└───────────────┘   └───────────────┘   └───────────────┘
```

### Component Hierarchy

```
VaultPage
├── VaultToolbar (search, filters, view toggle)
├── FolderTree
│   └── DroppableFolderItem (recursive, accepts drops)
├── FileGrid
│   └── DraggableFileCard (draggable file items)
├── BulkActionsBar (appears when files selected)
├── UploadProgressPanel (appears during uploads)
├── DropZoneOverlay (appears during drag-over)
└── Modals
    ├── FilePreviewModal
    ├── MoveFileModal / BulkMoveModal
    ├── DeleteConfirmModal / BulkDeleteModal
    ├── FaceSearchModal
    └── CanvasEditor (report generation)
```

### Key Files

| File | Purpose |
|------|---------|
| `src/lib/api.ts` | Centralized API client (13 endpoints) |
| `src/lib/types.ts` | TypeScript type definitions |
| `src/hooks/useVaultData.ts` | Data fetching & mutations |
| `src/hooks/useVaultState.ts` | UI state (selections, filters) |
| `src/hooks/useFileUpload.ts` | Upload queue with XHR progress |
| `src/hooks/useCanvasEditor.ts` | Fabric.js canvas logic |

---

## API Client Location

All API calls are implemented in `src/lib/api.ts`. The client:
- Automatically handles authentication headers
- Uses XMLHttpRequest for uploads (progress tracking)
- Uses fetch for all other requests
- Supports API URL override via localStorage
