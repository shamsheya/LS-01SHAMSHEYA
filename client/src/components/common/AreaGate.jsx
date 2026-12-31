import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

// The free host puts the server to sleep, so keep trying while it wakes up
const RETRY_DELAY_MS = 4000;
const GIVE_UP_AFTER_MS = 2 * 60 * 1000;

// Opens an area of the site without a login page, switching to its shared account
function AreaGate({ role, children }) {
  const { citizen, loading, enter } = useAuth();
  const [failed, setFailed] = useState(false);
  const ready = citizen?.role === role;

  useEffect(() => {
    if (loading || ready || failed) return;

    let timer;
    let cancelled = false;
    const startedAt = Date.now();

    const open = async () => {
      try {
        await enter(role);
      } catch {
        if (cancelled) return;
        if (Date.now() - startedAt > GIVE_UP_AFTER_MS) setFailed(true);
        else timer = setTimeout(open, RETRY_DELAY_MS);
      }
    };
    open();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [loading, ready, failed, enter, role]);

  if (ready) return children;

  return (
    <div className="min-h-dvh bg-paper flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="text-slate text-sm mb-6">
          {failed
            ? "We couldn't reach the server. Please try again in a moment."
            : "Opening… This can take up to a minute if the server was asleep."}
        </p>
        {failed && (
          <button
            type="button"
            onClick={() => setFailed(false)}
            className="px-6 py-3 bg-ink text-paper rounded-full text-sm font-medium hover:bg-signal transition-colors"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export default AreaGate;
