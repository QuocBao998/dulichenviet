import React, { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { FileWarning, Loader2 } from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfDocumentCanvasProps {
  pdfUrl: string;
  fileName: string;
  onNumPages?: (count: number) => void;
  onErrorFallback?: () => void;
}

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  renderWidth: number;
  totalPages: number;
}

function PdfPageCanvas({ pdfDoc, pageNumber, renderWidth, totalPages }: PdfPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<string>("210 / 297");

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        setAspectRatio(`${baseViewport.width} / ${baseViewport.height}`);

        const targetCssWidth = Math.max(320, Math.min(renderWidth, 896));
        const scale = targetCssWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2.25);

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);

        const transform =
          outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

        renderTask = page.render({
          canvas,
          viewport,
          transform,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch (err: unknown) {
        if (
          err &&
          typeof err === "object" &&
          "name" in err &&
          (err as { name?: string }).name === "RenderingCancelledException"
        ) {
          return;
        }
        if (!cancelled) {
          setRendered(true);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore cancellation errors
        }
      }
    };
  }, [pdfDoc, pageNumber, renderWidth]);

  return (
    <div
      className="pdf-print-page relative bg-white rounded-2xl shadow-xl border border-gray-200 max-w-4xl mx-auto overflow-hidden"
      style={{ aspectRatio }}
    >
      {!rendered && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white text-gray-500 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-[#1e64ae]" />
          <span className="text-xs font-semibold">
            Đang tải trang {pageNumber} / {totalPages}...
          </span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full h-auto block bg-white"
        aria-label={`Trang ${pageNumber}`}
      />
    </div>
  );
}

export function PdfDocumentCanvas({
  pdfUrl,
  fileName,
  onNumPages,
  onErrorFallback,
}: PdfDocumentCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [renderWidth, setRenderWidth] = useState<number>(840);
  const onNumPagesRef = useRef(onNumPages);
  const onErrorFallbackRef = useRef(onErrorFallback);

  useEffect(() => {
    onNumPagesRef.current = onNumPages;
    onErrorFallbackRef.current = onErrorFallback;
  }, [onNumPages, onErrorFallback]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) {
        setRenderWidth(Math.min(next, 896));
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | null = null;

    setLoading(true);
    setError(null);
    setPdfDoc(null);
    setNumPages(0);

    const loadPdf = async () => {
      try {
        loadingTask = pdfjsLib.getDocument({
          url: pdfUrl,
          cMapUrl: "/pdfjs/cmaps/",
          cMapPacked: true,
          standardFontDataUrl: "/pdfjs/standard_fonts/",
          wasmUrl: "/pdfjs/wasm/",
          useSystemFonts: true,
        });

        const doc = await loadingTask.promise;
        if (cancelled) {
          return;
        }

        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
        onNumPagesRef.current?.(doc.numPages);
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to load PDF:", err);
        setError("Không thể tải tệp PDF gốc.");
        setLoading(false);
        onErrorFallbackRef.current?.();
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      if (loadingTask && typeof loadingTask.destroy === "function") {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [pdfUrl]);

  return (
    <div ref={containerRef} className="w-full space-y-5">
      {loading && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 max-w-4xl mx-auto p-12 flex flex-col items-center justify-center text-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#1e64ae]" />
          <div className="text-sm font-black text-[#003B5C]">
            Đang mở tài liệu PDF chương trình tour...
          </div>
          <div className="text-xs text-gray-500 font-medium truncate max-w-full">
            {fileName}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 max-w-4xl mx-auto p-8 flex flex-col items-center justify-center text-center gap-3">
          <FileWarning className="w-8 h-8 text-red-500" />
          <div className="text-sm font-bold text-red-700">{error}</div>
          <a
            href={pdfUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#00A651] hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
          >
            Tải PDF Gốc Về Máy
          </a>
        </div>
      )}

      {!loading && !error && pdfDoc && numPages > 0 && (
        <div className="space-y-5">
          {Array.from({ length: numPages }, (_, index) => (
            <PdfPageCanvas
              key={`${pdfUrl}-page-${index + 1}`}
              pdfDoc={pdfDoc}
              pageNumber={index + 1}
              renderWidth={renderWidth}
              totalPages={numPages}
            />
          ))}
        </div>
      )}
    </div>
  );
}
