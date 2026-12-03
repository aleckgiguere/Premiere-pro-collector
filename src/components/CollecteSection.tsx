import React, { useState } from 'react';
import { PackageCheck, ArrowRight, CheckCircle2, RefreshCw, FolderPlus, Download, Check, Sparkles, FolderCheck, AlertCircle } from 'lucide-react';
import { MediaItem, ProjectSummary } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';

interface CollecteSectionProps {
  summary: ProjectSummary;
  mediaToCollect: MediaItem[];
  onCollectAll: () => Promise<void>;
  isCollecting: boolean;
  copyProgress: {
    currentFile: string;
    currentIndex: number;
    totalFiles: number;
    percent: number;
    copiedBytes: number;
  };
  isCollectedSuccess: boolean;
  onOpenScriptModal: () => void;
}

export const CollecteSection: React.FC<CollecteSectionProps> = ({
  summary,
  mediaToCollect,
  onCollectAll,
  isCollecting,
  copyProgress,
  isCollectedSuccess,
  onOpenScriptModal,
}) => {
  const targetFolder = `${summary.projectRoot}/MEDIAS/COLLECTE`;

  return (
    <div id="section-collecte" className="bg-[#13161B] border border-slate-700 rounded-lg p-6 shadow-xl mb-8 relative">
      
      {/* Section Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-700 pb-4 mb-6 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-white">
              Action de Rapatriement Automatique (<span className="text-blue-400 font-mono">MEDIAS/COLLECTE</span>)
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Copiez l'intégralité des médias référencés dans Premiere Pro qui sont dans <span className="text-amber-400 font-mono">DESARCHIVAGE</span> ou hors structure.
          </p>
        </div>

        {/* Script Download Link */}
        <button
          onClick={onOpenScriptModal}
          className="inline-flex items-center space-x-1.5 text-xs text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded border border-blue-500/30 transition-colors self-start md:self-auto font-medium"
          id="btn-script-modal"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Générer un script Terminal / QNAP (.command / .ps1)</span>
        </button>
      </div>

      {/* Target Folder Path Banner */}
      <div className="bg-[#0F1115] border border-slate-700 rounded p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
          <div className="flex items-center space-x-2 text-slate-400">
            <span className="font-semibold text-slate-300">Dossier de Destination :</span>
            <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 font-mono px-2.5 py-1 rounded text-[11px] truncate max-w-md">
              {targetFolder}
            </span>
          </div>
          <span className="text-slate-500 text-[11px]">
            Structure : <span className="text-slate-300 font-mono font-medium">ROOT/MEDIAS/COLLECTE/</span>
          </span>
        </div>
      </div>

      {/* Progress & Status Box */}
      {isCollecting && (
        <div className="bg-blue-950/30 border border-blue-500/50 rounded p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2 text-blue-400 font-semibold text-sm">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
              <span>Copie des fichiers en cours ({copyProgress.currentIndex} / {copyProgress.totalFiles})...</span>
            </div>
            <span className="font-mono text-sm font-bold text-blue-400">{copyProgress.percent}%</span>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-2.5 rounded overflow-hidden mb-3">
            <div
              className="bg-blue-500 h-full transition-all duration-300"
              style={{ width: `${copyProgress.percent}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-between text-xs font-mono text-slate-400 gap-1">
            <span className="truncate">Fichier : {copyProgress.currentFile || 'Initialisation...'}</span>
            <span>Transféré : {formatBytes(copyProgress.copiedBytes)}</span>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {isCollectedSuccess && !isCollecting && (
        <div className="bg-green-950/30 border border-green-500/50 rounded p-5 mb-6">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-green-500/20 text-green-400 rounded shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-green-400">
                Collecte terminée avec succès !
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Tous les {summary.unconsolidatedCount || mediaToCollect.length} médias ont été copiés dans <span className="font-mono font-semibold text-white">{targetFolder}</span>.
              </p>
              <div className="mt-2 text-xs text-green-300 font-semibold flex items-center gap-1 bg-[#0F1115] p-2.5 rounded border border-green-500/30">
                <FolderCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  VOUS POUVEZ MAINTENANT SUPPRIMER DÉFINITIVEMENT LE DOSSIER <span className="font-mono text-amber-400 underline">DESARCHIVAGE</span>.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Primary Action Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="text-xs text-slate-400">
          {summary.unconsolidatedCount > 0 ? (
            <p>
              <span className="text-amber-400 font-bold">{summary.unconsolidatedCount} médias</span> ({formatBytes(summary.unconsolidatedBytes)}) seront copiés vers <span className="text-slate-200 font-mono font-semibold">MEDIAS/COLLECTE</span>.
            </p>
          ) : (
            <p className="text-green-400 font-medium">
              Aucun média restant à rapatrié. Le projet est entièrement conforme !
            </p>
          )}
        </div>

        <button
          onClick={onCollectAll}
          disabled={isCollecting || (summary.unconsolidatedCount === 0 && !isCollectedSuccess)}
          className={`w-full sm:w-auto font-bold text-sm px-8 py-3.5 rounded-lg transition-all shadow-lg flex items-center justify-center space-x-3 ${
            isCollecting
              ? 'bg-blue-800 text-blue-200 cursor-not-allowed opacity-80'
              : summary.unconsolidatedCount === 0
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20 active:scale-[0.99]'
          }`}
          id="btn-collecte-action"
        >
          {isCollecting ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Copie en cours ({copyProgress.percent}%)...</span>
            </>
          ) : summary.unconsolidatedCount === 0 ? (
            <>
              <Check className="w-5 h-5 text-green-400" />
              <span>Collecte déjà effectuée (Projet OK)</span>
            </>
          ) : (
            <>
              <PackageCheck className="w-5 h-5 text-white" />
              <span>COLLECTER LES MÉDIAS</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

      </div>

    </div>
  );
};
