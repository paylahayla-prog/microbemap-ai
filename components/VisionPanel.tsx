import React, { useEffect, useMemo, useState } from 'react';
import { VisionMode } from '../types';
import { analyzeImageWithGemini } from '../services/geminiVision';

interface VisionPanelProps {
  onAnalysis: (payload: { text: string; imageUrl: string; mode: VisionMode }) => void;
}

const VisionPanel: React.FC<VisionPanelProps> = ({ onAnalysis }) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const helperText = useMemo(
    () =>
      'Upload a Gram stain, plate culture, biochemical gallery, or antibiogram (disks / MIC strip). Gemini will summarize what it sees and give a concise interpretation.',
    [],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    if (chosen) {
      setFile(chosen);
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      setFile(dropped);
      setError(null);
    }
  };

  const runAnalysis = async (mode: VisionMode) => {
    if (!file) {
      setError('Add an image first (Gram, culture, gallery, or antibiogram).');
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeImageWithGemini(file, mode);
      const hydrated = analysis.replace(/\n/g, '<br>');
      onAnalysis({
        text: hydrated,
        imageUrl: previewUrl || '',
        mode,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Vision analysis failed.';
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearSelection = () => {
    setFile(null);
    setError(null);
  };

  return (
    <div className="p-5 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300/80">Vision Lab</p>
          <h2 className="text-lg font-semibold text-white">Gemini Image Interpretation</h2>
        </div>
        <span className="text-xs text-gray-400 border border-slate-800 px-3 py-1 rounded-full">
          Vision + AST
        </span>
      </div>

      <label
        htmlFor="vision-upload"
        className="media-dropzone flex flex-col items-center justify-center gap-3 p-4 text-center cursor-pointer"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {previewUrl ? (
          <div className="media-dropzone__preview w-full">
            <img src={previewUrl} alt="Uploaded sample" className="w-full max-h-64 object-contain bg-black/30" />
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-cyan-300 border border-slate-700">
              📷
            </div>
            <div>
              <p className="text-sm font-medium text-white">Drop an image or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">{helperText}</p>
            </div>
          </>
        )}
        <input
          id="vision-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          onClick={() => runAnalysis('culture')}
          disabled={isAnalyzing}
          className="rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold px-4 py-3 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Gram / Culture / Gallery
        </button>
        <button
          onClick={() => runAnalysis('ast')}
          disabled={isAnalyzing}
          className="rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-sm font-semibold px-4 py-3 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Antibiogram (Disks / MIC)
        </button>
        <button
          onClick={clearSelection}
          className="rounded-xl border border-slate-700 text-gray-300 text-sm font-semibold px-4 py-3 hover:border-cyan-500 transition"
        >
          Clear
        </button>
      </div>

      {isAnalyzing && (
        <p className="text-sm text-cyan-300">Analyzing with Gemini vision…</p>
      )}
      {error && <p className="text-sm text-amber-400">{error}</p>}
    </div>
  );
};

export default VisionPanel;
