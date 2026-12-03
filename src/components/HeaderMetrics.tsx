import React from 'react';
import { HardDrive, CheckCircle, AlertTriangle, ShieldCheck, Database, FolderMinus, PieChart } from 'lucide-react';
import { ProjectSummary } from '../types';
import { formatBytes } from '../lib/pathAnalyzer';

interface HeaderMetricsProps {
  summary: ProjectSummary;
}

export const HeaderMetrics: React.FC<HeaderMetricsProps> = ({ summary }) => {
  const conformityPercent = summary.totalMediaCount > 0
    ? Math.round((summary.consolidatedCount / summary.totalMediaCount) * 100)
    : 100;

  // Saved storage space on QNAP = Total DESARCHIVAGE folder size - size of media copied
  const savedStorageBytes = Math.max(0, summary.desarchivageTotalFolderBytes - summary.unconsolidatedBytes);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Metric 1: Total Médias Utilisés */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Total Médias Utilisés</span>
          <div className="p-1.5 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20">
            <Database className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-white font-mono flex items-baseline gap-2">
            <span>{summary.totalMediaCount}</span>
            <span className="text-xs font-normal text-slate-400 font-sans">fichiers</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Poids total : {formatBytes(summary.totalBytes)}
          </p>
        </div>
      </div>

      {/* Metric 2: Conformité du Projet */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Médias Conformes</span>
          <div className={`p-1.5 rounded border ${
            conformityPercent === 100
              ? 'bg-green-500/10 text-green-500 border-green-500/20'
              : 'bg-blue-600/10 text-blue-400 border-blue-500/20'
          }`}>
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-green-500 font-mono">
            {summary.consolidatedCount}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {conformityPercent}% du projet ({summary.consolidatedCount}/{summary.totalMediaCount})
          </p>
        </div>
      </div>

      {/* Metric 3: Médias Hors-Structure */}
      <div className={`p-4 rounded-lg border shadow-sm relative overflow-hidden ${
        summary.unconsolidatedCount > 0
          ? 'bg-amber-900/20 border-amber-500/30'
          : 'bg-slate-900/50 border-slate-800'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-bold text-amber-500">Hors-Structure</span>
          <div className={`p-1.5 rounded border ${
            summary.unconsolidatedCount > 0
              ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
              : 'bg-green-500/10 text-green-500 border-green-500/20'
          }`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-amber-500 font-mono">
            {summary.unconsolidatedCount}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {formatBytes(summary.unconsolidatedBytes)} ({summary.desarchivageCount} dans DESARCHIVAGE)
          </p>
        </div>
      </div>

      {/* Metric 4: Espace Économisé */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-4 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">Gain Stockage QNAP</span>
          <div className="p-1.5 bg-blue-600/10 text-blue-400 rounded border border-blue-500/20">
            <FolderMinus className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-2xl font-bold text-blue-400 font-mono">
            {formatBytes(savedStorageBytes)}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Gain potentiel après nettoyage de <span className="font-mono text-[11px] text-amber-500">DESARCHIVAGE</span>
          </p>
        </div>
      </div>

    </div>
  );
};
