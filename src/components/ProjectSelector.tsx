import React, { useState, useRef } from 'react';
import { FileCode, CheckCircle2, FolderOpen, AlertTriangle } from 'lucide-react';

interface ProjectSelectorProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  loadedProjectName?: string;
  prprojFileName?: string;
  projectRoot?: string;
  candidateRoots?: string[];
  onUpdateProjectRoot?: (newRoot: string) => void;
  totalMediaCount?: number;
  unconsolidatedCount?: number;
}

export const ProjectSelector: React.FC<ProjectSelectorProps> = ({
  onFileSelect,
  isLoading,
  loadedProjectName,
  prprojFileName,
  projectRoot,
  candidateRoots = [],
  onUpdateProjectRoot,
  totalMediaCount,
  unconsolidatedCount,
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.toLowerCase().endsWith('.prproj') || file.name.toLowerCase().endsWith('.xml')) {
        onFileSelect(file);
      } else {
        alert('Veuillez déposer un fichier de projet Premiere Pro (.prproj).');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const isArchiveRoot =
    !!projectRoot &&
    /03_BANQUE_ARCHIVE|02_PROJETS_FINI|\/ARCHIVES\//i.test(projectRoot.replace(/\\/g, '/'));

  return (
    <div className="bg-[#13161B] border border-slate-700 rounded-lg p-6 shadow-xl mb-6">
      
      {/* Loaded Project Summary Header */}
      {loadedProjectName && (
        <div className="bg-[#0F1115] border border-slate-700 rounded-md p-4 mb-4 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2.5">
              <span className="p-1.5 bg-blue-600/20 text-blue-400 rounded border border-blue-500/30">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <span className="text-xs text-slate-400">
                  Projet Actif {prprojFileName ? `(${prprojFileName})` : ''} :
                </span>
                <h3 className="text-sm font-bold text-white font-mono">{loadedProjectName}</h3>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="text-slate-400">{totalMediaCount} médias au total</span>
              <span className="text-slate-700">•</span>
              {unconsolidatedCount !== undefined && unconsolidatedCount > 0 ? (
                <span className="text-amber-400 font-semibold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                  {unconsolidatedCount} hors structure
                </span>
              ) : (
                <span className="text-green-400 font-semibold bg-green-500/10 border border-green-500/30 px-2 py-0.5 rounded">
                  Tous conformes
                </span>
              )}
            </div>
          </div>

          {projectRoot !== undefined && onUpdateProjectRoot && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-blue-400" />
                  <span>Dossier Racine du Projet (Destination de MEDIAS/COLLECT) :</span>
                </label>
              </div>
              <input
                type="text"
                value={projectRoot}
                onChange={(e) => onUpdateProjectRoot(e.target.value)}
                placeholder="ex: P:\01_PROD\261123_MON_NOUVEAU_PROJET"
                className={`w-full bg-[#16191E] border rounded py-1.5 px-3 text-xs text-white font-mono focus:outline-none ${
                  isArchiveRoot
                    ? 'border-amber-500/60 focus:border-amber-400'
                    : 'border-slate-700 focus:border-blue-500'
                }`}
              />
              {isArchiveRoot && (
                <div className="flex items-start gap-2 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded p-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Ce chemin pointe vers un dossier d'archives (<code className="font-mono">03_BANQUE_ARCHIVES</code> / <code className="font-mono">02_PROJETS_FINI</code>). S'il s'agit d'un <strong>nouveau projet</strong>, remplacez le chemin ci-dessus par le vrai dossier de votre nouveau projet (le navigateur ne connaît pas le chemin complet sur votre disque).
                  </span>
                </div>
              )}
              {candidateRoots.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] text-slate-500">Chemins détectés dans le .prproj :</span>
                  {candidateRoots.map((cand) => (
                    <button
                      key={cand}
                      type="button"
                      onClick={() => onUpdateProjectRoot(cand)}
                      className={`text-[11px] font-mono px-2 py-0.5 rounded border transition-colors ${
                        cand.toLowerCase() === projectRoot.toLowerCase()
                          ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                          : 'bg-[#16191E] border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                      }`}
                    >
                      {cand}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-500/10'
            : 'border-slate-700 bg-[#0F1115] hover:border-slate-600'
        }`}
        id="dropzone-prproj"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".prproj,.xml"
          className="hidden"
          id="file-input-prproj"
        />
        <div className="w-12 h-12 bg-blue-600/10 text-blue-400 rounded-lg flex items-center justify-center mx-auto mb-3 border border-blue-500/20">
          <FileCode className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-200">
          Glissez-déposez votre fichier de projet Premiere Pro (<span className="text-blue-400 font-mono">.prproj</span>)
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Ou cliquez ici pour sélectionner un fichier
        </p>
      </div>

    </div>
  );
};
