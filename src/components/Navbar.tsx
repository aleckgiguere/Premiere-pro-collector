import React from 'react';
import { Film, ShieldCheck, AlertTriangle, HelpCircle, History, ArrowLeft } from 'lucide-react';

interface NavbarProps {
  projectName?: string;
  isReadyForArchiving?: boolean;
  unconsolidatedCount?: number;
  hasProjectLoaded: boolean;
  activeView: 'analysis' | 'history';
  historyCount: number;
  onSelectView: (view: 'analysis' | 'history') => void;
  onOpenRules: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isReadyForArchiving,
  unconsolidatedCount = 0,
  hasProjectLoaded,
  activeView,
  historyCount,
  onSelectView,
  onOpenRules,
}) => {
  return (
    <header className="bg-[#1A1D23] border-b border-slate-700 text-slate-300 sticky top-0 z-40 shadow-xl shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: App Title & Logo + Back Button when in History */}
        <div className="flex items-center space-x-3">
          <div
            onClick={() => onSelectView('analysis')}
            className="bg-blue-600 p-2 rounded-md shadow-md shadow-blue-900/30 text-white shrink-0 cursor-pointer hover:bg-blue-500 transition-colors"
            title="Accueil / Analyse"
          >
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white leading-tight">
              Premiere Pro Media Collector
            </h1>
          </div>

          {activeView === 'history' && (
            <button
              onClick={() => onSelectView('analysis')}
              className="ml-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
              id="btn-nav-back-to-analysis"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-blue-400" />
              <span>Retour à l'analyse</span>
            </button>
          )}
        </div>

        {/* Right: Status Badges, History Button & QNAP Rules */}
        <div className="flex items-center space-x-3">
          {hasProjectLoaded && activeView === 'analysis' && (
            <div className="hidden sm:flex items-center space-x-2">
              {isReadyForArchiving ? (
                <div className="flex items-center space-x-1.5 bg-green-500/10 border border-green-500/30 text-green-400 px-3 py-1 rounded text-xs font-mono font-medium">
                  <ShieldCheck className="w-4 h-4 text-green-400" />
                  <span>CONFORME</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 bg-amber-900/20 border border-amber-500/30 text-amber-500 px-3 py-1 rounded text-xs font-mono font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>{unconsolidatedCount} HORS-STRUCTURE</span>
                </div>
              )}
            </div>
          )}

          {/* Historique Button (Not blue by default, blue only when selected) */}
          <button
            onClick={() => onSelectView('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
              activeView === 'history'
                ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-950/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
            }`}
            id="nav-tab-history"
            title="Consulter l'historique des rapatriements"
          >
            <History className="w-3.5 h-3.5" />
            <span>Historique ({historyCount})</span>
          </button>

          {/* Rules Button */}
          <button
            onClick={onOpenRules}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-700"
            title="Règles de sous-dossiers QNAP"
            id="btn-open-rules"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};

