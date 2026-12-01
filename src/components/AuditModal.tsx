import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Scale,
  X,
  XCircle,
} from 'lucide-react';
import { AuditAnswerRecord, AuditCheckpoint } from '../types/factory';

interface AuditModalProps {
  checkpoint: AuditCheckpoint;
  existingAnswer?: AuditAnswerRecord;
  onSubmitAnswer: (checkpointId: string, optionId: string) => void;
  onClose: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({
  checkpoint,
  existingAnswer,
  onSubmitAnswer,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    existingAnswer?.selectedOptionId || '',
  );

  const isAnswered = Boolean(existingAnswer);
  const chosenOption = checkpoint.options.find(
    (o) => o.id === (existingAnswer?.selectedOptionId || selectedId),
  );

  const handleConfirm = () => {
    if (!selectedId || isAnswered) return;
    onSubmitAnswer(checkpoint.id, selectedId);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-[#0f172a] border border-slate-700/90 shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-num mb-1">
              <span className="text-amber-400 font-semibold">
                {checkpoint.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{checkpoint.procedureLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{checkpoint.zoneName}</span>
            </div>
            <h2
              id="audit-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              {checkpoint.title}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {checkpoint.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kertas Kerja"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 catalog-scroll">
          {/* Physical vs Book comparison strip (for Stock Opname & Cut-Off) */}
          {checkpoint.physicalCountLabel && checkpoint.bookCountLabel && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xs text-slate-400 mb-1">
                  {checkpoint.physicalCountLabel}
                </div>
                <div className="text-sm font-semibold text-amber-300 font-mono-num">
                  {checkpoint.physicalCountValue}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
                <div className="text-xs text-slate-400 mb-1">
                  {checkpoint.bookCountLabel}
                </div>
                <div className="text-sm font-semibold text-slate-100 font-mono-num">
                  {checkpoint.bookCountValue}
                </div>
              </div>
            </div>
          )}

          {/* Scenario Brief */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-1.5">
              Hasil Observasi Lapangan
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">
              {checkpoint.scenarioBrief}
            </p>
          </div>

          {/* Authentic Paper Document Sample (Vouching & Tracing Evidence) */}
          <div className="rounded-lg bg-[#f8fafc] text-slate-900 border border-slate-300 overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-100 border-b border-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {checkpoint.document.docTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono-num">
                    No: {checkpoint.document.docNumber} ·{' '}
                    {checkpoint.document.date}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-600 font-medium text-right shrink-0">
                PT. ABC
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {checkpoint.document.rows.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-4 px-4 py-2 text-xs"
                >
                  <span className="text-slate-600">{row.label}</span>
                  <span
                    className={`font-mono-num font-semibold text-right ${
                      row.highlight === 'warning'
                        ? 'text-rose-700'
                        : row.highlight === 'verified'
                          ? 'text-emerald-700'
                          : 'text-slate-900'
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-600">
                Otorisasi:{' '}
                <strong className="text-slate-900">
                  {checkpoint.document.authorizedBy}
                </strong>
              </span>
              <span className="text-amber-800 font-medium">
                Catatan: {checkpoint.document.statusNote}
              </span>
            </div>
          </div>

          {/* Audit Verdict Question & Options */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Scale className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-semibold text-white">
                {checkpoint.question}
              </h3>
            </div>

            <div className="space-y-2.5">
              {checkpoint.options.map((opt) => {
                const isSelected =
                  (existingAnswer?.selectedOptionId || selectedId) === opt.id;
                let borderStyle = 'border-slate-700/80 bg-slate-900/70 hover:border-slate-500';

                if (isAnswered) {
                  if (opt.isCorrect) {
                    borderStyle = 'border-emerald-500/80 bg-emerald-950/40';
                  } else if (isSelected && !opt.isCorrect) {
                    borderStyle = 'border-rose-500/80 bg-rose-950/40';
                  } else {
                    borderStyle = 'border-slate-800 bg-slate-900/40 opacity-60';
                  }
                } else if (isSelected) {
                  borderStyle = 'border-amber-400 bg-amber-950/30';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => setSelectedId(opt.id)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${borderStyle}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          <span className="font-mono-num text-amber-400 mr-2 uppercase">
                            {opt.id}.
                          </span>
                          {opt.label}
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {opt.detail}
                        </p>
                      </div>
                      {isAnswered && opt.isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isSelected && !opt.isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback Box after submission */}
          {isAnswered && chosenOption && (
            <div
              className={`p-4 rounded-lg border ${
                existingAnswer?.isCorrect
                  ? 'bg-emerald-950/50 border-emerald-600/60 text-emerald-100'
                  : 'bg-rose-950/50 border-rose-600/60 text-rose-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-bold">
                  {existingAnswer?.isCorrect
                    ? 'Temuan Audit Terverifikasi Tepat'
                    : 'Koreksi Prosedur Audit Diperlukan'}
                </span>
                <span className="text-xs font-mono-num font-semibold">
                  +{existingAnswer?.pointsEarned ?? 0} / {checkpoint.points} Poin
                </span>
              </div>
              <p className="text-xs leading-relaxed opacity-90">
                {chosenOption.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 px-6 py-3.5 border-t border-slate-800 bg-slate-900/90">
          <div className="text-xs text-slate-400 font-mono-num">
            Bobot Nilai: {checkpoint.points} Poin
          </div>

          <div className="flex items-center gap-2.5">
            {!isAnswered ? (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!selectedId}
                  onClick={handleConfirm}
                  className="px-5 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 cursor-pointer transition-colors"
                >
                  Simpan Temuan Audit
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-white text-slate-950 cursor-pointer transition-colors"
              >
                Lanjut Observasi Pabrik
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
