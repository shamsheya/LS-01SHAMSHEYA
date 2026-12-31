import { useState, useEffect } from "react";
import { Bell, Shield } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

function SettingsPage() {
  const { citizen, updateCitizen } = useAuth();

  const [notifPrefs, setNotifPrefs] = useState({
    smsUpdates: true,
    emailUpdates: true,
    statusChanges: true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    if (citizen?.notificationPreferences) {
      setNotifPrefs(citizen.notificationPreferences);
    }
  }, [citizen]);

  const handleToggle = async (key) => {
    const updated = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(updated);
    setSavingPrefs(true);
    try {
      const res = await api.put("/api/auth/notification-preferences", updated);
      updateCitizen(res.data.citizen);
    } catch (err) {
      setNotifPrefs(notifPrefs);
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl text-ink mb-1">Settings</h1>
          <p className="text-slate text-sm">Manage your preferences.</p>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white border border-line rounded-2xl p-6">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-ink" />
              <h2 className="font-display text-lg text-ink">Notification Preferences</h2>
            </div>
            {savingPrefs && <span className="text-xs text-slate">Saving…</span>}
          </div>
          <p className="text-slate text-sm mb-5">Choose how you'd like to be notified about updates.</p>

          <div className="space-y-4">
            {[
              { key: "smsUpdates", label: "SMS Updates", desc: "Get alerts via SMS" },
              { key: "emailUpdates", label: "Email Updates", desc: "Receive updates via email" },
              { key: "statusChanges", label: "Complaint Status Changes", desc: "Notify me when a complaint status changes" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm text-ink">{item.label}</p>
                  <p className="text-xs text-slate">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(item.key)}
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                    notifPrefs[item.key] ? "bg-signal" : "bg-line"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      notifPrefs[item.key] ? "translate-x-5.5 left-0.5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Open Access Info */}
        <div className="bg-ink text-paper rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={18} />
            <h2 className="font-display text-lg">Open Access</h2>
          </div>
          <p className="text-paper/70 text-sm">
            This site has no login. Everyone who opens this area shares it and can see and change what is here.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default SettingsPage;