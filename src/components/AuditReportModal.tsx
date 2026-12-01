import React from 'react';
import {
  CheckCircle2,
  Circle,
  Download,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { AUDIT_CHECKPOINTS } from '../data/auditData';
import { AuditAnswerRecord, AuditCheckpoint } from '../types/factory';

interface AuditReportModalProps {
  answers: Record<string, AuditAnswerRecord>;
  onJumpToCheckpoint: (cp: AuditCheckpoint) => void;
  onResetAudit: () => void;
  onClose: () => void;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({
  answers,
  onJumpToCheckpoint,
  onResetAudit,
  onClose,
}) => {
  const totalCheckpoints = AUDIT_CHECKPOINTS.length;
  const completedList = Object.values(answers);
  const correctCount = completedList.filter((a) => a.isCorrect).length;
  const totalPoints = completedList.reduce((acc, a) => acc + a.pointsEarned, 0);
  const maxPoints = AUDIT_CHECKPOINTS.reduce((acc, c) => acc + c.points, 0);
  const percentage =
    maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  const isComplete = completedList.length === totalCheckpoints;

  const getOpinionLabel = () => {
    if (!isComplete) return 'Pemeriksaan Sedang Berjalan';
    if (percentage >= 85) return 'Sangat Memuaskan · Kertas Kerja Lengkap';
    if (percentage >= 65) return 'Baik · Beberapa Prosedur Perlu Review';
    return 'Perlu Pendalaman Prosedur Audit Persediaan';
  };

  const handleExport = () => {
    const payload = {
      perusahaan: 'PT. ABC (Manufaktur Mebel & Sofa)',
      tanggalAudit: '31 Desember 2026',
      ringkasan: {
        selesai: `${completedList.length}/${totalCheckpoints}`,
        tepat: correctCount,
        skor: `${totalPoints}/${maxPoints} (${percentage}%)`,
        kesimpulan: getOpinionLabel(),
      },
      detailTemuan: AUDIT_CHECKPOINTS.map((cp) => ({
        kode: cp.code,
        zona: cp.zoneName,
        prosedur: cp.procedureLabel,
        judul: cp.title,
        status: answers[cp.id]
          ? answers[cp.id].isCorrect
            ? 'Tepat'
            : 'Perlu Koreksi'
          : 'Belum Diperiksa',
        poin: answers[cp.id]?.pointsEarned ?? 0,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-praktikum-audit-pt-abc.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-[#0f172a] border border-slate-700/90 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div>
            <div className="text-xs text-amber-400 font-medium mb-1">
              Kertas Kerja Induk · Per 31 Desember 2026
            </div>
            <h2
              id="report-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              Ringkasan Praktikum Audit PT. ABC
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Laporan"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-3 gap-3 px-6 py-4 bg-slate-900/50 border-b border-slate-800">
          <div>
            <div className="text-xs text-slate-400">Titik Diperiksa</div>
            <div className="text-xl font-bold text-white font-mono-num mt-0.5">
              {completedList.length} / {totalCheckpoints}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Analisis Tepat</div>
            <div className="text-xl font-bold text-emerald-400 font-mono-num mt-0.5">
              {correctCount} / {completedList.length || 0}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Skor Praktikum</div>
            <div className="text-xl font-bold text-amber-400 font-mono-num mt-0.5">
              {totalPoints} / {maxPoints}{' '}
              <span className="text-xs font-normal text-slate-400">
                ({percentage}%)
              </span>
            </div>
          </div>
        </div>

        {/* Checklist Table */}
        <div className="flex-1 overflow-y-auto px-6 py-4 catalog-scroll">
          <div className="text-xs font-medium text-slate-300 mb-3">
            {getOpinionLabel()} — klik baris di bawah untuk langsung menuju titik
            audit di denah 3D.
          </div>

          <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden">
            {AUDIT_CHECKPOINTS.map((cp) => {
              const rec = answers[cp.id];
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => onJumpToCheckpoint(cp)}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3 bg-slate-900/60 hover:bg-slate-800/80 text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0">
                      {!rec ? (
                        <Circle className="w-4 h-4 text-slate-500" />
                      ) : rec.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        <span className="font-mono-num text-amber-400 mr-2">
                          {cp.code}
                        </span>
                        {cp.title}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {cp.zoneName} · {cp.procedureLabel}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs font-mono-num shrink-0 text-right">
                    {rec ? (
                      <span
                        className={
                          rec.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        {rec.pointsEarned} pt
                      </span>
                    ) : (
                      <span className="text-slate-500">Buka</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-800 bg-slate-900/90">
          <button
            type="button"
            onClick={onResetAudit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi Praktikum</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Laporan JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer transition-colors"
            >
              Kembali ke Pabrik
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
