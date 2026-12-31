import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

// Opens an area of the site without a login page, switching to its shared account
function AreaGate({ role, children }) {
  const { citizen, loading, enter } = useAuth();
  const [failed, setFailed] = useState(false);
  const ready = citizen?.role === role;

  const open = useCallback(() => {
    enter(role).catch(() => setFailed(true));
  }, [enter, role]);

  useEffect(() => {
    if (!loading && !ready) open();
  }, [loading, ready, open]);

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
            onClick={() => {
              setFailed(false);
              open();
            }}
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
