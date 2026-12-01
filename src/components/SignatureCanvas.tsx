import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check } from 'lucide-react';

interface SignatureCanvasProps {
  onSave: (dataUrl: string) => void;
  onClear?: () => void;
  savedSignature?: string; // If there is an existing signature to show as preview
  placeholderText?: string;
}

export default function SignatureCanvas({
  onSave,
  onClear,
  savedSignature,
  placeholderText = "Draw your signature here..."
}: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Resize canvas to match its visible container size
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * 2; // scale for high DPI
      canvas.height = rect.height * 2;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(2, 2);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#0284c7'; // Nice sky-600 color for signature ink
        ctx.lineWidth = 2.5;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    
    // Check if touch event
    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();

    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    if (onClear) onClear();
  };

  const confirmSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;

    // Create a temporary canvas to export signature with a transparent/white background correctly
    // or just export directly
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
  };

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="relative border-2 border-dashed border-slate-200 hover:border-slate-300 rounded-xl bg-slate-50 overflow-hidden h-36 flex flex-col justify-between">
        
        {/* Draw instructions placeholder */}
        {!hasDrawn && !savedSignature && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none text-center p-4">
            <p className="font-sans text-[11px] text-slate-400 font-medium">
              {placeholderText}
            </p>
          </div>
        )}

        {/* Existing Signature Preview */}
        {!hasDrawn && savedSignature && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none bg-sky-50/10">
            <img 
              src={savedSignature} 
              alt="Saved Signature" 
              className="max-h-24 max-w-[80%] object-contain"
              referrerPolicy="no-referrer"
            />
            <span className="text-[9px] text-sky-600 font-bold tracking-wider uppercase mt-1">Drawn Signature Saved</span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full cursor-crosshair touch-none absolute inset-0 z-10"
        />
      </div>

      <div className="flex justify-between items-center z-20 relative">
        <button
          type="button"
          onClick={clearCanvas}
          className="px-2.5 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-all flex items-center gap-1 cursor-pointer"
        >
          <Eraser className="w-3 h-3" /> Clear Pad
        </button>
        <button
          type="button"
          onClick={confirmSignature}
          disabled={!hasDrawn}
          className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all flex items-center gap-1 cursor-pointer ${
            hasDrawn 
              ? 'bg-sky-500 hover:bg-sky-600 text-white shadow-3xs' 
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Check className="w-3 h-3" /> Confirm & Apply Signature
        </button>
      </div>
    </div>
  );
}
