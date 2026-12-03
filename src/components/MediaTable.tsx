import React, { useState } from 'react';
import { Film, Music, Image as ImageIcon, Layers, AlertTriangle, CheckCircle2, Search, PackageCheck, X } from 'lucide-react';
import { MediaItem } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';

interface MediaTableProps {
  mediaItems: MediaItem[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (selectAll: boolean, itemIds?: string[]) => void;
  onCollectSelected: () => void;
  isCollecting: boolean;
  onRemoveItem?: (id: string) => void;
}

export const MediaTable: React.FC<MediaTableProps> = ({
  mediaItems,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onCollectSelected,
  isCollecting,
  onRemoveItem,
}) => {
  const [showOnlyUnconsolidated, setShowOnlyUnconsolidated] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items
  const unconsolidatedItems = mediaItems.filter(m => !m.isConsolidated);
  const displayItems = (showOnlyUnconsolidated ? unconsolidatedItems : mediaItems).filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.originalPath.toLowerCase().includes(q) ||
        item.relativePath.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const allDisplayedSelected = displayItems.length > 0 && displayItems.every(item => selectedIds.has(item.id));

  const selectedBytes = mediaItems
    .filter(item => selectedIds.has(item.id))
    .reduce((acc, item) => acc + item.sizeBytes, 0);

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'video':
        return <Film className="w-4 h-4 text-blue-400" />;
      case 'audio':
        return <Music className="w-4 h-4 text-purple-400" />;
      case 'image':
      case 'graphics':
        return <ImageIcon className="w-4 h-4 text-emerald-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  const getCategoryBadge = (category: string, origPath: string = '') => {
    switch (category) {
      case 'DESARCHIVAGE':
        return (
          <span className="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[11px] font-mono px-2 py-0.5 rounded font-semibold">
            /DESARCHIVAGE/
          </span>
        );
      case 'EXTERNAL': {
        const driveMatch = origPath.match(/^([a-zA-Z]:)/);
        const driveLabel = driveMatch ? ` [${driveMatch[1]}]` : '';
        return (
          <span className="bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[11px] font-mono px-2 py-0.5 rounded font-semibold">
            HORS STRUCTURE{driveLabel}
          </span>
        );
      }
      default:
        return (
          <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono px-2 py-0.5 rounded font-medium">
            /{category}/
          </span>
        );
    }
  };

  return (
    <div className="bg-[#13161B] border border-slate-700 rounded-lg shadow-xl overflow-hidden mb-8">
      
      {/* Table Header Controls */}
      <div className="p-4 bg-[#1A1D23] border-b border-slate-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Left: Summary & Toggle view */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-amber-500/10 text-amber-400 rounded border border-amber-500/20">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Médias Hors Structure ({unconsolidatedItems.length})
            </h3>
          </div>

          <button
            onClick={() => setShowOnlyUnconsolidated(!showOnlyUnconsolidated)}
            className="text-xs text-slate-400 hover:text-slate-200 underline font-medium"
            id="btn-toggle-view"
          >
            {showOnlyUnconsolidated ? `Afficher tous les fichiers (${mediaItems.length})` : 'Masquer les fichiers conformes'}
          </button>
        </div>

        {/* Right: Search Box */}
        <div className="w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full bg-[#0F1115] border border-slate-700 rounded py-1.5 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
              id="input-search-media"
            />
          </div>
        </div>

      </div>

      {/* Action Bar for Selection */}
      <div className="bg-[#0F1115] border-b border-slate-700 p-3 px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="text-slate-300 font-medium flex items-center gap-3">
          <span className="bg-blue-600/20 border border-blue-500/30 text-blue-400 font-mono font-bold px-2 py-0.5 rounded">
            {selectedIds.size} sélectionné(s)
          </span>
          <span>• Poids total : <strong className="text-white font-mono">{formatBytes(selectedBytes)}</strong></span>
          <div className="flex items-center gap-1.5 ml-2">
            <button
              onClick={() => onToggleSelectAll(true, displayItems.map(item => item.id))}
              className="text-[11px] text-blue-400 hover:text-blue-300 underline font-mono"
            >
              Tout cocher
            </button>
            <span className="text-slate-600">•</span>
            <button
              onClick={() => onToggleSelectAll(false, displayItems.map(item => item.id))}
              className="text-[11px] text-slate-400 hover:text-slate-200 underline font-mono"
            >
              Décocher tout
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={onCollectSelected}
            disabled={selectedIds.size === 0 || isCollecting}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-700 text-white font-bold text-xs rounded transition-colors shadow-lg shadow-blue-900/20 flex items-center gap-2"
            id="btn-collect-selected"
          >
            <PackageCheck className="w-4 h-4" />
            <span>Collecter ({selectedIds.size}) vers MEDIAS/COLLECT</span>
          </button>
        </div>
      </div>

      {/* Media Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-[#1A1D23] shadow-md sticky top-0">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700 w-10 text-center">
                <input
                  type="checkbox"
                  checked={allDisplayedSelected}
                  onChange={(e) => onToggleSelectAll(e.target.checked, displayItems.map(item => item.id))}
                  className="rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  title="Cocher / Décocher tout"
                />
              </th>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700">Fichier</th>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700">Emplacement Actuel</th>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700">Chemin d'origine</th>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700">Statut</th>
              <th className="px-4 py-3 font-semibold text-slate-400 border-b border-slate-700 text-right">Poids</th>
              <th className="px-3 py-3 font-semibold text-slate-400 border-b border-slate-700 text-center w-12" title="Exclure un média">Exclure</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {displayItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 font-mono text-xs">
                  {showOnlyUnconsolidated
                    ? "🎉 Aucun média hors structure ! Tous les médias sont parfaitement dans les dossiers du projet."
                    : "Aucun média trouvé."}
                </td>
              </tr>
            ) : (
              displayItems.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                  <tr
                    key={item.id}
                    onClick={() => onToggleSelect(item.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-950/30' : !item.isConsolidated ? 'bg-amber-950/10 hover:bg-amber-900/20' : 'hover:bg-slate-800/50'
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(item.id)}
                        className="rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>

                    {/* Name & Icon */}
                    <td className="px-4 py-3 text-white font-mono text-[13px]">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-1.5 bg-[#0F1115] border border-slate-700 rounded shrink-0">
                          {getFileIcon(item.fileType)}
                        </div>
                        <span className="font-semibold text-white truncate max-w-xs font-mono">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    {/* Folder Badge */}
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {getCategoryBadge(item.folderCategory, item.originalPath)}
                    </td>

                    {/* Original Path */}
                    <td className="px-4 py-3 text-xs font-mono max-w-sm truncate" title={item.originalPath}>
                      <span className={item.folderCategory === 'EXTERNAL' ? 'text-rose-300/90 font-medium' : 'text-slate-400 italic'}>
                        {item.originalPath}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">
                      {item.copiedToCollect ? (
                        <span className="inline-flex items-center space-x-1 bg-green-500/10 text-green-400 border border-green-500/30 text-[11px] px-2 py-0.5 rounded font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                          <span>COPIÉ DANS COLLECT</span>
                        </span>
                      ) : item.isConsolidated ? (
                        <span className="inline-flex items-center space-x-1 text-slate-400 text-[11px] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                          <span>CONFORME</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 bg-amber-900/20 text-amber-500 border border-amber-500/30 text-[11px] px-2 py-0.5 rounded font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                          <span>À RAPATRIER</span>
                        </span>
                      )}
                    </td>

                    {/* Size */}
                    <td className="px-4 py-3 text-right font-mono text-slate-300 whitespace-nowrap">
                      {formatBytes(item.sizeBytes)}
                    </td>

                    {/* Exclude / Dismiss */}
                    <td className="px-3 py-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      {onRemoveItem && (
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                          title="Exclure ce média de la liste"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
