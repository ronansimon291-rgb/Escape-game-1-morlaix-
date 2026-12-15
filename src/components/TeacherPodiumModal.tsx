import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  PlusCircle,
  Settings,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  decodeVictoryCode,
  formatTimeMMSS,
  rankPodiumEntries,
} from '../game/engine';
import type { PodiumEntry, TeacherSettings } from '../game/types';
import {
  buildStandaloneHtml,
  collectEmbeddedImages,
} from '../utils/exportStandaloneHtml';
import { MedalEmblem } from './BrandEmblem';

interface TeacherPodiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: PodiumEntry[];
  settings: TeacherSettings;
  onAddVerifiedEntry: (entry: PodiumEntry) => void;
  onRemoveEntry: (id: string) => void;
  onClearPodium: () => void;
  onUpdateSettings: (next: TeacherSettings) => void;
}

export const TeacherPodiumModal: React.FC<TeacherPodiumModalProps> = ({
  isOpen,
  onClose,
  entries,
  settings,
  onAddVerifiedEntry,
  onRemoveEntry,
  onClearPodium,
  onUpdateSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'podium' | 'export'>('podium');
  const [codeInput, setCodeInput] = useState('');
  const [verifyFeedback, setVerifyFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const ranked = rankPodiumEntries(entries);

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    const parsed = decodeVictoryCode(cleaned);
    if (!parsed) {
      setVerifyFeedback({
        type: 'err',
        text: 'Code Chrono invalide ou modifié : la signature de sécurité ne correspond pas.',
      });
      return;
    }

    if (entries.some((item) => item.victoryCode === cleaned)) {
      setVerifyFeedback({
        type: 'err',
        text: 'Ce Code Chrono est déjà enregistré sur le podium.',
      });
      return;
    }

    const newEntry: PodiumEntry = {
      id: `verified-${Date.now()}`,
      teamName: parsed.teamName,
      track: parsed.track,
      netSeconds: parsed.netSeconds,
      rawSeconds: parsed.netSeconds,
      penaltySeconds: 0,
      bonusSeconds: 0,
      detoursCount: parsed.detoursCount,
      hintsUsed: parsed.hintsUsed,
      score: Math.max(100, 1000 - parsed.detoursCount * 90 - Math.floor(parsed.netSeconds / 6)),
      victoryCode: cleaned,
      completedAt: new Date().toISOString(),
    };

    onAddVerifiedEntry(newEntry);
    setCodeInput('');
    setVerifyFeedback({
      type: 'ok',
      text: `Binôme ${parsed.teamName} certifié (${formatTimeMMSS(parsed.netSeconds)} · ${parsed.detoursCount} détour) et classé !`,
    });
  };

  const handleDownloadStandaloneHtml = async () => {
    setIsExporting(true);
    setExportStatus('Encodage des illustrations Cyber-Noël et assemblage du fichier autonome…');
    try {
      const embeddedImages = await collectEmbeddedImages();
      const html = buildStandaloneHtml(settings, embeddedImages);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportStatus(
        'Fichier autonome « index.html » téléchargé ! Déposez-le dans un dépôt GitHub et activez GitHub Pages.',
      );
    } catch {
      setExportStatus('Erreur lors de la génération du fichier HTML.');
    } finally {
      setIsExporting(false);
    }
  };

  const updateRewardField = (
    idx: 0 | 1 | 2,
    field: 'title' | 'prize',
    value: string,
  ) => {
    const nextRewards = [...settings.rewards] as TeacherSettings['rewards'];
    nextRewards[idx] = { ...nextRewards[idx], [field]: value };
    onUpdateSettings({ ...settings, rewards: nextRewards });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-podium-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040B14]/86"
    >
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#11243E] border border-sky-200/20 rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.72)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#0B192C] border-b border-sky-200/15">
          <div>
            <h2 id="teacher-podium-title" className="font-[Montserrat] font-extrabold text-lg sm:text-xl text-white">
              Podium Top 3 &amp; Export HTML Autonome (GitHub)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Classement certifié pour amphithéâtre et téléchargement clé-en-main pour GitHub Pages
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau podium et enseignant"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#162E4D] hover:bg-[#1F3F68] text-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="px-6 pt-4 bg-[#0E1F36] border-b border-sky-200/10 flex items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'podium'}
            onClick={() => setActiveTab('podium')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-[Montserrat] font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'podium'
                ? 'border-[#F4B400] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4 text-[#F4B400]" />
            <span>Podium Top 3 &amp; Vérificateur</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'export'}
            onClick={() => setActiveTab('export')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-[Montserrat] font-bold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'export'
                ? 'border-[#1E88E5] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4 text-[#60B4FF]" />
            <span>Récompenses, Padlet &amp; Export GitHub</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {activeTab === 'podium' && (
            <>
              {/* Top 3 Medal Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {([0, 1, 2] as const).map((idx) => {
                  const reward = settings.rewards[idx];
                  const entry = ranked[idx];
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#07111F]/90 border border-sky-200/15 flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <MedalEmblem rank={reward.rank} size={38} />
                        <span className="font-mono font-bold text-lg text-[#F4B400] tabular-nums">
                          {entry ? formatTimeMMSS(entry.netSeconds) : '—'}
                        </span>
                      </div>
                      <div>
                        <div className="font-[Montserrat] font-extrabold text-base text-white truncate">
                          {entry ? entry.teamName : 'En attente…'}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {entry
                            ? `${entry.track === 'general' ? 'Bac Général' : 'Lycée Pro'} · ${entry.detoursCount} détour(s)`
                            : reward.title}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-sky-200/10 text-xs text-amber-100/90 leading-snug">
                        {reward.prize}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Verify Student Victory Code Form */}
              <form
                onSubmit={handleVerifyCode}
                className="p-4 rounded-xl bg-[#0B192C] border border-sky-200/15 flex flex-col gap-3"
              >
                <label
                  htmlFor="verify-code-input"
                  className="font-[Montserrat] font-bold text-sm text-white"
                >
                  Enregistrer un binôme via son Code Chrono Certifié (Mode Amphithéâtre)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="verify-code-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="Ex : SANTA-G-0842-0D0H-RENNE07-XXXX"
                    className="flex-1 px-4 py-2.5 rounded-lg bg-[#07111F] border border-sky-200/20 font-mono text-sm text-white placeholder-slate-500 uppercase focus:outline-none focus:border-[#F4B400]"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4B400] hover:bg-[#DFA500] text-[#07111F] font-[Montserrat] font-extrabold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Vérifier &amp; Classer</span>
                  </button>
                </div>

                {verifyFeedback && (
                  <div
                    role="status"
                    className={`text-xs sm:text-sm font-medium ${
                      verifyFeedback.type === 'ok' ? 'text-[#34D399]' : 'text-[#FF7B88]'
                    }`}
                  >
                    {verifyFeedback.text}
                  </div>
                )}
              </form>

              {/* Full Ranked Table */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[Montserrat] font-bold text-sm text-slate-300 uppercase tracking-wider">
                    Classement complet ({ranked.length} binôme{ranked.length > 1 ? 's' : ''})
                  </h3>
                  {ranked.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearPodium}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A96] hover:text-red-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Vider le podium (nouvelle séance)</span>
                    </button>
                  )}
                </div>

                {ranked.length === 0 ? (
                  <div className="p-6 text-center rounded-lg bg-[#07111F]/70 border border-sky-200/10 text-sm text-slate-400">
                    Aucun binôme classé pour cette séance. Terminez la mission ou saisissez un Code Chrono ci-dessus.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-sky-200/12">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#07111F] text-slate-400 text-xs uppercase">
                        <tr>
                          <th className="px-3.5 py-2.5">Rang</th>
                          <th className="px-3.5 py-2.5">Binôme</th>
                          <th className="px-3.5 py-2.5">Filière</th>
                          <th className="px-3.5 py-2.5">Chrono net</th>
                          <th className="px-3.5 py-2.5">Détours</th>
                          <th className="px-3.5 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-200/10 bg-[#0B192C]/80">
                        {ranked.map((entry, idx) => (
                          <tr key={entry.id}>
                            <td className="px-3.5 py-2.5 font-mono font-bold tabular-nums text-[#F4B400]">
                              #{idx + 1}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-white">
                              {entry.teamName}
                              {entry.isDemo && (
                                <span className="ml-2 text-[11px] font-normal text-slate-400">
                                  (démo)
                                </span>
                              )}
                            </td>
                            <td className="px-3.5 py-2.5 text-slate-300">
                              {entry.track === 'general' ? 'Bac Général' : 'Lycée Pro'}
                            </td>
                            <td className="px-3.5 py-2.5 font-mono font-bold tabular-nums text-white">
                              {formatTimeMMSS(entry.netSeconds)}
                            </td>
                            <td className="px-3.5 py-2.5 font-mono tabular-nums text-slate-300">
                              {entry.detoursCount}
                            </td>
                            <td className="px-3.5 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => onRemoveEntry(entry.id)}
                                aria-label={`Retirer ${entry.teamName} du podium`}
                                className="text-slate-400 hover:text-[#FF7B88] p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'export' && (
            <>
              {/* Standalone GitHub HTML Export Callout */}
              <div className="p-5 rounded-xl bg-[#07111F] border border-[#1E8A5B]/55 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="max-w-xl">
                    <h3 className="font-[Montserrat] font-extrabold text-base sm:text-lg text-white">
                      Télécharger le fichier HTML autonome pour GitHub Pages
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      Génère un unique fichier <span className="font-mono text-white">index.html</span> 100 % autonome
                      (illustrations Cyber-Noël, 4 animations GIF humoristiques, 4 pare-feu, 4 sas de quarantaine,
                      vos liens Digipad/Padlet et vos 3 récompenses). Aucun serveur requis : déposez-le sur GitHub et activez Pages !
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleDownloadStandaloneHtml}
                    className="min-h-[52px] inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#1E8A5B] hover:bg-[#19784E] disabled:opacity-50 text-white font-[Montserrat] font-extrabold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isExporting ? 'Génération…' : 'Télécharger index.html autonome'}</span>
                  </button>
                </div>

                {exportStatus && (
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#34D399] font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{exportStatus}</span>
                  </div>
                )}
              </div>

              {/* Padlet / Digipad Links */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="padlet-fw3-url"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
                    >
                      Lien Mur Collaboratif · Énigme 3 (RACTIF)
                    </label>
                    <input
                      id="padlet-fw3-url"
                      type="url"
                      value={settings.padletEnigme3Url}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, padletEnigme3Url: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-sky-200/20 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="padlet-fw4-url"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
                    >
                      Lien Mur Collaboratif · Énigme 4 (Signal)
                    </label>
                    <input
                      id="padlet-fw4-url"
                      type="url"
                      value={settings.padletEnigme4Url}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, padletEnigme4Url: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-sky-200/20 text-sm text-white"
                    />
                  </div>
                </div>

                {(/^https?:\/\/digipad\.app\/p\/\d+\/?$/i.test(settings.padletEnigme3Url.trim()) ||
                  /^https?:\/\/digipad\.app\/p\/\d+\/?$/i.test(settings.padletEnigme4Url.trim())) ? (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#F57C00]/15 border border-[#F57C00]/55 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#F57C00] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Attention · Lien Digipad incomplet détecté :</strong>{' '}
                      il manque la clé d’accès en fin d’URL (format{' '}
                      <code className="text-[#FDE68A]">https://digipad.app/p/ID/Cle</code>). Collez le lien de partage
                      complet depuis Digipad avant d’exporter vers GitHub.
                    </div>
                  </div>
                ) : (
                  /^https?:\/\/digipad\.app\/p\/\d+\/[a-z0-9]+/i.test(settings.padletEnigme3Url.trim()) &&
                  /^https?:\/\/digipad\.app\/p\/\d+\/[a-z0-9]+/i.test(settings.padletEnigme4Url.trim()) && (
                    <div className="p-3 rounded-lg bg-[#1E8A5B]/15 border border-[#34D399]/40 text-xs sm:text-sm text-emerald-100 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                      <span>
                        Lien Digipad complet vérifié : le mur collaboratif est intégré directement en{' '}
                        <code className="text-white">iframe</code> dans les énigmes 3 et 4 (et dans le fichier GitHub).
                      </span>
                    </div>
                  )
                )}
              </div>

              {/* Customize Top 3 Rewards */}
              <div className="flex flex-col gap-3">
                <h3 className="font-[Montserrat] font-bold text-sm uppercase tracking-wider text-slate-300">
                  Personnaliser les récompenses des 3 binômes les plus rapides
                </h3>
                {([0, 1, 2] as const).map((idx) => {
                  const reward = settings.rewards[idx];
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-lg bg-[#07111F]/80 border border-sky-200/12 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <MedalEmblem rank={reward.rank} size={30} />
                        <span className="font-[Montserrat] font-bold text-xs text-white">
                          {reward.medal}
                        </span>
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          aria-label={`Titre récompense rang ${reward.rank}`}
                          value={reward.title}
                          onChange={(e) => updateRewardField(idx, 'title', e.target.value)}
                          className="w-full px-3 py-2 rounded-md bg-[#11243E] border border-sky-200/15 text-xs sm:text-sm text-white"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          aria-label={`Lot récompense rang ${reward.rank}`}
                          value={reward.prize}
                          onChange={(e) => updateRewardField(idx, 'prize', e.target.value)}
                          className="w-full px-3 py-2 rounded-md bg-[#11243E] border border-sky-200/15 text-xs sm:text-sm text-white"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="text-xs text-slate-400 flex items-center gap-2">
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Astuce GitHub Pages : créez un dépôt public, ajoutez le fichier téléchargé{' '}
                  <code className="text-slate-200">index.html</code>, puis activez Settings → Pages → Branch main.
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
