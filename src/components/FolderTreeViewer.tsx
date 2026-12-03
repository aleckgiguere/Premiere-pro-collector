import React from 'react';
import { Folder, FileText, Film, FolderCheck, AlertTriangle, ArrowRight, Trash2, CheckCircle2, Server } from 'lucide-react';
import { ProjectSummary } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';

interface FolderTreeViewerProps {
  summary: ProjectSummary;
}

export const FolderTreeViewer: React.FC<FolderTreeViewerProps> = ({ summary }) => {
  return (
    <div className="bg-[#13161B] border border-slate-700 rounded-lg p-5 shadow-xl mb-8">
      
      <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider">
            <Server className="w-4 h-4 text-blue-400" />
            Arborescence QNAP du Projet
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Structure standardisée vs dossier temporaire <span className="text-amber-400 font-mono">DESARCHIVAGE</span>.
          </p>
        </div>
        
        <span className="bg-[#0F1115] border border-slate-700 text-slate-400 font-mono text-xs px-3 py-1 rounded">
          {summary.projectRoot}
        </span>
      </div>

      <div className="bg-[#0F1115] border border-slate-800 rounded p-4 font-mono text-xs text-slate-300 space-y-3">
        
        {/* Project Root Folder */}
        <div className="flex items-center space-x-2 text-white font-bold border-b border-slate-800 pb-2">
          <Folder className="w-4 h-4 text-blue-400 fill-blue-500/20" />
          <span>📁 {summary.projectName || 'PROJET_RACINE'}</span>
        </div>

        {/* Level 1 Subfolders */}
        <div className="pl-6 space-y-2 border-l border-slate-800 ml-2">
          
          {/* EXPORTS */}
          <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-slate-600">├──</span>
              <Folder className="w-4 h-4 text-blue-400 fill-blue-500/20" />
              <span className="font-semibold text-slate-200">EXPORTS/</span>
            </div>
            <span className="text-[11px] text-slate-500">Master, Valids, Web</span>
          </div>

          {/* MEDIAS */}
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded bg-blue-950/20 border border-blue-500/30">
              <div className="flex items-center space-x-2">
                <span className="text-slate-600">├──</span>
                <Folder className="w-4 h-4 text-blue-400 fill-blue-500/30" />
                <span className="font-semibold text-blue-300">MEDIAS/</span>
              </div>
              <span className="text-[11px] text-blue-400">Rushs, Audios, VO</span>
            </div>

            {/* COLLECTE Subfolder */}
            <div className="pl-8 flex items-center justify-between p-2 rounded bg-blue-500/10 border border-blue-500/40 text-blue-200">
              <div className="flex items-center space-x-2">
                <span className="text-slate-600">└──</span>
                <FolderCheck className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-amber-400">COLLECTE/</span>
                <span className="bg-amber-500/20 text-amber-400 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border border-amber-500/30">
                  Destination Rapatriement
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {summary.isCollected ? '✅ Tous les médias rapatriés ici' : 'Prêt à recevoir les médias d desarchivage'}
              </span>
            </div>
          </div>

          {/* PACKAGING */}
          <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-slate-600">├──</span>
              <Folder className="w-4 h-4 text-blue-400 fill-blue-500/20" />
              <span className="font-semibold text-slate-200">PACKAGING/</span>
            </div>
            <span className="text-[11px] text-slate-500">Logos, Titres, MOGRTS</span>
          </div>

          {/* PROJETS */}
          <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="text-slate-600">├──</span>
              <Folder className="w-4 h-4 text-blue-400 fill-blue-500/20" />
              <span className="font-semibold text-slate-200">PROJETS/</span>
              <span className="text-slate-400 font-normal">({summary.prprojFileName})</span>
            </div>
            <span className="text-[11px] text-slate-500">Fichiers .prproj Premiere Pro</span>
          </div>

          {/* DESARCHIVAGE */}
          <div className={`flex items-center justify-between p-2.5 rounded border ${
            summary.desarchivageCount > 0
              ? 'bg-amber-900/20 border-amber-500/40 text-amber-400'
              : 'bg-green-500/10 border-green-500/30 text-green-400'
          }`}>
            <div className="flex items-center space-x-2">
              <span className="text-slate-600">└──</span>
              <AlertTriangle className={`w-4 h-4 ${summary.desarchivageCount > 0 ? 'text-amber-500' : 'text-green-500'}`} />
              <span className="font-bold">DESARCHIVAGE/</span>
            </div>
            
            <div className="flex items-center space-x-2">
              {summary.desarchivageCount > 0 ? (
                <span className="bg-amber-500/20 text-amber-400 text-[10px] px-2 py-0.5 rounded border border-amber-500/40 font-mono font-bold">
                  ⚠️ {summary.desarchivageCount} médias utilisés ici — À supprimer après collecte
                </span>
              ) : (
                <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded border border-green-500/40 font-semibold flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  Prêt pour suppression définitive !
                </span>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
