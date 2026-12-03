import React, { useState } from 'react';
import { X, Copy, Check, Download, Terminal, FileCode, FileSpreadsheet } from 'lucide-react';
import { MediaItem, ProjectSummary } from '../types';
import { generateBashScript, generatePowerShellScript, generateCsvReport } from '../lib/scriptGenerator';

interface ScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: ProjectSummary;
  mediaToCollect: MediaItem[];
  allMedia: MediaItem[];
}

export const ScriptModal: React.FC<ScriptModalProps> = ({
  isOpen,
  onClose,
  summary,
  mediaToCollect,
  allMedia,
}) => {
  const [activeTab, setActiveTab] = useState<'mac' | 'win' | 'csv'>('mac');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const macScript = generateBashScript(mediaToCollect, summary.projectRoot);
  const winScript = generatePowerShellScript(mediaToCollect, summary.projectRoot);
  const csvReport = generateCsvReport(allMedia);

  const getCurrentText = () => {
    if (activeTab === 'mac') return macScript;
    if (activeTab === 'win') return winScript;
    return csvReport;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCurrentText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = getCurrentText();
    let filename = 'collecte_medias_qnap.command';
    let mimeType = 'text/x-shellscript';

    if (activeTab === 'win') {
      filename = 'collecte_medias_qnap.ps1';
      mimeType = 'text/plain';
    } else if (activeTab === 'csv') {
      filename = 'rapport_audit_medias_qnap.csv';
      mimeType = 'text/csv';
    }

    const blob = new Blob([text], { type: mimeType });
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
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#13161B] border border-slate-700 rounded-lg w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-700 bg-[#1A1D23] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">Scripts & Rapports d'Audit pour QNAP</h3>
              <p className="text-xs text-slate-400">Exécutez la collecte directement dans le terminal de votre Mac / PC</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="p-4 bg-[#0F1115] border-b border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('mac')}
              className={`px-3 py-1.5 rounded font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'mac'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#16191E] text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>macOS (.command / zsh)</span>
            </button>

            <button
              onClick={() => setActiveTab('win')}
              className={`px-3 py-1.5 rounded font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'win'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#16191E] text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Windows PowerShell (.ps1)</span>
            </button>

            <button
              onClick={() => setActiveTab('csv')}
              className={`px-3 py-1.5 rounded font-medium flex items-center gap-1.5 transition-colors ${
                activeTab === 'csv'
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#16191E] text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Rapport CSV</span>
            </button>
          </div>

          {/* Copy & Download Actions */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié !' : 'Copier'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Télécharger le fichier</span>
            </button>
          </div>
        </div>

        {/* Script Content */}
        <div className="p-4 flex-1 overflow-y-auto bg-[#0F1115] font-mono text-xs text-blue-300">
          <pre className="whitespace-pre-wrap leading-relaxed select-all font-mono">
            {getCurrentText()}
          </pre>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-700 bg-[#1A1D23] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded border border-slate-700"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};
