/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ProjectSelector } from './components/ProjectSelector';
import { MediaTable } from './components/MediaTable';
import { HeaderMetrics } from './components/HeaderMetrics';
import { QnapRulesModal } from './components/QnapRulesModal';
import { CollectModal } from './components/CollectModal';
import { HistoryList } from './components/HistoryList';
import { parsePrprojArrayBuffer } from './lib/prprojParser';
import { categorizePath } from './lib/pathAnalyzer';
import { ScanResult, HistoryRecord } from './types';
import { getProjectHistory, saveProjectToHistory, deleteProjectFromHistory } from './lib/historyStorage';

export default function App() {
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [activeView, setActiveView] = useState<'history' | 'analysis'>('analysis');
  
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [selectedMediaIds, setSelectedMediaIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCollectModalOpen, setIsCollectModalOpen] = useState<boolean>(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState<boolean>(false);

  // Load history from localStorage on startup
  useEffect(() => {
    const loadedHistory = getProjectHistory();
    setHistoryRecords(loadedHistory);
  }, []);

  // Automatically initialize selection with all unconsolidated items whenever scanResult changes
  useEffect(() => {
    if (!scanResult) return;
    const unconsolidatedIds = scanResult.mediaItems
      .filter(m => !m.isConsolidated && !m.copiedToCollect)
      .map(m => m.id);
    setSelectedMediaIds(new Set(unconsolidatedIds));
  }, [scanResult]);

  // Handle Selection Toggles
  const handleToggleSelect = (id: string) => {
    setSelectedMediaIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleSelectAll = (selectAll: boolean, itemIds?: string[]) => {
    if (!scanResult) return;
    if (selectAll) {
      if (itemIds && itemIds.length > 0) {
        const next = new Set(selectedMediaIds);
        itemIds.forEach(id => next.add(id));
        setSelectedMediaIds(next);
      } else {
        const unconsolidatedIds = scanResult.mediaItems.filter(m => !m.isConsolidated).map(m => m.id);
        setSelectedMediaIds(new Set(unconsolidatedIds));
      }
    } else {
      if (itemIds && itemIds.length > 0) {
        const next = new Set(selectedMediaIds);
        itemIds.forEach(id => next.delete(id));
        setSelectedMediaIds(next);
      } else {
        setSelectedMediaIds(new Set());
      }
    }
  };

  // Handle Direct Upload of .prproj file
  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      // Pass NO forced defaultRoot so the auto-detector reads the real paths from preview/scratch/media!
      const parsed = await parsePrprojArrayBuffer(arrayBuffer, file.name);
      const projNameClean = file.name.replace(/\.prproj$/i, '');
      const effectiveRoot = parsed.detectedRootPath || `P:/01_PROD/${projNameClean}`;

      const totalMediaCount = parsed.mediaItems.length;
      const consolidatedCount = parsed.mediaItems.filter(m => m.isConsolidated).length;
      const unconsolidatedCount = parsed.mediaItems.filter(m => !m.isConsolidated).length;
      const desarchivageCount = parsed.mediaItems.filter(m => m.folderCategory === 'DESARCHIVAGE').length;
      const externalCount = parsed.mediaItems.filter(m => m.folderCategory === 'EXTERNAL').length;

      const totalBytes = parsed.mediaItems.reduce((acc, m) => acc + m.sizeBytes, 0);
      const unconsolidatedBytes = parsed.mediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0);

      // Pre-select all unconsolidated items so they are immediately ready to collect
      const unconsolidatedIds = parsed.mediaItems.filter(m => !m.isConsolidated).map(m => m.id);
      setSelectedMediaIds(new Set(unconsolidatedIds));

      setScanResult({
        summary: {
          projectName: parsed.projectName,
          projectRoot: effectiveRoot,
          prprojFileName: file.name,
          candidateRoots: parsed.candidateRoots || [],
          ignoredExportCount: parsed.ignoredExportCount || 0,
          ignoredExportPaths: parsed.ignoredExportPaths || [],
          totalMediaCount,
          consolidatedCount,
          unconsolidatedCount,
          desarchivageCount,
          externalCount,
          missingCount: 0,
          totalBytes,
          unconsolidatedBytes,
          desarchivageTotalFolderBytes: unconsolidatedBytes * 5,
          isReadyForArchiving: unconsolidatedCount === 0,
          isCollected: false,
          folderStatus: {
            exportsFound: true,
            mediasFound: true,
            packagingFound: true,
            projetsFound: true,
            desarchivageFound: desarchivageCount > 0,
            collecteFolderFound: false,
            customFolders: [],
          }
        },
        mediaItems: parsed.mediaItems,
      });

      // Switch to analysis view upon uploading
      setActiveView('analysis');
    } catch (err: any) {
      alert(`Erreur lors de la lecture du fichier Premiere Pro : ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Opening Collect Modal
  const handleOpenCollectModal = () => {
    if (!scanResult) return;
    let currentSelected = selectedMediaIds;
    if (currentSelected.size === 0) {
      const unconsolidatedIds = scanResult.mediaItems.filter(m => !m.isConsolidated).map(m => m.id);
      if (unconsolidatedIds.length > 0) {
        currentSelected = new Set(unconsolidatedIds);
        setSelectedMediaIds(currentSelected);
      }
    }
    const itemsToCollect = scanResult.mediaItems.filter(m => currentSelected.has(m.id));
    if (itemsToCollect.length === 0) return;
    setIsCollectModalOpen(true);
  };

  // Confirm Mark as Collected in App: Save to History & Redirect to History Home
  const handleConfirmMarkAsCollected = () => {
    if (!scanResult) return;
    const collectedItems = scanResult.mediaItems.filter(m => selectedMediaIds.has(m.id));

    const updatedMediaItems = scanResult.mediaItems.map(item => {
      if (selectedMediaIds.has(item.id)) {
        return {
          ...item,
          isConsolidated: true,
          folderCategory: 'MEDIAS' as const,
          status: 'SAFE' as const,
          copiedToCollect: true,
          collectDestinationPath: `${scanResult.summary.projectRoot}/MEDIAS/COLLECT/${item.name}`,
        };
      }
      return item;
    });

    const newConsolidatedCount = updatedMediaItems.filter(m => m.isConsolidated).length;
    const newUnconsolidatedCount = updatedMediaItems.filter(m => !m.isConsolidated).length;
    const collectedBytesTotal = collectedItems.reduce((acc, m) => acc + m.sizeBytes, 0);

    const updatedScan: ScanResult = {
      summary: {
        ...scanResult.summary,
        consolidatedCount: newConsolidatedCount,
        unconsolidatedCount: newUnconsolidatedCount,
        unconsolidatedBytes: updatedMediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0),
        isReadyForArchiving: newUnconsolidatedCount === 0,
        isCollected: true,
      },
      mediaItems: updatedMediaItems,
    };

    setScanResult(updatedScan);

    // Build and save history record
    const historyEntry: HistoryRecord = {
      id: `hist_${Date.now()}`,
      projectName: scanResult.summary.projectName,
      projectRoot: scanResult.summary.projectRoot,
      prprojFileName: scanResult.summary.prprojFileName,
      collectedAt: new Date().toISOString(),
      collectedMediaCount: collectedItems.length,
      totalMediaCount: scanResult.summary.totalMediaCount,
      collectedBytes: collectedBytesTotal,
      collectedMediaItems: collectedItems.map(m => ({
        ...m,
        isConsolidated: true,
        folderCategory: 'MEDIAS',
        status: 'SAFE',
        copiedToCollect: true,
        collectDestinationPath: `${scanResult.summary.projectRoot}/MEDIAS/COLLECT/${m.name}`,
      })),
      allMediaItems: updatedMediaItems,
    };

    const newHistory = saveProjectToHistory(historyEntry);
    setHistoryRecords(newHistory);

    // Redirect directly to home screen / history list as requested!
    setIsCollectModalOpen(false);
    setActiveView('history');
  };

  const handleDeleteHistoryProject = (id: string) => {
    if (confirm("Voulez-vous vraiment retirer ce projet de l'historique ?")) {
      const updated = deleteProjectFromHistory(id);
      setHistoryRecords(updated);
    }
  };

  const handleRemoveMediaItem = (id: string) => {
    if (!scanResult) return;
    const itemToRemove = scanResult.mediaItems.find(m => m.id === id);
    if (!itemToRemove) return;

    const updatedMediaItems = scanResult.mediaItems.filter(m => m.id !== id);

    if (selectedMediaIds.has(id)) {
      const nextSelected = new Set(selectedMediaIds);
      nextSelected.delete(id);
      setSelectedMediaIds(nextSelected);
    }

    const consolidatedCount = updatedMediaItems.filter(m => m.isConsolidated).length;
    const unconsolidatedCount = updatedMediaItems.filter(m => !m.isConsolidated).length;
    const desarchivageCount = updatedMediaItems.filter(m => m.folderCategory === 'DESARCHIVAGE').length;
    const externalCount = updatedMediaItems.filter(m => m.folderCategory === 'EXTERNAL').length;
    const totalBytes = updatedMediaItems.reduce((acc, m) => acc + m.sizeBytes, 0);
    const unconsolidatedBytes = updatedMediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0);

    setScanResult({
      ...scanResult,
      summary: {
        ...scanResult.summary,
        totalMediaCount: updatedMediaItems.length,
        consolidatedCount,
        unconsolidatedCount,
        desarchivageCount,
        externalCount,
        totalBytes,
        unconsolidatedBytes,
        isReadyForArchiving: unconsolidatedCount === 0,
      },
      mediaItems: updatedMediaItems,
    });
  };

  const handleUpdateProjectRoot = (newRoot: string) => {
    if (!scanResult) return;
    const trimmed = newRoot.trim();
    const updatedMediaItems = scanResult.mediaItems.map(item => {
      if (item.copiedToCollect) return item;
      const { folderCategory, isConsolidated, relativePath } = categorizePath(item.originalPath, trimmed);
      return {
        ...item,
        folderCategory,
        isConsolidated,
        relativePath,
        status: isConsolidated ? ('SAFE' as const) : ('UNCONSOLIDATED' as const),
      };
    });

    const consolidatedCount = updatedMediaItems.filter(m => m.isConsolidated).length;
    const unconsolidatedCount = updatedMediaItems.filter(m => !m.isConsolidated).length;
    const desarchivageCount = updatedMediaItems.filter(m => m.folderCategory === 'DESARCHIVAGE').length;
    const externalCount = updatedMediaItems.filter(m => m.folderCategory === 'EXTERNAL').length;
    const totalBytes = updatedMediaItems.reduce((acc, m) => acc + m.sizeBytes, 0);
    const unconsolidatedBytes = updatedMediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0);

    const rootLeaf = trimmed.split(/[\/\\]/).filter(Boolean).pop();
    const cleanPrprojName = scanResult.summary.prprojFileName.replace(/\.prproj$/i, '');

    // Preserve currently checked items and add any newly-detected unconsolidated items
    const nextSelected = new Set(selectedMediaIds);
    updatedMediaItems.forEach(m => {
      if (!m.isConsolidated && !m.copiedToCollect) {
        nextSelected.add(m.id);
      }
    });
    setSelectedMediaIds(nextSelected);

    setScanResult({
      ...scanResult,
      summary: {
        ...scanResult.summary,
        projectRoot: trimmed,
        projectName: rootLeaf || cleanPrprojName,
        consolidatedCount,
        unconsolidatedCount,
        desarchivageCount,
        externalCount,
        totalBytes,
        unconsolidatedBytes,
        isReadyForArchiving: unconsolidatedCount === 0,
      },
      mediaItems: updatedMediaItems,
    });
  };

  const selectedItemsToCollect = scanResult
    ? scanResult.mediaItems.filter(m => selectedMediaIds.has(m.id))
    : [];

  return (
    <div className="min-h-screen bg-[#0F1115] text-slate-100 font-sans selection:bg-blue-600 selection:text-white flex flex-col">
      
      {/* Top Navigation */}
      <Navbar
        projectName={scanResult?.summary.projectName}
        isReadyForArchiving={scanResult?.summary.isReadyForArchiving}
        unconsolidatedCount={scanResult?.summary.unconsolidatedCount}
        hasProjectLoaded={!!scanResult}
        activeView={activeView}
        historyCount={historyRecords.length}
        onSelectView={(v) => setActiveView(v)}
        onOpenRules={() => setIsRulesModalOpen(true)}
      />

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        
        {/* VIEW 1: History View */}
        {activeView === 'history' && (
          <div className="space-y-8">
            {/* History List */}
            <HistoryList
              historyRecords={historyRecords}
              onSelectProject={(rec) => {
                // If user clicks to review a project from history, load its scanResult state
                setScanResult({
                  summary: {
                    projectName: rec.projectName,
                    projectRoot: rec.projectRoot,
                    prprojFileName: rec.prprojFileName,
                    totalMediaCount: rec.totalMediaCount,
                    consolidatedCount: rec.allMediaItems.filter(m => m.isConsolidated).length,
                    unconsolidatedCount: rec.allMediaItems.filter(m => !m.isConsolidated).length,
                    desarchivageCount: rec.allMediaItems.filter(m => m.folderCategory === 'DESARCHIVAGE').length,
                    externalCount: rec.allMediaItems.filter(m => m.folderCategory === 'EXTERNAL').length,
                    missingCount: 0,
                    totalBytes: rec.allMediaItems.reduce((acc, m) => acc + m.sizeBytes, 0),
                    unconsolidatedBytes: rec.allMediaItems.filter(m => !m.isConsolidated).reduce((acc, m) => acc + m.sizeBytes, 0),
                    desarchivageTotalFolderBytes: 0,
                    isReadyForArchiving: true,
                    isCollected: true,
                    folderStatus: {
                      exportsFound: true,
                      mediasFound: true,
                      packagingFound: true,
                      projetsFound: true,
                      desarchivageFound: false,
                      collecteFolderFound: true,
                      customFolders: [],
                    }
                  },
                  mediaItems: rec.allMediaItems.length > 0 ? rec.allMediaItems : rec.collectedMediaItems,
                });
                setActiveView('analysis');
              }}
              onDeleteProject={handleDeleteHistoryProject}
              onNewAnalysis={() => {
                setActiveView('analysis');
              }}
            />
          </div>
        )}

        {/* VIEW 2: Active Project Analysis View */}
        {activeView === 'analysis' && (
          <div className="space-y-6">
            <ProjectSelector
              onFileSelect={handleFileSelect}
              isLoading={isLoading}
              loadedProjectName={scanResult?.summary.projectName}
              prprojFileName={scanResult?.summary.prprojFileName}
              projectRoot={scanResult?.summary.projectRoot}
              candidateRoots={scanResult?.summary.candidateRoots}
              onUpdateProjectRoot={handleUpdateProjectRoot}
              totalMediaCount={scanResult?.summary.totalMediaCount}
              unconsolidatedCount={scanResult?.summary.unconsolidatedCount}
            />

            {scanResult && (
              <>
                {/* Header Metrics */}
                <HeaderMetrics summary={scanResult.summary} />

                {/* Media Table */}
                <MediaTable
                  mediaItems={scanResult.mediaItems}
                  selectedIds={selectedMediaIds}
                  onToggleSelect={handleToggleSelect}
                  onToggleSelectAll={handleToggleSelectAll}
                  onCollectSelected={handleOpenCollectModal}
                  isCollecting={false}
                  onRemoveItem={handleRemoveMediaItem}
                />
              </>
            )}
          </div>
        )}

      </main>

      {/* Collect Modal for Physical Execution */}
      {scanResult && (
        <CollectModal
          isOpen={isCollectModalOpen}
          onClose={() => setIsCollectModalOpen(false)}
          selectedMedia={selectedItemsToCollect}
          projectRoot={scanResult.summary.projectRoot}
          candidateRoots={scanResult.summary.candidateRoots}
          onUpdateProjectRoot={handleUpdateProjectRoot}
          onConfirmMarkAsCollected={handleConfirmMarkAsCollected}
        />
      )}

      {/* QNAP Rules Modal */}
      <QnapRulesModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#13161B] py-4 text-center text-xs text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-medium text-slate-300">Premiere Pro Media Collector</p>
        </div>
      </footer>

    </div>
  );
}
