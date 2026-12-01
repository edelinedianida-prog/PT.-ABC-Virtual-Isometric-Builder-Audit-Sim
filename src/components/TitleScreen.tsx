import React from 'react';
import { ArrowRight, Boxes, ClipboardCheck } from 'lucide-react';
import { AppMode } from '../types/factory';

interface TitleScreenProps {
  onStart: (initialMode: AppMode) => void;
  completedCount: number;
  totalCheckpoints: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStart,
  completedCount,
  totalCheckpoints,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center pointer-events-none">
      {/* Left-weighted subtle gradient scrim so 3D diorama stays vibrant on the right 60% */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(95deg, rgba(15, 23, 42, 0.94) 0%, rgba(15, 23, 42, 0.84) 36%, rgba(15, 23, 42, 0.25) 64%, rgba(15, 23, 42, 0.04) 100%)',
        }}
      />

      <div className="relative z-10 max-w-xl px-8 sm:px-14 py-10 pointer-events-auto">
        {/* Bespoke inline SVG Isometric Lockup */}
        <div className="flex items-center gap-3.5 mb-7">
          <svg
            width="44"
            height="44"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M24 5L42 15.2V35.6L24 45.8L6 35.6V15.2L24 5Z"
              fill="#1E293B"
              stroke="#F59E0B"
              strokeWidth="2.2"
            />
            <path
              d="M24 5L42 15.2L24 25.4L6 15.2L24 5Z"
              fill="#F59E0B"
              fillOpacity="0.92"
            />
            <path
              d="M24 25.4L42 15.2V35.6L24 45.8V25.4Z"
              fill="#0F172A"
              fillOpacity="0.88"
            />
            <path
              d="M24 25.4L6 15.2V35.6L24 45.8V25.4Z"
              fill="#334155"
              fillOpacity="0.92"
            />
            <path
              d="M15 20.5L24 25.4L33 20.5"
              stroke="#FEF3C7"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M24 25.4V37"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className="text-xs font-medium tracking-wider text-amber-400">
              Praktikum Auditing · Manufaktur Mebel
            </div>
            <div className="text-sm font-semibold text-slate-200">
              PT. ABC Furniture Plant
            </div>
          </div>
        </div>

        {/* Main Hero Title */}
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white leading-[1.1] tracking-tight text-balance mb-5">
          Virtual Isometric Builder &amp; Simulasi Audit 3D
        </h1>

        <p className="text-slate-300 text-base leading-relaxed max-w-md mb-8">
          Jelajahi tata letak linier pabrik sofa PT. ABC, bangun modul fasilitas
          secara isometrik, dan jalankan prosedur observasi stock opname, uji
          cut-off 31 Desember, serta penelusuran dokumen audit.
        </p>

        {/* Quiet unboxed metadata line (Zero-Pill Discipline) */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mb-8 font-mono-num">
          <span>3 Zona Gudang</span>
          <span aria-hidden="true">·</span>
          <span>3 Departemen Produksi</span>
          <span aria-hidden="true">·</span>
          <span>9 Titik Audit</span>
          {completedCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">
                Progres {completedCount}/{totalCheckpoints}
              </span>
            </>
          )}
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="flex flex-wrap items-center gap-3.5 mb-8">
          <button
            type="button"
            onClick={() => onStart('audit')}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Mulai Simulasi Audit</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onStart('builder')}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-slate-800/95 hover:bg-slate-700 text-slate-100 border border-slate-600/70 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            <Boxes className="w-4 h-4 text-amber-400" />
            <span>Buka Isometric Builder</span>
          </button>
        </div>

        {/* Single flat control-hint line */}
        <p className="text-xs text-slate-400 tracking-wide">
          Enter Mulai · Drag / Q E Putar Isometrik · Scroll Zoom · Klik Titik
          Audit · R Rotasi Builder · H Sembunyikan HUD
        </p>
      </div>
    </div>
  );
};
