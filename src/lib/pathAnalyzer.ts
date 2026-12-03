import { FolderCategory, MediaFileType } from '../types';

export const ALLOWED_STRUCTURE_FOLDERS = ['EXPORTS', 'MEDIAS', 'PACKAGING', 'PROJETS'] as const;

export function cleanRawPath(filePath: string): string {
  if (!filePath) return '';
  let path = filePath.trim();

  // Decode URI component if url-encoded (e.g. %20 -> space)
  if (path.includes('%')) {
    try {
      path = decodeURIComponent(path);
    } catch {
      // Ignore URI decode error
    }
  }

  // Strip file protocol: e.g. file://localhost/C:/... or file:///C:/... or file://P:/...
  path = path.replace(/^file:\/\/(?:localhost)?\/?/i, '');

  // Normalize escaped double backslashes from JSON or serialized properties (e.g. P:\\01_PROD\\ -> P:\01_PROD\)
  path = path.replace(/\\\\+/g, '\\');

  // Fix Premiere Pro XML relative-to-absolute path artifact:
  // e.g. "../../../../C:/Users/..." or "..\..\..\..\C:\Users\..." or "../../../Volumes/..."
  // Remove any leading relative path segments (../ or ..\) if followed by a drive letter (e.g. C:) or root slash (/ or \)
  path = path.replace(/^(\.\.[\/\\])+([a-zA-Z]:)/i, '$2');
  path = path.replace(/^(\.\.[\/\\])+([\/\\])/, '$2');

  // If path starts with relative ../ or ..\ followed by 01_PROD, 02_PROJETS_FINIS, 03_BANQUE_ARCHIVES, or server volume
  // e.g. "../../../../02_PROJETS_FINI/260617_..." -> "P:/02_PROJETS_FINI/260617_..."
  path = path.replace(/^(\.\.[\/\\])+(0[123]_[A-Z_]+)/i, 'P:/$2');
  path = path.replace(/^(\.\.[\/\\])+(Volumes[\/\\])/i, '/$2');

  // Fix leading slash before drive letter: e.g. "/C:/Users/..." -> "C:/Users/..."
  path = path.replace(/^[\/\\]+([a-zA-Z]:)/i, '$1');

  return path;
}

export function resolveRelativePath(filePath: string, projectRoot?: string): string {
  if (!filePath) return '';
  let clean = cleanRawPath(filePath);

  // If already absolute (starts with drive letter, UNC \\, or /)
  if (/^[a-zA-Z]:/i.test(clean) || clean.startsWith('\\\\') || clean.startsWith('/')) {
    return clean;
  }

  // If path starts with 01_PROD, 02_PROJETS_FINIS, or 03_BANQUE_ARCHIVES, prefix with appropriate root
  if (/^0[123]_[A-Z_]+/i.test(clean)) {
    if (projectRoot && projectRoot.startsWith('/Volumes/')) {
      return `/Volumes/Production/${clean}`;
    }
    return `P:/${clean}`;
  }

  if (!projectRoot || !projectRoot.trim()) {
    return clean;
  }

  const normRoot = normalizePath(projectRoot);

  // If the path targets standard project folders (MEDIAS, PACKAGING, EXPORTS, PROJETS, DESARCHIVAGE)
  // Strip any leading relative ../ or .\ segments so that ../../MEDIAS/01_RUSHES/clip.mov resolves directly to projectRoot/MEDIAS/01_RUSHES/clip.mov
  const structRelMatch = clean.replace(/\\/g, '/').match(/^(?:\.\.[\/\\]|\.[\/\\])*(MEDIAS|PACKAGING|EXPORTS|PROJETS|DESARCHIVAGE|0[1-4]_[A-Z_]+)[\/\\](.*)$/i);
  if (structRelMatch) {
    const folder = structRelMatch[1];
    const subpath = structRelMatch[2];
    return `${normRoot}/${folder}/${subpath}`;
  }

  // Default Premiere project file location is projectRoot/03_PROJETS_DE_MONTAGE
  const startDir = `${normRoot}/03_PROJETS_DE_MONTAGE`;
  const segments = startDir.split('/').filter(Boolean);
  const relSegments = clean.replace(/\\/g, '/').split('/').filter(Boolean);

  for (const seg of relSegments) {
    if (seg === '..') {
      // Don't pop past drive root
      if (segments.length > 1) {
        segments.pop();
      }
    } else if (seg !== '.') {
      segments.push(seg);
    }
  }

  const driveMatch = normRoot.match(/^([a-zA-Z]:)/);
  if (driveMatch) {
    if (segments[0]?.endsWith(':')) {
      return segments.join('/');
    }
    return `${driveMatch[1]}/${segments.join('/')}`;
  }

  return (normRoot.startsWith('/') ? '/' : '') + segments.join('/');
}

export function normalizePath(filePath: string): string {
  if (!filePath) return '';
  let cleaned = cleanRawPath(filePath);
  // Replace backslashes with forward slashes for unified parsing
  let normalized = cleaned.replace(/\\/g, '/');
  // Remove trailing slashes
  while (normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

export function getFileName(filePath: string): string {
  const norm = normalizePath(filePath);
  const parts = norm.split('/');
  return parts[parts.length - 1] || filePath;
}

export function detectFileType(filePath: string): MediaFileType {
  const norm = normalizePath(filePath);
  const upper = norm.toUpperCase();
  const fname = getFileName(filePath);
  const ext = fname.split('.').pop()?.toLowerCase() || '';

  if (['mov', 'mp4', 'm4v', 'mkv', 'avi', 'mxf', 'prores', 'braw', 'r3d', 'ari', 'arx', 'crm', 'dng', 'mts', 'm2ts', 'ts', 'vob', 'webm', 'flv', 'wmv'].includes(ext)) {
    return 'video';
  }
  if (['wav', 'mp3', 'aac', 'aiff', 'aif', 'm4a', 'flac', 'ogg', 'wma', 'ac3', 'mid', 'midi'].includes(ext)) {
    return 'audio';
  }
  if (['png', 'jpg', 'jpeg', 'tif', 'tiff', 'exr', 'psd', 'psb', 'webp', 'tga', 'bmp', 'gif', 'heic', 'cr2', 'cr3', 'nef', 'arw'].includes(ext)) {
    return 'image';
  }
  if (['ai', 'eps', 'svg', 'mogrt', 'aep', 'pdf'].includes(ext)) {
    return 'graphics';
  }
  if (['prproj', 'xml', 'fcpxml', 'edl', 'srt', 'vtt', 'scc', 'mcc'].includes(ext)) {
    return 'project';
  }

  // Camera card folders (e.g. _A1, _B1, _CARD, XDROOT, etc.) or folders containing video keywords
  if (
    upper.match(/_[A-Z]\d+$/) || // e.g. _A1, _B1, _C2
    upper.includes('_A1') || upper.includes('_B1') ||
    upper.includes('CARD') || upper.includes('CAM') ||
    upper.includes('RUSH') || upper.includes('FOOTAGE') ||
    upper.includes('XDROOT') || upper.includes('BRAW') ||
    upper.includes('RAW') || upper.includes('CLIPS')
  ) {
    return 'video';
  }

  return 'other';
}

export function isPathInsideParentFolder(filePath: string, parentFolder?: string): boolean {
  if (!filePath) return false;
  const normFile = normalizePath(filePath).toLowerCase();

  // 1. If it's a relative path targeting standard project folders (MEDIAS, PACKAGING, EXPORTS, PROJETS)
  const isRelative = !normFile.startsWith('/') && !normFile.match(/^[a-zA-Z]:/) && !normFile.startsWith('//');
  if (isRelative) {
    // If it points outward to another server project (e.g. ../../../../02_PROJETS_FINI/AUTRE_PROJET)
    if (normFile.includes('01_prod') || normFile.includes('02_projets_fini') || normFile.includes('03_banque_archive') || normFile.includes('/volumes/')) {
      if (parentFolder) {
        const folderLeaf = normalizePath(parentFolder).split('/').pop()?.toLowerCase() || '';
        if (folderLeaf && folderLeaf.length >= 3 && normFile.includes(folderLeaf)) {
          return true;
        }
      }
      return false;
    }
    // Any relative path to MEDIAS, PACKAGING, EXPORTS, PROJETS is within the project structure
    if (
      normFile.includes('medias/') || normFile.startsWith('medias') ||
      normFile.includes('packaging/') || normFile.startsWith('packaging') ||
      normFile.includes('exports/') || normFile.startsWith('exports') ||
      normFile.includes('projets/') || normFile.startsWith('projets')
    ) {
      return true;
    }
  }

  if (!parentFolder || parentFolder.trim() === '') return false;

  const normFolder = normalizePath(parentFolder).toLowerCase().replace(/\/+$/, '');
  const resolved = normalizePath(resolveRelativePath(filePath, parentFolder)).toLowerCase();

  // 2. Direct prefix match
  if (resolved.startsWith(normFolder + '/') || resolved === normFolder) {
    return true;
  }
  if (normFile.startsWith(normFolder + '/') || normFile === normFolder) {
    return true;
  }

  // 3. Extract the project folder name (e.g. 260513_179_257_HUGUES_PLAN_DD)
  const folderLeaf = normFolder.split('/').pop() || '';
  if (folderLeaf && folderLeaf.length >= 3) {
    // Check if path contains /[project_folder]/
    if (resolved.includes('/' + folderLeaf + '/') || normFile.includes('/' + folderLeaf + '/')) {
      return true;
    }

    // Also strip version suffix from folderLeaf (e.g. 260513_PROJET_v03 -> 260513_PROJET)
    const baseLeaf = folderLeaf.replace(/[_ -](v\d+|version\d+|montage|edit|final).*$/i, '');
    if (baseLeaf && baseLeaf.length >= 4 && (resolved.includes('/' + baseLeaf + '/') || normFile.includes('/' + baseLeaf + '/'))) {
      return true;
    }
  }

  // 4. Check 01_PROD <-> 02_PROJETS_FINIS / 02_PROJETS_FINI / 03_BANQUE_ARCHIVES interchangeability
  const rootPrefixes = ['/01_prod/', '/02_projets_finis/', '/02_projets_fini/', '/03_banque_archives/'];
  const matchedPrefix = rootPrefixes.find(p => normFolder.includes(p));
  if (matchedPrefix) {
    for (const altPrefix of rootPrefixes) {
      if (altPrefix === matchedPrefix) continue;
      const altFolder = normFolder.replace(matchedPrefix, altPrefix);
      if (resolved.startsWith(altFolder + '/') || normFile.startsWith(altFolder + '/')) {
        return true;
      }
    }
  }

  // 5. Check Mac volume vs Windows P: drive interchangeability
  let macOrWinFolder = '';
  if (normFolder.startsWith('p:/')) {
    macOrWinFolder = normFolder.replace(/^p:\//, '/volumes/production/');
  } else if (normFolder.startsWith('/volumes/production/')) {
    macOrWinFolder = normFolder.replace(/^\/volumes\/production\//, 'p:/');
  }
  if (macOrWinFolder && (resolved.startsWith(macOrWinFolder + '/') || normFile.startsWith(macOrWinFolder + '/'))) {
    return true;
  }

  return false;
}

export function categorizePath(filePath: string, projectRootPath?: string): {
  folderCategory: FolderCategory;
  isConsolidated: boolean;
  relativePath: string;
} {
  const normFile = normalizePath(filePath);
  const resolvedFile = normalizePath(resolveRelativePath(filePath, projectRootPath));
  const upperFile = resolvedFile.toUpperCase();
  const upperRaw = normFile.toUpperCase();

  // Determine if path is in DESARCHIVAGE
  const isDesarchivage = upperFile.includes('DESARCHIVAGE') || upperRaw.includes('DESARCHIVAGE');

  const isInsideProject = isPathInsideParentFolder(filePath, projectRootPath);

  if (isInsideProject) {
    let rel = '';
    if (projectRootPath) {
      const normRoot = normalizePath(projectRootPath);
      if (resolvedFile.toLowerCase().startsWith(normRoot.toLowerCase())) {
        rel = resolvedFile.substring(normRoot.length).replace(/^[\/\\]+/, '');
      }
    }
    if (!rel) {
      const m = normFile.match(/(?:MEDIAS|PACKAGING|EXPORTS|PROJETS|DESARCHIVAGE)[\/\\].*$/i);
      rel = m ? m[0].replace(/\\/g, '/') : normFile;
    }

    const upperRel = rel.toUpperCase();

    if (isDesarchivage) {
      return {
        folderCategory: 'DESARCHIVAGE',
        isConsolidated: false, // Temporary folder: must be consolidated into MEDIAS/COLLECT
        relativePath: rel || normFile
      };
    }

    // Check subfolder category inside project
    const segments = upperRel.split('/');
    for (const seg of segments) {
      if (seg.includes('PACKAGING') || seg.includes('HABILLAGE') || seg.includes('GRAPHISME') || seg.includes('MOGRT') || seg.includes('LOGO')) {
        return { folderCategory: 'PACKAGING', isConsolidated: true, relativePath: rel };
      }
      if (seg.includes('EXPORT') || seg.includes('EXPORTS') || seg.includes('MASTER') || seg.includes('LIVRABLE')) {
        return { folderCategory: 'EXPORTS', isConsolidated: true, relativePath: rel };
      }
      if (seg.includes('PROJET') || seg.includes('PROJETS') || seg.includes('PREMIERE') || seg.includes('PRPROJ')) {
        return { folderCategory: 'PROJETS', isConsolidated: true, relativePath: rel };
      }
    }

    // Default inside project is MEDIAS consolidated
    return {
      folderCategory: 'MEDIAS',
      isConsolidated: true,
      relativePath: rel || normFile
    };
  }

  // The file is OUTSIDE the active project folder (e.g. external drive, other server project, or desktop)
  return {
    folderCategory: isDesarchivage ? 'DESARCHIVAGE' : 'EXTERNAL',
    isConsolidated: false,
    relativePath: resolvedFile || normFile
  };
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'Ko', 'Mo', 'Go', 'To'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
