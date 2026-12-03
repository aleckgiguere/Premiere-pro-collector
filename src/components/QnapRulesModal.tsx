import React from 'react';
import { X, CheckCircle2, AlertTriangle, FolderPlus, Server, FolderCheck } from 'lucide-react';

interface QnapRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QnapRulesModal: React.FC<QnapRulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#13161B] border border-slate-700 rounded-lg w-full max-w-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700 bg-[#1A1D23] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">Workflow & Structure QNAP de Production</h3>
              <p className="text-xs text-slate-400">Règles de sous-dossiers et procédure de désarchivage</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-300 leading-relaxed max-h-[75vh] overflow-y-auto">
          
          {/* Rule 1: The 4 Standard Folders */}
          <div className="bg-[#0F1115] p-4 rounded border border-slate-700 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              1. Les 4 Sous-dossiers Officiels du Projet
            </h4>
            <p className="text-slate-400">
              Chaque projet sur votre serveur QNAP doit contenir exclusivement les 4 dossiers autorisés suivants à la racine :
            </p>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1">
              <div className="bg-[#16191E] p-2 rounded border border-slate-700 text-green-400 font-semibold">
                📁 EXPORTS (Masters, Livrables)
              </div>
              <div className="bg-[#16191E] p-2 rounded border border-slate-700 text-green-400 font-semibold">
                📁 MEDIAS (Rushs, Audios, VO, SFX)
              </div>
              <div className="bg-[#16191E] p-2 rounded border border-slate-700 text-green-400 font-semibold">
                📁 PACKAGING (Titres, Logos, MOGRTs)
              </div>
              <div className="bg-[#16191E] p-2 rounded border border-slate-700 text-green-400 font-semibold">
                📁 PROJETS (Fichiers .prproj)
              </div>
            </div>
          </div>

          {/* Rule 2: DESARCHIVAGE */}
          <div className="bg-[#0F1115] p-4 rounded border border-amber-500/30 space-y-2">
            <h4 className="font-bold text-amber-400 flex items-center gap-2 text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              2. Le Dossier Temporaire DESARCHIVAGE
            </h4>
            <p className="text-slate-300">
              Lorsque vous rapatriez d'anciens projets pour réutiliser certains rushs ou éléments graphiques, vous créez un dossier temporaire nommé :
              <span className="font-mono text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30 ml-1">DESARCHIVAGE</span>.
            </p>
            <p className="text-slate-400">
              Comme ce dossier est souvent très volumineux (plusieurs centaines de Go), l'objectif avant d'archiver le projet actuel est de ne conserver <strong className="text-slate-200">que les médias réellement importés et montés dans Premiere Pro</strong>.
            </p>
          </div>

          {/* Rule 3: Single-click COLLECTE */}
          <div className="bg-[#0F1115] p-4 rounded border border-blue-500/30 space-y-2">
            <h4 className="font-bold text-blue-400 flex items-center gap-2 text-xs uppercase tracking-wider">
              <FolderPlus className="w-4 h-4 text-blue-400" />
              3. Rapatriement Automatique dans MEDIAS/COLLECTE
            </h4>
            <p className="text-slate-300">
              L'outil analyse votre projet <span className="font-mono text-blue-400 font-semibold">.prproj</span> et identifie 100% des fichiers médias qui se trouvent dans <span className="font-mono text-amber-400 font-semibold">DESARCHIVAGE</span> ou sur votre Bureau/Téléchargements.
            </p>
            <p className="text-slate-400">
              En cliquant sur le bouton de collecte, l'application copie tous ces médias vers <span className="font-mono text-blue-400 font-bold">MEDIAS/COLLECTE</span>. Dès l'avis de confirmation affiché, vous pouvez supprimer définitivement le dossier <span className="font-mono text-amber-400 font-bold">DESARCHIVAGE</span> en toute sérénité !
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 bg-[#1A1D23] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded border border-blue-500/30"
          >
            Compris !
          </button>
        </div>

      </div>
    </div>
  );
};
