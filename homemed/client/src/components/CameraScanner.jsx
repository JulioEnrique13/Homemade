import React, { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

const inputCls = 'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-600 mb-1 inline-block">{label}</span>
      {children}
    </label>
  );
}

export default function CameraScanner({ onClose, onResult }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [extracted, setExtracted] = useState(null);

  // Start the rear camera as soon as the scanner opens.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (e) {
        setError(
          'Camera access denied or unavailable. Use "Upload photo" below, or enable camera permission in Safari → Settings.'
        );
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const sendForOCR = async (blob) => {
    setBusy(true);
    setError('');
    try {
      const r = await api.scanImage(blob);
      setExtracted(r);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const capture = async () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || !v.videoWidth) return;
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
    setPreviewUrl(c.toDataURL('image/jpeg', 0.7));
    stopCamera();
    if (blob) await sendForOCR(blob);
  };

  const handleFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPreviewUrl(URL.createObjectURL(f));
    stopCamera();
    await sendForOCR(f);
  };

  const reset = () => {
    setExtracted(null);
    setPreviewUrl(null);
    setError('');
    // Restart camera
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch {
        setError('Camera unavailable. Use Upload photo.');
      }
    })();
  };

  const useResult = () => {
    onResult(extracted || { brand_name: '', generic_name: '' });
  };

  const cancel = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 text-white safe-top">
        <button onClick={cancel} className="text-2xl px-2">
          &times;
        </button>
        <span className="font-medium">Scan packaging</span>
        <span className="w-8" />
      </div>

      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black">
        {!previewUrl && (
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            muted
            autoPlay
          />
        )}
        {previewUrl && (
          <img
            src={previewUrl}
            className="max-h-full max-w-full object-contain"
            alt="captured"
          />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {error && (
        <div className="bg-red-600 text-white text-sm px-4 py-2 text-center">{error}</div>
      )}

      {/* Capture controls */}
      {!extracted && !busy && !previewUrl && (
        <div className="bg-black p-4 flex items-center justify-around safe-bottom">
          <label className="text-white text-sm underline cursor-pointer">
            Upload photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFile}
              className="hidden"
            />
          </label>
          <button
            onClick={capture}
            aria-label="Capture"
            className="w-16 h-16 rounded-full bg-white border-4 border-gray-300 active:scale-95"
          />
          <span className="w-20" />
        </div>
      )}

      {busy && (
        <div className="bg-black text-white text-center py-4">Reading packaging…</div>
      )}

      {/* Confirm extracted result */}
      {extracted && !busy && (
        <div className="bg-white p-5 space-y-3 safe-bottom">
          <h3 className="font-semibold">Extracted</h3>
          <Field label="Brand name">
            <input
              className={inputCls}
              value={extracted.brand_name}
              onChange={(e) =>
                setExtracted((x) => ({ ...x, brand_name: e.target.value }))
              }
              placeholder="(not detected — type it in)"
            />
          </Field>
          <Field label="Generic / active ingredient">
            <input
              className={inputCls}
              value={extracted.generic_name}
              onChange={(e) =>
                setExtracted((x) => ({ ...x, generic_name: e.target.value }))
              }
              placeholder="(not detected — type it in)"
            />
          </Field>
          <div className="flex gap-3 pt-2">
            <button
              onClick={reset}
              className="flex-1 border border-gray-300 rounded-xl py-2.5"
            >
              Retake
            </button>
            <button
              onClick={useResult}
              className="flex-1 bg-brand-600 text-white rounded-xl py-2.5 font-medium"
            >
              Use these
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
