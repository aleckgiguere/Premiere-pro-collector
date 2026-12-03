import express from 'express';
import path from 'path';
import fs from 'fs';
import zlib from 'zlib';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// API Route: Scan a local or QNAP directory for Premiere Pro files and structure
app.post('/api/scan-directory', async (req, res) => {
  try {
    const { dirPath } = req.body;
    if (!dirPath || typeof dirPath !== 'string') {
      return res.status(400).json({ error: 'Le chemin du dossier est requis.' });
    }

    const normalizedPath = path.normalize(dirPath);
    if (!fs.existsSync(normalizedPath)) {
      return res.status(404).json({ error: `Le dossier n'existe pas : ${normalizedPath}` });
    }

    const items = fs.readdirSync(normalizedPath, { withFileTypes: true });
    
    // Search for .prproj files
    const prprojFiles: string[] = [];
    const folders: string[] = [];

    for (const item of items) {
      if (item.isDirectory()) {
        folders.push(item.name);
      } else if (item.isFile() && item.name.toLowerCase().endsWith('.prproj')) {
        prprojFiles.push(path.join(normalizedPath, item.name));
      }
    }

    return res.json({
      rootPath: normalizedPath,
      folders,
      prprojFiles,
      hasDesarchivage: folders.some(f => f.toUpperCase() === 'DESARCHIVAGE'),
      standardFolders: {
        EXPORTS: folders.some(f => f.toUpperCase() === 'EXPORTS'),
        MEDIAS: folders.some(f => f.toUpperCase() === 'MEDIAS'),
        PACKAGING: folders.some(f => f.toUpperCase() === 'PACKAGING'),
        PROJETS: folders.some(f => f.toUpperCase() === 'PROJETS'),
      }
    });
  } catch (err: any) {
    console.error('Scan error:', err);
    return res.status(500).json({ error: err.message || 'Erreur lors du scan du dossier' });
  }
});

// API Route: Read and decompress a .prproj file from server filesystem
app.post('/api/parse-prproj', async (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath || typeof filePath !== 'string') {
      return res.status(400).json({ error: 'Le chemin du fichier .prproj est requis.' });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Fichier introuvable.' });
    }

    const buffer = fs.readFileSync(filePath);
    let xmlContent = '';

    // Check if gzipped
    if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
      const unzipped = zlib.gunzipSync(buffer);
      xmlContent = unzipped.toString('utf-8');
    } else {
      xmlContent = buffer.toString('utf-8');
    }

    return res.json({
      filePath,
      fileName: path.basename(filePath),
      xmlContent,
      sizeBytes: buffer.length,
    });
  } catch (err: any) {
    console.error('Parse prproj error:', err);
    return res.status(500).json({ error: err.message || 'Erreur lors de la lecture du projet Premiere Pro' });
  }
});

// API Route: Execute physical file copy to MEDIAS/COLLECTE
app.post('/api/collect-media', async (req, res) => {
  try {
    const { projectRootPath, filesToCopy } = req.body;
    // filesToCopy: Array<{ sourcePath: string, relativeDestination?: string }>
    if (!projectRootPath || !Array.isArray(filesToCopy)) {
      return res.status(400).json({ error: 'Paramètres invalides pour la collecte.' });
    }

    const targetCollectDir = path.join(projectRootPath, 'MEDIAS', 'COLLECTE');
    if (!fs.existsSync(targetCollectDir)) {
      fs.mkdirSync(targetCollectDir, { recursive: true });
    }

    const results = [];
    let successCount = 0;
    let failCount = 0;
    let totalBytesCopied = 0;

    for (const file of filesToCopy) {
      const src = file.sourcePath;
      if (!src) continue;

      const fileName = path.basename(src);
      // Determine sub-structure if provided or put directly in COLLECTE
      let destDir = targetCollectDir;
      if (file.relativeSubFolder) {
        destDir = path.join(targetCollectDir, file.relativeSubFolder);
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true });
        }
      }

      const destPath = path.join(destDir, fileName);

      try {
        if (fs.existsSync(src)) {
          const stats = fs.statSync(src);
          fs.copyFileSync(src, destPath);
          totalBytesCopied += stats.size;
          successCount++;
          results.push({ source: src, destination: destPath, status: 'copied', size: stats.size });
        } else {
          failCount++;
          results.push({ source: src, destination: destPath, status: 'source_not_found', error: 'Fichier source introuvable' });
        }
      } catch (copyErr: any) {
        failCount++;
        results.push({ source: src, destination: destPath, status: 'error', error: copyErr.message });
      }
    }

    return res.json({
      success: true,
      successCount,
      failCount,
      totalBytesCopied,
      targetCollectDir,
      results,
      message: `Collecte terminée ! ${successCount} fichier(s) copié(s) dans ${targetCollectDir}. Vous pouvez maintenant supprimer le dossier DESARCHIVAGE.`
    });
  } catch (err: any) {
    console.error('Collect error:', err);
    return res.status(500).json({ error: err.message || 'Erreur lors du rapatriement des fichiers' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
