export type FolderCategory = 'EXPORTS' | 'MEDIAS' | 'PACKAGING' | 'PROJETS' | 'DESARCHIVAGE' | 'EXTERNAL';

export type MediaFileType = 'video' | 'audio' | 'image' | 'graphics' | 'project' | 'other';

export type MediaStatus = 'SAFE' | 'UNCONSOLIDATED' | 'MISSING';

export interface MediaItem {
  id: string;
  name: string;
  originalPath: string;
  relativePath: string;
  folderCategory: FolderCategory;
  isConsolidated: boolean; // true if in EXPORTS, MEDIAS, PACKAGING, or PROJETS
  status: MediaStatus;
  sizeBytes: number;
  fileType: MediaFileType;
  duration?: string;
  resolution?: string;
  codec?: string;
  copiedToCollect?: boolean;
  collectDestinationPath?: string;
  notes?: string;
}

export interface FolderStructureStatus {
  exportsFound: boolean;
  mediasFound: boolean;
  packagingFound: boolean;
  projetsFound: boolean;
  desarchivageFound: boolean;
  collecteFolderFound: boolean;
  customFolders: string[];
}

export interface ProjectSummary {
  projectName: string;
  projectRoot: string;
  prprojFileName: string;
  totalMediaCount: number;
  consolidatedCount: number;
  unconsolidatedCount: number; // in DESARCHIVAGE or EXTERNAL
  desarchivageCount: number;
  externalCount: number;
  missingCount: number;
  totalBytes: number;
  unconsolidatedBytes: number;
  desarchivageTotalFolderBytes: number; // Space freed up when deleting DESARCHIVAGE
  isReadyForArchiving: boolean;
  isCollected: boolean;
  folderStatus: FolderStructureStatus;
  candidateRoots?: string[];
  ignoredExportCount?: number;
  ignoredExportPaths?: string[];
}

export interface ScanResult {
  summary: ProjectSummary;
  mediaItems: MediaItem[];
}

export interface HistoryRecord {
  id: string;
  projectName: string;
  projectRoot: string;
  prprojFileName: string;
  collectedAt: string;
  collectedMediaCount: number;
  totalMediaCount: number;
  collectedBytes: number;
  collectedMediaItems: MediaItem[];
  allMediaItems: MediaItem[];
}
