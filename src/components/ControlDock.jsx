import { useRef } from "react";
import TMLogo from "./TMLogo";

export default function ControlDock({
  creditOpen,
  onToggleCredit,
  onUploadFile,
  onShare,
  onSavePng,
  busy
}) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onUploadFile(file);
    e.target.value = "";
  };

  return (
    <div className="bar" role="toolbar" aria-label="ASCII Portrait Controls">
      <button
        type="button"
        className="btn btn-tm"
        aria-label="About Tonmoy Modak"
        aria-expanded={creditOpen}
        onClick={(e) => {
          e.stopPropagation();
          onToggleCredit();
        }}
      >
        <TMLogo className="tm-logo" />
      </button>

      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        Upload Photo
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-input"
        onChange={handleChange}
      />

      <button type="button" className="btn" disabled={busy} onClick={onShare}>
        Share Link
      </button>
      <button type="button" className="btn" disabled={busy} onClick={onSavePng}>
        Save PNG
      </button>
    </div>
  );
}