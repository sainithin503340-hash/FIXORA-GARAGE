import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { C, FONT_BODY, FONT_MONO } from "../data/theme";

// Exposes getDataUrl() to the parent via the `onReady` callback so the
// parent can pull the signature image out at submit time without needing
// controlled state on every stroke (much cheaper to re-render).
export default function SignaturePad({ onReady }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [hasSigned, setHasSigned] = useState(false);

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvasRef.current.width,
      y: ((clientY - rect.top) / rect.height) * canvasRef.current.height,
    };
  };

  const start = (e) => {
    drawing.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  const move = (e) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = C.text;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();
    if (!hasSigned) setHasSigned(true);
  };
  const end = () => {
    drawing.current = false;
    if (onReady) onReady(canvasRef.current.toDataURL("image/png"));
  };
  const clear = () => {
    const ctx = canvasRef.current.getContext("2d");
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasSigned(false);
    if (onReady) onReady(null);
  };

  return (
    <div>
      <div className="relative rounded-lg overflow-hidden" style={{ background: C.surfaceAlt, border: `1px solid ${C.border}` }}>
        <canvas
          ref={canvasRef}
          width={500}
          height={140}
          className="w-full block"
          style={{ height: 100, touchAction: "none", cursor: "crosshair" }}
          onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={() => (drawing.current = false)}
          onTouchStart={start} onTouchMove={move} onTouchEnd={end}
        />
        {!hasSigned && (
          <span style={{ color: C.textDim, fontFamily: FONT_BODY }} className="absolute inset-0 flex items-center justify-center text-xs pointer-events-none">
            Sign here
          </span>
        )}
      </div>
      <button onClick={clear} className="flex items-center gap-1 mt-1.5 text-xs" style={{ color: C.textDim, fontFamily: FONT_MONO }}>
        <RotateCcw size={11} /> Clear signature
      </button>
    </div>
  );
}
