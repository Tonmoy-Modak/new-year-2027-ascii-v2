export default function SharePopover({ open, url, onCopy, onClose }) {
  if (!open) return null;

  const encodedUrl = encodeURIComponent(url);
  const text = encodeURIComponent("Happy New Year 2027 ASCII Greeting!");

  const targets = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${text}%20${encodedUrl}`
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    },
    {
      name: "Messenger",
      href: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=0&redirect_uri=${encodedUrl}`
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${text}`
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${text}`
    }
  ];

  return (
    <div className="share-popover" onClick={(e) => e.stopPropagation()}>
      <div className="share-popover-title">Share Link</div>
      <div className="share-popover-list">
        {targets.map((t) => (
          <a
            key={t.name}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            className="share-item"
            onClick={onClose}
          >
            {t.name}
          </a>
        ))}
        <button type="button" className="share-item" onClick={onCopy}>
          Copy Link
        </button>
      </div>
    </div>
  );
}