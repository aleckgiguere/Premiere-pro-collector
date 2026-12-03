import React from 'react';
import { AlertTriangle, ShieldCheck, Trash2, CheckCircle2, ArrowDown, FolderCheck, Sparkles } from 'lucide-react';
import { ProjectSummary } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';

interface SafetyAlertBannerProps {
  summary: ProjectSummary;
  onScrollToCollecte: () => void;
}

export const SafetyAlertBanner: React.FC<SafetyAlertBannerProps> = ({
  summary,
  onScrollToCollecte,
}) => {
  if (summary.unconsolidatedCount === 0) {
    return (
      <div className="bg-[#13161B] border border-green-500/30 rounded-lg p-5 mb-6 shadow-md relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start space-x-4">
            <div className="p-2.5 bg-green-500/10 text-green-500 rounded border border-green-500/30 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-green-500/20 text-green-400 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border border-green-500/30 tracking-wider">
                  SÉCURITÉ VALIDÉE
                </span>
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                  Toutes les sources sont sécurisées
                </span>
              </div>
              <h2 className="text-base font-bold text-white mt-1">
                Projet Premiere Pro 100% Consolidé !
              </h2>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                Tous les {summary.totalMediaCount} médias utilisés dans le projet se trouvent désormais dans vos sous-dossiers autorisés (<span className="font-mono font-semibold text-blue-400">EXPORTS</span>, <span className="font-mono font-semibold text-blue-400">MEDIAS</span>, <span className="font-mono font-semibold text-blue-400">PACKAGING</span>, <span className="font-mono font-semibold text-blue-400">PROJETS</span>).
              </p>
              
              {/* Highlight box regarding deletion of DESARCHIVAGE */}
              <div className="mt-3 bg-[#0F1115] border border-green-500/30 rounded p-3 flex items-center space-x-3">
                <FolderCheck className="w-5 h-5 text-green-400 shrink-0" />
                <p className="text-xs text-slate-200 font-semibold">
                  VOUS POUVEZ DÉSORMAIS SUPPRIMER DÉFINITIVEMENT LE DOSSIER <span className="font-mono underline text-amber-400">DESARCHIVAGE</span> SUR VOTRE QNAP !
                  <span className="block font-normal text-slate-400 text-[11px] mt-0.5">
                    Gain de stockage estimé sur votre serveur : {formatBytes(summary.desarchivageTotalFolderBytes)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0F1115] border border-green-500/30 rounded p-3 text-center shrink-0 w-full md:w-auto">
            <span className="text-[10px] uppercase text-slate-500 block">Dossier DESARCHIVAGE</span>
            <span className="inline-flex items-center space-x-1 text-xs font-bold font-mono text-green-400 mt-1 bg-green-500/10 border border-green-500/30 px-3 py-1 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>OK POUR SUPPRESSION</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#13161B] border border-amber-500/40 rounded-lg p-5 mb-6 shadow-md relative overflow-hidden">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        
        <div className="flex items-start space-x-4">
          <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded border border-amber-500/30 shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-amber-500/20 text-amber-400 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border border-amber-500/30 tracking-wider">
                ATTENTION AVANT ARCHIVAGE
              </span>
              <span className="text-xs text-amber-400 font-mono font-semibold">
                {summary.unconsolidatedCount} média{summary.unconsolidatedCount > 1 ? 's' : ''} à rapatrier
              </span>
            </div>
            
            <h2 className="text-base font-bold text-white mt-1">
              Des médias utilisés sont situés hors des dossiers autorisés !
            </h2>

            <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-3xl">
              Votre projet utilise <span className="font-semibold text-amber-400">{summary.desarchivageCount} fichier(s)</span> situés dans <span className="font-mono text-amber-400 font-semibold">DESARCHIVAGE</span> 
              {summary.externalCount > 0 && <span> et <span className="font-semibold text-amber-400">{summary.externalCount} fichier(s)</span> situés hors du projet (ex: Bureau, Téléchargements)</span>}.
              <span className="block mt-1 text-slate-200 font-medium">
                Ne supprimez pas le dossier DESARCHIVAGE avant d'avoir rapatrié ces médias vers <span className="font-mono text-blue-400 font-bold">MEDIAS/COLLECTE</span>.
              </span>
            </p>
          </div>
        </div>

        {/* CTA Scroll to Collecte Button */}
        <div className="shrink-0 w-full md:w-auto">
          <button
            onClick={onScrollToCollecte}
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-3 rounded transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
            id="btn-scroll-to-collecte"
          >
            <span>Rapatrier les médias ({summary.unconsolidatedCount})</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
