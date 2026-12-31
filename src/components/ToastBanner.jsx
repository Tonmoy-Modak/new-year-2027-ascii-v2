export default function ToastBanner({ message }) {
  if (!message) return null;
  return (
    <div className="toast toast--visible" role="status" aria-live="polite">
      {message}
    </div>
  );
}