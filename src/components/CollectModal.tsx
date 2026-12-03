import React, { useState } from 'react';
import { X, Copy, Check, Download, Terminal, FolderPlus, ShieldAlert, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { MediaItem } from '../types';
import { generateBashScript, generatePowerShellScript, generateBatchScript } from '../lib/scriptGenerator';
import { formatBytes } from '../lib/pathAnalyzer';

interface CollectModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMedia: MediaItem[];
  projectRoot: string;
  candidateRoots?: string[];
  onUpdateProjectRoot?: (newRoot: string) => void;
  onConfirmMarkAsCollected: () => void;
}

export const CollectModal: React.FC<CollectModalProps> = ({
  isOpen,
  onClose,
  selectedMedia,
  projectRoot,
  candidateRoots = [],
  onUpdateProjectRoot,
  onConfirmMarkAsCollected,
}) => {
  const [collectMode, setCollectMode] = useState<'copy' | 'move'>('copy');
  const [customRoot, setCustomRoot] = useState<string>(projectRoot);
  const [destFolder, setDestFolder] = useState<string>('MEDIAS/COLLECT');
  const [osTab, setOsTab] = useState<'win' | 'mac'>('win');
  const [copied, setCopied] = useState<boolean>(false);

  // Sync prop projectRoot if prop changes
  React.useEffect(() => {
    setCustomRoot(projectRoot);
  }, [projectRoot]);

  if (!isOpen) return null;

  const effectiveRoot = customRoot || projectRoot;
  const totalBytes = selectedMedia.reduce((acc, m) => acc + m.sizeBytes, 0);
  const isArchiveDestination = /03_BANQUE_ARCHIVE|02_PROJETS_FINI|\/ARCHIVES\//i.test(
    effectiveRoot.replace(/\\/g, '/')
  );

  const bashScript = generateBashScript(selectedMedia, effectiveRoot, collectMode, destFolder, candidateRoots);
  const psScript = generatePowerShellScript(selectedMedia, effectiveRoot, collectMode, destFolder, candidateRoots);
  const batScript = generateBatchScript(selectedMedia, effectiveRoot, collectMode, destFolder, candidateRoots);

  const currentScriptText = osTab === 'win' ? psScript : bashScript;

  const handleCopyCommand = () => {
    navigator.clipboard.writeText(currentScriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (type: 'bat' | 'ps1' | 'command') => {
    let content = '';
    let filename = '';
    let mime = 'text/plain;charset=utf-8';

    if (type === 'bat') {
      content = batScript;
      filename = '1_LANCER_COLLECTE_WINDOWS.bat';
    } else if (type === 'ps1') {
      // Windows PowerShell 5.1 requires UTF-8 BOM for proper UTF-8/emoji/accent decoding
      content = '\uFEFF' + psScript;
      filename = 'collecte_medias_powershell.ps1';
    } else {
      content = bashScript;
      filename = '1_LANCER_COLLECTE_MAC.command';
      mime = 'text/x-shellscript;charset=utf-8';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#13161B] border border-slate-700 rounded-xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-700 bg-[#1A1D23] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">
                Collecte Physique des Médias ({selectedMedia.length} fichiers)
              </h3>
              <p className="text-xs text-slate-400">
                Générez le script d'exécution physique pour votre ordinateur / NAS QNAP
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Browser Sandbox Security Note */}
        <div className="bg-amber-500/10 border-b border-amber-500/20 p-4 px-6 text-xs text-amber-300 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div>
              <span className="font-bold text-amber-200">Exécution locale sécurisée via Script :</span>
              <p className="text-slate-300">
                Téléchargez le script en 1-clic ci-dessous : il créera automatiquement le dossier <strong className="text-white font-mono">{destFolder}</strong> et transférera vos fichiers physiques.
              </p>
            </div>
            <p className="text-[11px] text-amber-200/80 pt-1 border-t border-amber-500/20">
              💡 <strong>Astuce "Lecteur introuvable"</strong> : Si Premiere Pro fait référence à un disque externe ou lecteur réseau déconnecté (ex: <code className="font-mono bg-black/40 px-1 rounded">E:\</code> ou <code className="font-mono bg-black/40 px-1 rounded">/Volumes/EXT/</code>), branchez le disque avant de lancer le script. Le script affichera le chemin exact cherché pour chaque fichier.
            </p>
          </div>
        </div>

        {/* Modal Controls */}
        <div className="p-6 space-y-6">
          
          {/* Options: Project Root, Destination Sub-Folder, and Action */}
          <div className="space-y-4">
            
            {/* Row 1: Project Root Path */}
            <div className={`bg-[#0F1115] border rounded-lg p-3.5 ${isArchiveDestination ? 'border-amber-500/60' : 'border-slate-700'}`}>
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Dossier Racine du Projet (Destination exacte de vos fichiers)
              </label>
              <input
                type="text"
                value={customRoot}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomRoot(val);
                  if (onUpdateProjectRoot) onUpdateProjectRoot(val);
                }}
                placeholder="ex: P:\01_PROD\261123_MON_NOUVEAU_PROJET"
                className="w-full bg-[#16191E] border border-slate-700 rounded py-1.5 px-3 text-xs text-white font-mono focus:border-blue-500 focus:outline-none"
              />
              <span className="text-[11px] text-slate-400 mt-1.5 block font-mono">
                Destination finale : <strong className="text-blue-300">{effectiveRoot.replace(/[\/\\]+$/, '')}\{destFolder.replace(/\//g, '\\')}</strong>
              </span>
              {isArchiveDestination && (
                <p className="text-[11px] text-amber-300 mt-1.5 bg-amber-500/10 border border-amber-500/30 rounded px-2.5 py-1.5">
                  ⚠️ Attention : ce chemin pointe vers un dossier d'<strong>archives</strong> (<code className="font-mono">03_BANQUE_ARCHIVES</code> / <code className="font-mono">02_PROJETS_FINI</code>). S'il s'agit d'un nouveau projet, remplacez-le par le dossier de votre nouveau projet !
                </p>
              )}
            </div>

            {/* Row 2: Mode & Sub-Folder */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Mode: Copy vs Move */}
              <div className="bg-[#0F1115] border border-slate-700 rounded-lg p-3.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                  Action sur les fichiers
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCollectMode('copy')}
                    className={`px-3 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                      collectMode === 'copy'
                        ? 'bg-blue-600 border-blue-500 text-white shadow'
                        : 'bg-[#16191E] border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>📦 Copier</span>
                  </button>
                  <button
                    onClick={() => setCollectMode('move')}
                    className={`px-3 py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                      collectMode === 'move'
                        ? 'bg-amber-600 border-amber-500 text-white shadow'
                        : 'bg-[#16191E] border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>✂️ Déplacer (Couper)</span>
                  </button>
                </div>
              </div>

              {/* Destination Sub-Folder */}
              <div className="bg-[#0F1115] border border-slate-700 rounded-lg p-3.5">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2">
                  Sous-dossier de destination (Créé auto)
                </label>
                <input
                  type="text"
                  value={destFolder}
                  onChange={(e) => setDestFolder(e.target.value)}
                  placeholder="MEDIAS/COLLECT"
                  className="w-full bg-[#16191E] border border-slate-700 rounded py-1.5 px-3 text-xs text-white font-mono focus:border-blue-500 focus:outline-none"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Sera créé dans le dossier racine ci-dessus.
                </span>
              </div>

            </div>

          </div>

          {/* OS Choice & Download Script */}
          <div className="bg-[#0F1115] border border-slate-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setOsTab('win')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
                    osTab === 'win'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  💻 Windows (PC / QNAP)
                </button>
                <button
                  onClick={() => setOsTab('mac')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${
                    osTab === 'mac'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🍏 Mac (macOS / Terminal)
                </button>
              </div>

              <span className="text-xs font-mono text-slate-400">
                Poids total : <strong className="text-white">{formatBytes(totalBytes)}</strong>
              </span>
            </div>

            {/* Download Buttons */}
            <div className="space-y-3">
              <p className="text-xs text-slate-300 font-medium">
                {osTab === 'win'
                  ? "Téléchargez le script d'exécution automatique pour Windows :"
                  : "Téléchargez le fichier de commande pour Mac :"}
              </p>

              {osTab === 'win' ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleDownload('bat')}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-2 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Télécharger 1_LANCER_COLLECTE_WINDOWS.bat (1-Clic)</span>
                    </button>

                    <button
                      onClick={() => handleDownload('ps1')}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Format PowerShell (.ps1)</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Utilisez de préférence le fichier <strong className="text-slate-300">.bat</strong> (contourne automatiquement la restriction de sécurité PowerShell). Si vous utilisez le <code className="font-mono text-slate-400">.ps1</code> manuellement : <code className="font-mono bg-black/40 px-1 rounded text-slate-300">powershell -ExecutionPolicy Bypass -File .\collecte_medias_powershell.ps1</code>
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownload('command')}
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-2 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Télécharger 1_LANCER_COLLECTE_MAC.command (1-Clic)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Script Code Preview & Copy */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-blue-400" />
                  <span>Aperçu du script de commande ({osTab === 'win' ? 'PowerShell' : 'Bash'}) :</span>
                </span>
                <button
                  onClick={handleCopyCommand}
                  className="text-xs text-blue-400 hover:text-blue-300 font-mono flex items-center gap-1 underline"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Commande copiée !' : 'Copier la commande'}</span>
                </button>
              </div>

              <div className="bg-[#090A0D] border border-slate-800 rounded p-3 font-mono text-[11px] text-blue-300 max-h-36 overflow-y-auto">
                <pre className="whitespace-pre-wrap select-all">{currentScriptText}</pre>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 border-t border-slate-700 bg-[#1A1D23] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Une fois le script exécuté sur votre machine :
          </p>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition-colors"
            >
              Fermer
            </button>

            <button
              onClick={() => {
                onConfirmMarkAsCollected();
                onClose();
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors shadow-lg shadow-blue-900/30 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Marquer comme collecté dans l'app</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
