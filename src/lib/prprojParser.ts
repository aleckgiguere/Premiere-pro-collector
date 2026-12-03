import * as pako from 'pako';
import { MediaItem } from '../types';
import { categorizePath, detectFileType, getFileName, cleanRawPath, normalizePath, resolveRelativePath } from './pathAnalyzer';

export interface PrprojParseResult {
  projectName: string;
  mediaItems: MediaItem[];
  rawXmlLength: number;
  detectedRootPath?: string;
  candidateRoots?: string[];
  ignoredExportCount?: number;
  ignoredExportPaths?: string[];
}

export function isExportDirectoryPath(filePath: string): boolean {
  if (!filePath) return false;
  const norm = filePath.replace(/\\/g, '/').toLowerCase();
  const segments = norm.split('/');
  // Check directory segments (excluding the filename itself)
  const dirSegments = segments.slice(0, -1);
  return dirSegments.some(seg => 
    seg === 'exports' || 
    seg === 'export' || 
    seg === 'sorties' || 
    seg === 'sortie' || 
    seg === 'rendus' || 
    seg === 'renders' ||
    seg === 'preview files' ||
    seg === 'adobe premiere pro preview files' ||
    seg === 'ame' ||
    seg === 'scratch disks' ||
    seg === 'video preview' ||
    seg === 'audio preview'
  );
}

export function detectProjectRoot(
  xmlContent: string,
  mediaPaths: string[],
  prprojFileName: string
): { primaryRoot: string; candidateRoots: string[] } {
  const candidateScores = new Map<string, number>();

  const addCandidate = (rawPath: string, weight: number) => {
    if (!rawPath) return;
    let clean = normalizePath(rawPath);
    // Strip trailing filename or internal project subfolders
    clean = clean.replace(/[\/\\](Adobe Premiere Pro [^\/\\]+|03_PROJETS_DE_MONTAGE|03_PROJETS|PROJETS|MEDIAS|EXPORTS|PACKAGING|DESARCHIVAGE|COLLECT|COLLECTE)[\/\\]?.*$/i, '');
    clean = clean.replace(/[\/\\]+$/, '');
    if (!clean || clean.length < 3) return;

    // Skip bare drive letters or base production roots
    if (
      /^[a-zA-Z]:$/i.test(clean) ||
      clean === '/' ||
      clean === '/Volumes' ||
      clean === '/Volumes/Production' ||
      clean.toLowerCase() === 'p:/01_prod' ||
      clean.toLowerCase() === 'p:/02_projets_fini' ||
      clean.toLowerCase() === 'p:/02_projets_finis' ||
      clean.toLowerCase() === 'p:/03_banque_archives'
    ) {
      return;
    }

    const current = candidateScores.get(clean) || 0;
    candidateScores.set(clean, current + weight);
  };

  // 1. Search XML preview/scratch disk directories (explicit Premiere Pro paths)
  const previewRegex = /<(?:VideoPreviewRootDir|AudioPreviewRootDir|AutoSaveDir|ProjectProjectDir|ProjectDirectory|CapturePath|LocallyCapturedMediaLocation)[^>]*>([^<]+)<\//gi;
  let pMatch: RegExpExecArray | null;
  while ((pMatch = previewRegex.exec(xmlContent)) !== null) {
    if (pMatch[1]) {
      addCandidate(cleanRawPath(decodeXmlEntities(pMatch[1].trim())), 50);
    }
  }

  const scratchRegex = /<scratchDiskData[^>]+Path="([^"]+)"/gi;
  while ((pMatch = scratchRegex.exec(xmlContent)) !== null) {
    if (pMatch[1]) {
      addCandidate(cleanRawPath(decodeXmlEntities(pMatch[1].trim())), 50);
    }
  }

  // 2. Scan media paths
  for (const mPath of mediaPaths) {
    const norm = normalizePath(mPath);
    if (!norm || norm.startsWith('..')) continue;
    
    // Look for standard structure keywords in path: /MEDIAS/, /PACKAGING/, /EXPORTS/, /PROJETS/
    const structMatch = norm.match(/^(.*?)(?:[\/\\](?:MEDIAS|PACKAGING|EXPORTS|PROJETS|DESARCHIVAGE)[\/\\])/i);
    if (structMatch && structMatch[1]) {
      const cand = structMatch[1].replace(/[\/\\]+$/, '');
      const lc = cand.toLowerCase();
      const isProdDrive = lc.startsWith('p:') || lc.includes('01_prod') || lc.includes('02_projets_fini') || lc.includes('03_banque_archive') || lc.includes('/volumes/');
      addCandidate(cand, isProdDrive ? 10 : 3);
    } else {
      const lastSlash = norm.lastIndexOf('/');
      if (lastSlash > 3) {
        const parentDir = norm.substring(0, lastSlash);
        const lc = parentDir.toLowerCase();
        const isProdDrive = lc.startsWith('p:') || lc.includes('01_prod') || lc.includes('02_projets_fini') || lc.includes('03_banque_archive') || lc.includes('/volumes/');
        addCandidate(parentDir, isProdDrive ? 4 : 1);
      }
    }
  }

  // Sort candidates by score descending
  const sorted = Array.from(candidateScores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0]);

  const cleanProjName = prprojFileName.replace(/\.prproj$/i, '');
  const baseProjName = cleanProjName.replace(/[_ -](v\d+|version\d+|montage|edit|final).*$/i, '');

  const isArchivePath = (p: string) => {
    const low = p.toLowerCase();
    return (
      low.includes('/03_banque_archive') ||
      low.includes('/02_projets_fini') ||
      low.includes('/archives/')
    );
  };

  const nameMatch = sorted.find(c => {
    const leaf = c.split(/[\/\\]/).pop()?.toLowerCase() || '';
    return (
      leaf.includes(cleanProjName.toLowerCase()) || 
      cleanProjName.toLowerCase().includes(leaf) ||
      leaf.includes(baseProjName.toLowerCase()) ||
      baseProjName.toLowerCase().includes(leaf)
    );
  });

  const nonArchiveProdMatch = sorted.find(c => c.toLowerCase().includes('/01_prod/') && !isArchivePath(c));
  const nonArchiveAny = sorted.find(c => !isArchivePath(c));

  let primaryRoot = '';
  if (nameMatch && !isArchivePath(nameMatch)) {
    primaryRoot = nameMatch;
  } else if (nonArchiveProdMatch) {
    primaryRoot = nonArchiveProdMatch;
  } else if (nameMatch) {
    primaryRoot = nameMatch;
  } else if (sorted.length > 0 && !isArchivePath(sorted[0])) {
    primaryRoot = sorted[0];
  } else if (nonArchiveAny && nonArchiveAny.toLowerCase().startsWith('p:')) {
    primaryRoot = nonArchiveAny;
  } else {
    primaryRoot = `P:/01_PROD/${cleanProjName}`;
  }

  return {
    primaryRoot,
    candidateRoots: sorted.slice(0, 6)
  };
}

export async function parsePrprojArrayBuffer(
  arrayBuffer: ArrayBuffer,
  fileName: string,
  projectRootPath: string = ''
): Promise<PrprojParseResult> {
  const uint8Array = new Uint8Array(arrayBuffer);
  let xmlContent = '';

  // Check GZip header magic number 0x1f 0x8b
  if (uint8Array[0] === 0x1f && uint8Array[1] === 0x8b) {
    try {
      const decompressed = pako.ungzip(uint8Array);
      xmlContent = new TextDecoder('utf-8').decode(decompressed);
    } catch (err) {
      console.warn('pako ungzip failed, trying DecompressionStream if available', err);
      if (typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('gzip');
        const decompressedStream = new Response(uint8Array).body?.pipeThrough(ds);
        xmlContent = await new Response(decompressedStream).text();
      } else {
        throw new Error("Impossible de décompresser le fichier Premiere Pro (.prproj). Fichier corrompu ou format incompatible.");
      }
    }
  } else {
    // Plain XML text
    const decoder = new TextDecoder('utf-8');
    xmlContent = decoder.decode(uint8Array);
  }

  return parsePrprojXml(xmlContent, fileName, projectRootPath);
}

export function parsePrprojXml(
  xmlContent: string,
  prprojFileName: string,
  projectRootPath: string = ''
): PrprojParseResult {
  const cleanProjName = prprojFileName.replace(/\.prproj$/i, '');

  // 1. Clean non-media sections from XML to avoid capturing ghost files:
  // - UndoManager: Contains actions that were undone or clips deleted from bins
  // - xmpMM:History / DerivedFrom: Contains ancestors and files from older projects or templates
  // - RecentExportPath / ExportHistory / AME queue settings: Export destinations, not project media!
  const cleanXml = xmlContent
    // Undo & history
    .replace(/<UndoManager[\s\S]*?<\/UndoManager>/gi, '')
    .replace(/<xmpMM:History[\s\S]*?<\/xmpMM:History>/gi, '')
    .replace(/<xmpMM:DerivedFrom[\s\S]*?<\/xmpMM:DerivedFrom>/gi, '')
    .replace(/<xmpMM:Pantry[\s\S]*?<\/xmpMM:Pantry>/gi, '')
    .replace(/<RecentDirectories[\s\S]*?<\/RecentDirectories>/gi, '')
    .replace(/<RecentFiles[\s\S]*?<\/RecentFiles>/gi, '')
    .replace(/<MRUList[\s\S]*?<\/MRUList>/gi, '')
    // Batch export and queue
    .replace(/<ExportHistory[\s\S]*?<\/ExportHistory>/gi, '')
    .replace(/<BatchExportQueue[\s\S]*?<\/BatchExportQueue>/gi, '')
    .replace(/<BatchExportQueueItem[\s\S]*?<\/BatchExportQueueItem>/gi, '')
    .replace(/<BatchExportItem[\s\S]*?<\/BatchExportItem>/gi, '')
    .replace(/<ExportQueueItem[\s\S]*?<\/ExportQueueItem>/gi, '')
    .replace(/<ExportQueue[\s\S]*?<\/ExportQueue>/gi, '')
    .replace(/<AMEBatch[\s\S]*?<\/AMEBatch>/gi, '')
    .replace(/<AMEQueue[\s\S]*?<\/AMEQueue>/gi, '')
    .replace(/<ExportJob[\s\S]*?<\/ExportJob>/gi, '')
    .replace(/<ExportPreset[\s\S]*?<\/ExportPreset>/gi, '')
    .replace(/<Exporter[\s\S]*?<\/Exporter>/gi, '')
    .replace(/<ExporterComponent[\s\S]*?<\/ExporterComponent>/gi, '')
    .replace(/<ExportSettings[\s\S]*?<\/ExportSettings>/gi, '')
    .replace(/<QueueItem[\s\S]*?<\/QueueItem>/gi, '')
    .replace(/<BatchItem[\s\S]*?<\/BatchItem>/gi, '')
    // Preview scratch disks
    .replace(/<(?:AudioPreviewRootDir|VideoPreviewRootDir|AutoSaveDir|CapturedVideoDir|CapturedAudioDir)[^>]*>[\s\S]*?<\/[^>]+>/gi, '')
    // Output paths
    .replace(/<(?:ExportPath|RecentExportPath|LastExportDirectory|OutputFilePath|OutputPath|DestinationPath|OutputFile|OutputFileName|RenderOutputPath|EncoderOutputFilePath)[^>]*>[\s\S]*?<\/[^>]+>/gi, '')
    // Properties with export/preset/queue names
    .replace(/<Property\s+Name="[^"]*(?:Export|Preset|AME|Recent|MRU|Undo|OutputFilePath|OutputPath|DestinationPath)[^"]*"[^>]*>[\s\S]*?<\/Property>/gi, '');

  const rawExtractedPaths = new Set<string>();
  const ignoredExportSet = new Set<string>();

  // 2. Search all genuine Premiere Pro XML media path tags
  const xmlTagRegex = /<(?:Column\.PropertyText\.Header\.3|Column\.PropertyText\.Header\.2|FilePath|ActualMediaFilePath|MediaSource|RelativePath|SourcePath|ImportPath|OriginalPath|ClipURL|AbsoluteFilePath|ContentPath|MediaFilePath|StoragePath|CapturedMediaLocation|LocallyCapturedMediaLocation|PersistentURL|MediaPath)[^>]*>(.*?)<\/(?:Column\.PropertyText\.Header\.3|Column\.PropertyText\.Header\.2|FilePath|ActualMediaFilePath|MediaSource|RelativePath|SourcePath|ImportPath|OriginalPath|ClipURL|AbsoluteFilePath|ContentPath|MediaFilePath|StoragePath|CapturedMediaLocation|LocallyCapturedMediaLocation|PersistentURL|MediaPath)>/gi;
  
  let match: RegExpExecArray | null;
  while ((match = xmlTagRegex.exec(cleanXml)) !== null) {
    if (match[1]) {
      const cleanPath = cleanRawPath(decodeXmlEntities(match[1].trim()));
      if (cleanPath) {
        if (isExportDirectoryPath(cleanPath)) {
          ignoredExportSet.add(cleanPath);
        } else if (isValidMediaPath(cleanPath)) {
          rawExtractedPaths.add(cleanPath);
        }
      }
    }
  }

  // 3. Also search specific Property Name tags in Premiere XML
  const propertyRegex = /<Property\s+Name="(?:FilePath|actualMediaFilePath|Column\.PropertyText\.Header\.3|Column\.PropertyText\.Header\.2|MediaSource|OriginalPath)"[^>]*>([^<]+)<\/Property>/gi;
  while ((match = propertyRegex.exec(cleanXml)) !== null) {
    if (match[1]) {
      const cleanPath = cleanRawPath(decodeXmlEntities(match[1].trim()));
      if (cleanPath) {
        if (isExportDirectoryPath(cleanPath)) {
          ignoredExportSet.add(cleanPath);
        } else if (isValidMediaPath(cleanPath)) {
          rawExtractedPaths.add(cleanPath);
        }
      }
    }
  }

  // 4. Search specifically inside <Media>, <ClipProjectItem>, <MasterClip>, <ProjectItem>, <VideoClip>, <AudioClip> nodes
  const mediaNodeRegex = /<(?:Media|ClipProjectItem|MasterClip|ProjectItem|VideoClip|AudioClip|SubClip)\b[^>]*>([\s\S]*?)<\/(?:Media|ClipProjectItem|MasterClip|ProjectItem|VideoClip|AudioClip|SubClip)>/gi;
  let mediaNodeMatch: RegExpExecArray | null;
  
  const innerPathRegex = /(?:[a-zA-Z]:[\\\/]|\\\\|\/Volumes\/|\/Users\/|(?:\.\.[\/\\])+|(?:0[123]_[A-Z_]+[\/\\]))[^<>:"|?*\n\r\t]+/gi;
  const innerPathTagRegex = /<(?:Path|RelativePath|FilePath)>([^<]+)<\/(?:Path|RelativePath|FilePath)>/gi;

  while ((mediaNodeMatch = mediaNodeRegex.exec(cleanXml)) !== null) {
    const nodeContent = mediaNodeMatch[1];
    
    // Check explicit path tags inside media node
    let tagMatch: RegExpExecArray | null;
    while ((tagMatch = innerPathTagRegex.exec(nodeContent)) !== null) {
      const rawPath = tagMatch[1];
      if (rawPath) {
        const cleanPath = cleanRawPath(decodeXmlEntities(rawPath.trim()));
        if (cleanPath) {
          if (isExportDirectoryPath(cleanPath)) {
            ignoredExportSet.add(cleanPath);
          } else if (isValidMediaPath(cleanPath)) {
            rawExtractedPaths.add(cleanPath);
          }
        }
      }
    }

    // Check inner strings with path patterns
    let driveMatch: RegExpExecArray | null;
    while ((driveMatch = innerPathRegex.exec(nodeContent)) !== null) {
      const rawPath = driveMatch[0];
      if (rawPath) {
        const cleanPath = cleanRawPath(decodeXmlEntities(rawPath.trim()));
        if (cleanPath) {
          if (isExportDirectoryPath(cleanPath)) {
            ignoredExportSet.add(cleanPath);
          } else if (isValidMediaPath(cleanPath)) {
            rawExtractedPaths.add(cleanPath);
          }
        }
      }
    }
  }

  // 5. Auto-detect projectRootPath now that we have all extracted raw paths!
  const allRawPaths = Array.from(rawExtractedPaths);
  const finalDetection = detectProjectRoot(xmlContent, allRawPaths, prprojFileName);

  const finalEffectiveRoot = (projectRootPath && projectRootPath.trim() !== '')
    ? projectRootPath.trim()
    : finalDetection.primaryRoot;

  // Determine readable projectName:
  const rootSegments = finalEffectiveRoot.split(/[\/\\]/).filter(Boolean);
  const rootFolderName = rootSegments[rootSegments.length - 1] || '';
  const projectName = rootFolderName || cleanProjName;

  const currentProjectFolderClean = projectName.toLowerCase();

  // Deduplicate by normalized path (case insensitive) and resolve relative paths
  const fileMap = new Map<string, string>(); // normalizedPath -> best resolved or raw path
  for (const rawPath of rawExtractedPaths) {
    const resolved = resolveRelativePath(rawPath, finalEffectiveRoot) || rawPath;
    const normKey = normalizePath(resolved).toLowerCase();

    // Ignore export files
    if (isExportDirectoryPath(resolved) || isExportDirectoryPath(rawPath)) {
      ignoredExportSet.add(resolved);
      continue;
    }

    // Ignore export files that belong to a DIFFERENT project (e.g. /01_PROD/other_project/EXPORTS/...)
    const isOtherProjectExport = 
      (normKey.includes('/exports/') || normKey.includes('/export/')) &&
      !normKey.includes(currentProjectFolderClean) &&
      (normKey.includes('/01_prod/') || normKey.includes('/02_projets_fini/') || normKey.includes('/02_projets_finis/') || normKey.includes('/03_banque_archives/'));
    
    if (isOtherProjectExport) {
      ignoredExportSet.add(resolved);
      continue;
    }

    if (!fileMap.has(normKey)) {
      fileMap.set(normKey, resolved);
    } else {
      // Prefer absolute paths or paths containing more directory structure
      const existing = fileMap.get(normKey)!;
      if (resolved.length > existing.length) {
        fileMap.set(normKey, resolved);
      }
    }
  }

  const mediaItems: MediaItem[] = [];
  let index = 1;

  for (const [, fullPath] of fileMap) {
    const fileName = getFileName(fullPath);
    const fileType = detectFileType(fullPath);
    const { folderCategory, isConsolidated, relativePath } = categorizePath(fullPath, finalEffectiveRoot);

    const estimatedSizeBytes = getEstimatedSize(fileType, fileName);

    mediaItems.push({
      id: `media-${index++}`,
      name: fileName,
      originalPath: fullPath,
      relativePath,
      folderCategory,
      isConsolidated,
      status: isConsolidated ? 'SAFE' : 'UNCONSOLIDATED',
      sizeBytes: estimatedSizeBytes,
      fileType,
      copiedToCollect: false
    });
  }

  return {
    projectName,
    mediaItems,
    rawXmlLength: xmlContent.length,
    detectedRootPath: finalEffectiveRoot,
    candidateRoots: finalDetection.candidateRoots,
    ignoredExportCount: ignoredExportSet.size,
    ignoredExportPaths: Array.from(ignoredExportSet)
  };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#10;/g, '')
    .replace(/&#13;/g, '');
}

function isValidMediaPath(filePath: string): boolean {
  if (!filePath || filePath.length < 3) return false;
  const upper = filePath.toUpperCase();
  // Ignore Premiere Pro internal placeholders and local Adobe cache / peak files
  if (
    upper.includes('$$$') ||
    upper.includes('ADOBE PREMIER') ||
    upper.includes('SYNTHETIC') ||
    upper.includes('APPDATA') ||
    upper.includes('APPLICATION SUPPORT/ADOBE') ||
    upper.includes('MEDIA CACHE') ||
    upper.includes('PEAK FILES') ||
    upper.includes('PREVIEW FILES') ||
    upper.includes('RENDER FILES') ||
    filePath.toLowerCase().endsWith('.pek') ||
    filePath.toLowerCase().endsWith('.cfa') ||
    filePath.toLowerCase().endsWith('.ims') ||
    filePath.toLowerCase().endsWith('.mcdb')
  ) {
    return false;
  }

  // Any file located in an EXPORTS or RENDERS directory is an export output, not source media to collect!
  if (isExportDirectoryPath(filePath)) {
    return false;
  }

  // Check if it has a file extension
  const fname = getFileName(filePath);
  const parts = fname.split('.');
  if (parts.length > 1) {
    const ext = parts.pop()?.toLowerCase() || '';
    
    // Explicit blacklist of non-media files
    const nonMediaExts = ['prproj', 'pek', 'cfa', 'ims', 'mcdb', 'tmp', 'bak', 'sesx', 'log', 'exe', 'dll', 'sys', 'ini'];
    if (nonMediaExts.includes(ext)) {
      return false;
    }

    const validExts = [
      // Video
      'mov', 'mp4', 'm4v', 'mkv', 'avi', 'mxf', 'prores', 'braw', 'r3d', 'ari', 'arx', 'crm', 'dng', 'mts', 'm2ts', 'ts', 'vob', 'webm', 'flv', 'wmv', 'm2t', 'm2v', 'tod', 'mod', 'hevc', 'h264', '264', 'qt', 'dv', 'dif', '3gp', '3g2',
      // Audio
      'wav', 'mp3', 'aac', 'aiff', 'aif', 'm4a', 'flac', 'ogg', 'wma', 'ac3', 'mid', 'midi', 'bwf', 'omf', 'aaf', 'caf', 'm4p', 'mpa', 'm2a',
      // Images, Sequences & Graphics
      'png', 'jpg', 'jpeg', 'tif', 'tiff', 'exr', 'psd', 'psb', 'webp', 'tga', 'bmp', 'gif', 'heic', 'cr2', 'cr3', 'nef', 'arw', 'ai', 'eps', 'svg', 'mogrt', 'aep', 'pdf', 'dpx', 'cin', 'hdr', 'pic', 'pict', 'ico', 'raw', 'rw2', 'orf', 'pef', 'srw', 'dcr',
      // Titles, LUTs & Fonts
      'cube', 'look', '3dl', 'prtl', 'cclibs', 'otf', 'ttf', 'woff', 'woff2',
      // Subtitles & Captions
      'xml', 'fcpxml', 'edl', 'srt', 'vtt', 'scc', 'mcc', 'stl', 'cap', 'dfxp', 'ttml', 'sbv'
    ];
    if (validExts.includes(ext)) {
      return true;
    }

    // Any plausible 2 to 5 character alphanumeric extension
    if (/^[a-z0-9]{2,5}$/i.test(ext)) {
      return true;
    }
  }

  // If no extension, check if it's a camera card folder (e.g. _A1, _B1, CARD, CAM, etc.) or a directory referenced by Premiere
  const isDrivePath = filePath.match(/^[a-zA-Z]:[\\\/]/) || filePath.startsWith('\\\\') || filePath.startsWith('/Volumes/') || filePath.startsWith('/Users/');
  if (isDrivePath && (filePath.includes('\\') || filePath.includes('/'))) {
    // Check if it's not an XML tag or code snippet
    if (!filePath.includes('<') && !filePath.includes('>') && !filePath.includes('"')) {
      return true;
    }
  }

  return false;
}

function getEstimatedSize(fileType: string, fileName: string): number {
  // Generates realistic file sizes in bytes based on file type
  const lower = fileName.toLowerCase();
  if (fileType === 'video') {
    if (lower.includes('4k') || lower.includes('raw') || lower.includes('prores')) {
      return Math.floor(1.2 * 1024 * 1024 * 1024); // ~1.2 GB
    }
    return Math.floor(450 * 1024 * 1024); // ~450 MB
  }
  if (fileType === 'audio') {
    return Math.floor(45 * 1024 * 1024); // ~45 MB
  }
  if (fileType === 'graphics' || fileType === 'image') {
    return Math.floor(18 * 1024 * 1024); // ~18 MB
  }
  return Math.floor(5 * 1024 * 1024);
}
