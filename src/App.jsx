import { useEffect, useRef, useState } from "react";
import ControlDock from "./components/ControlDock";
import CreditPopover from "./components/CreditPopover";
import SharePopover from "./components/SharePopover";
import ToastBanner from "./components/ToastBanner";
import { createAsciiEngine } from "./engine/asciiEngine";

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  const [creditOpen, setCreditOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const toastTimerRef = useRef(null);

  const showToast = (msg, duration = 2600) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), duration);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = createAsciiEngine(canvas, {
      onStatus: (msg) => showToast(msg, 3500)
    });
    engineRef.current = engine;
    engine.start();

    const params = new URLSearchParams(window.location.search);
    const imgUrl = params.get("img");
    if (imgUrl) {
      setBusy(true);
      engine
        .loadFromUrl(imgUrl)
        .then(() => showToast("Loaded shared portrait"))
        .catch(() => showToast("Could not load shared image"))
        .finally(() => setBusy(false));
    }

    const onDocClick = () => {
      setCreditOpen(false);
      setShareOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setCreditOpen(false);
        setShareOpen(false);
      }
    };

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleUploadFile = async (file) => {
    if (!engineRef.current || !file) return;
    setBusy(true);
    try {
      await engineRef.current.loadFromFile(file);
      showToast("Portrait updated");
    } catch {
      showToast("Failed to process image");
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
  const url = window.location.href;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Happy New Year 2027 ASCII",
        text: "Happy New Year 2027 ASCII Greeting!",
        url
      });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }

  setShareOpen((v) => !v);
  setCreditOpen(false);
};

  const handleCopyShareLink = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast("Link copied to clipboard");
        setShareOpen(false);
        return;
      }
    } catch {}
    window.prompt("Copy this link:", url);
    setShareOpen(false);
  };

  const handleSavePng = () => {
    if (!engineRef.current) return;
    engineRef.current.savePng("happy-new-year-2027-ascii.png");
    showToast("Saved PNG");
  };

  return (
    <main className="stage">
      <canvas ref={canvasRef} className="scene" />
      <ToastBanner message={toast} />

      <div onClick={(e) => e.stopPropagation()}>
        <CreditPopover open={creditOpen} />
        <SharePopover
          open={shareOpen}
          url={window.location.href}
          onCopy={handleCopyShareLink}
          onClose={() => setShareOpen(false)}
        />
      </div>

      <ControlDock
        creditOpen={creditOpen}
        onToggleCredit={() => {
          setCreditOpen((v) => !v);
          setShareOpen(false);
        }}
        onUploadFile={handleUploadFile}
        onShare={handleShare}
        onSavePng={handleSavePng}
        busy={busy}
      />
    </main>
  );
}