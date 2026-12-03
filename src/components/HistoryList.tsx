import React, { useState } from 'react';
import { HistoryRecord } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';
import { Folder, Calendar, HardDrive, PackageCheck, FileCode, Trash2, ExternalLink, Search, Sparkles, Film, Music, Image as ImageIcon, Layers } from 'lucide-react';

interface HistoryListProps {
  historyRecords: HistoryRecord[];
  onSelectProject: (record: HistoryRecord) => void;
  onDeleteProject: (id: string) => void;
  onNewAnalysis: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  historyRecords,
  onSelectProject,
  onDeleteProject,
  onNewAnalysis,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecordForModal, setSelectedRecordForModal] = useState<HistoryRecord | null>(null);

  const filteredRecords = historyRecords.filter(rec => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      rec.projectName.toLowerCase().includes(q) ||
      rec.projectRoot.toLowerCase().includes(q) ||
      rec.prprojFileName.toLowerCase().includes(q)
    );
  });

  const totalCollectedBytesAll = historyRecords.reduce((acc, r) => acc + r.collectedBytes, 0);
  const totalCollectedFilesAll = historyRecords.reduce((acc, r) => acc + r.collectedMediaCount, 0);

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'video':
        return <Film className="w-3.5 h-3.5 text-blue-400" />;
      case 'audio':
        return <Music className="w-3.5 h-3.5 text-purple-400" />;
      case 'image':
      case 'graphics':
        return <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Stats Overview */}
      <div className="bg-[#13161B] border border-slate-700 rounded-xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">
              <PackageCheck className="w-4 h-4" />
              <span>Historique des Rapatriements & Collectes</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">
              Projets Archivés & Rapatriés ({historyRecords.length})
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Consultez l'historique complet de tous les médias déplacés/copiés vers les dossiers <span className="font-mono text-slate-200 font-semibold">/MEDIAS/COLLECTE/</span> de vos projets.
            </p>
          </div>
        </div>

        {/* Aggregate Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="bg-[#0F1115] border border-slate-800 p-3 rounded-lg">
            <span className="text-[11px] text-slate-400 block font-medium">Projets Traités</span>
            <span className="text-lg font-bold font-mono text-white mt-0.5 block">{historyRecords.length}</span>
          </div>

          <div className="bg-[#0F1115] border border-slate-800 p-3 rounded-lg">
            <span className="text-[11px] text-slate-400 block font-medium">Fichiers Rapatriés</span>
            <span className="text-lg font-bold font-mono text-emerald-400 mt-0.5 block">{totalCollectedFilesAll}</span>
          </div>

          <div className="bg-[#0F1115] border border-slate-800 p-3 rounded-lg col-span-2 sm:col-span-1">
            <span className="text-[11px] text-slate-400 block font-medium">Poids Total Rapatrié</span>
            <span className="text-lg font-bold font-mono text-blue-400 mt-0.5 block">{formatBytes(totalCollectedBytesAll)}</span>
          </div>
        </div>

      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un projet dans l'historique..."
            className="w-full bg-[#13161B] border border-slate-700 rounded-lg py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            id="input-history-search"
          />
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Affichage : {filteredRecords.length} / {historyRecords.length} projet(s)
        </span>
      </div>

      {/* Project Cards List */}
      {filteredRecords.length === 0 ? (
        <div className="bg-[#13161B] border border-slate-800 rounded-xl p-12 text-center">
          <p className="text-slate-400 text-sm font-medium">
            {searchQuery ? "Aucun projet correspondant à votre recherche." : "Aucun projet dans l'historique pour l'instant."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRecords.map((record) => {
            const dateFormatted = new Date(record.collectedAt).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={record.id}
                className="bg-[#13161B] border border-slate-700 hover:border-slate-600 rounded-xl p-5 shadow-lg transition-all group"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  
                  {/* Left info */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono px-2 py-0.5 rounded font-bold">
                        RAPATRIÉ
                      </span>
                      <h3 className="text-base font-bold text-white font-mono group-hover:text-blue-400 transition-colors">
                        {record.projectName}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-4 text-xs text-slate-400 font-mono flex-wrap gap-y-1">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Folder className="w-3.5 h-3.5 text-blue-400" />
                        <span className="truncate max-w-md" title={record.projectRoot}>{record.projectRoot}</span>
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{dateFormatted}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-3 pt-1">
                      <span className="text-xs text-slate-400">
                        Fichier : <span className="font-mono text-slate-200">{record.prprojFileName}</span>
                      </span>
                    </div>
                  </div>

                  {/* Right stats & actions */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-6">
                    
                    <div className="flex items-center space-x-4 text-xs font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-sans">Collectés</span>
                        <span className="font-bold text-emerald-400 text-sm">{record.collectedMediaCount} fichier(s)</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-sans">Poids Rapatrié</span>
                        <span className="font-bold text-blue-400 text-sm">{formatBytes(record.collectedBytes)}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                      <button
                        onClick={() => setSelectedRecordForModal(record)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg transition-colors border border-slate-700 flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                        <span>Voir la liste ({record.collectedMediaItems.length})</span>
                      </button>

                      <button
                        onClick={() => onDeleteProject(record.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Supprimer de l'historique"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* History Detail Modal */}
      {selectedRecordForModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#13161B] border border-slate-700 rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-700 bg-[#1A1D23] flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                    DÉTAIL HISTORIQUE
                  </span>
                  <h3 className="text-base font-bold text-white font-mono">
                    {selectedRecordForModal.projectName}
                  </h3>
                </div>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  Projet : {selectedRecordForModal.projectRoot}
                </p>
              </div>

              <button
                onClick={() => setSelectedRecordForModal(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: List of collected media items */}
            <div className="p-6 overflow-y-auto space-y-4">
              
              <div className="bg-[#0F1115] border border-slate-800 p-3.5 rounded-lg flex flex-wrap items-center justify-between text-xs font-mono text-slate-300 gap-2">
                <span>Total Médias Rapatriés : <strong className="text-emerald-400">{selectedRecordForModal.collectedMediaCount}</strong></span>
                <span>Poids Total : <strong className="text-blue-400">{formatBytes(selectedRecordForModal.collectedBytes)}</strong></span>
                <span>Destination : <strong className="text-white">{selectedRecordForModal.projectRoot}/MEDIAS/COLLECTE/</strong></span>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#1A1D23] text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5">Fichier Rapatrié</th>
                      <th className="px-4 py-2.5">Chemin d'origine</th>
                      <th className="px-4 py-2.5">Destination Physique</th>
                      <th className="px-4 py-2.5 text-right">Poids</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-[#0F1115] font-mono">
                    {selectedRecordForModal.collectedMediaItems.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-500">
                          Aucun fichier individuel enregistré dans les détails.
                        </td>
                      </tr>
                    ) : (
                      selectedRecordForModal.collectedMediaItems.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-900/50">
                          <td className="px-4 py-2.5 text-white font-semibold">
                            <div className="flex items-center space-x-2">
                              {getFileIcon(m.fileType)}
                              <span>{m.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-slate-400 truncate max-w-xs" title={m.originalPath}>
                            {m.originalPath}
                          </td>
                          <td className="px-4 py-2.5 text-emerald-400 truncate max-w-xs" title={m.collectDestinationPath}>
                            {m.collectDestinationPath || `${selectedRecordForModal.projectRoot}/MEDIAS/COLLECTE/${m.name}`}
                          </td>
                          <td className="px-4 py-2.5 text-right text-slate-300 whitespace-nowrap">
                            {formatBytes(m.sizeBytes)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-[#1A1D23] flex justify-end">
              <button
                onClick={() => setSelectedRecordForModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-lg"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
