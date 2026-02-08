"use client";

import { useState } from "react";

interface MeetingControlsProps {
  verifyLink: string;
  meetingTitle: string;
}

export default function MeetingControls({ verifyLink, meetingTitle }: MeetingControlsProps) {
  const [copied, setCopied] = useState(false);

  // Funkcja kopiowania do schowka
  const handleCopy = () => {
    navigator.clipboard.writeText(verifyLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Funkcja pobierania kodu QR
  const handleDownload = () => {
    const svg = document.getElementById("meeting-qr-code");
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = url;
      // Nazwa pliku: nazwa_spotkania_qr.svg
      link.download = `${meetingTitle.replace(/\s+/g, "_")}_qr.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert("Nie znaleziono kodu QR do pobrania.");
    }
  };

  return (
    <div className="w-full max-w-md space-y-4 mt-2">
      
      {/* 1. Wyświetlanie linku i Kopiowanie */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-2 flex items-center shadow-inner">
        <input 
          type="text" 
          readOnly 
          value={verifyLink} 
          className="bg-transparent border-none text-slate-400 text-sm grow px-2 focus:ring-0 w-full font-mono truncate"
        />
        <button
          onClick={handleCopy}
          className={`
            px-4 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer
            ${copied 
              ? "bg-emerald-500/20 text-emerald-400" 
              : "bg-indigo-600 hover:bg-indigo-500 text-white"}
          `}
        >
          {copied ? "Skopiowano!" : "Kopiuj"}
        </button>
      </div>

      {/* 2. Przycisk Pobierania */}
      <button
        onClick={handleDownload}
        className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold py-3 rounded-xl transition group"
      >
        <svg className="w-5 h-5 group-hover:text-indigo-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span>Pobierz kod QR (SVG)</span>
      </button>
      
      <p className="text-xs text-slate-500 text-center">
        Każdy zalogowany student zostanie oznaczony jako obecny po wejściu w link.
      </p>
    </div>
  );
}