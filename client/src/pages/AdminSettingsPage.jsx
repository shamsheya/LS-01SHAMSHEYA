import { useEffect, useState } from "react";
import { ShieldCheck, Users, Building2, Briefcase, LifeBuoy } from "lucide-react";
import AdminLayout from "../components/layout/AdminLayout";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

function AdminSettingsPage() {
  const { citizen } = useAuth();

  const [status, setStatus] = useState(null);

  useEffect(() => {
    api
      .get("/api/admin/dashboard/system-status")
      .then((res) => setStatus(res.data.status))
      .catch((err) => console.error("Failed to load system status", err));
  }, []);

  const statCards = [
    { label: "Active Citizens", value: status?.activeCitizens, icon: Users },
    { label: "Employees", value: status?.registeredEmployees, icon: Briefcase },
    { label: "Departments", value: status?.departments, icon: Building2 },
    { label: "Open Tickets", value: status?.openSupportTickets, icon: LifeBuoy },
  ];

  return (
    <AdminLayout breadcrumb="Settings">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl text-ink mb-1">Settings</h1>
          <p className="text-slate text-sm">Manage your admin account and view system status.</p>
        </div>

        {/* Admin Profile */}
        <div className="bg-white border border-line rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-11 h-11 rounded-full bg-signal text-paper flex items-center justify-center text-sm font-medium shrink-0">
              {citizen?.fullName
                ?.split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <div>
              <p className="text-sm font-medium text-ink">{citizen?.fullName}</p>
              <p className="text-xs text-slate">Admin Account</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-line">
            <div>
              <p className="text-xs text-slate mb-1">Email</p>
              <p className="text-sm text-ink">{citizen?.email}</p>
            </div>
            <div>
              <p className="text-xs text-slate mb-1">Phone</p>
              <p className="text-sm text-ink">{citizen?.phone}</p>
            </div>
          </div>
        </div>

        {/* System Overview */}
        <div className="bg-white border border-line rounded-2xl p-6">
          <h2 className="font-display text-lg text-ink mb-4">System Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statCards.map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-paper border border-line rounded-xl p-4">
                <Icon size={16} className="text-signal mb-2" />
                <p className="text-lg text-ink font-display">{value ?? "—"}</p>
                <p className="text-[11px] text-slate">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Open Access Info */}
        <div className="bg-ink text-paper rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck size={18} />
            <h2 className="font-display text-lg">Open Access</h2>
          </div>
          <p className="text-paper/70 text-sm">
            This site has no login. Everyone who opens this area shares it and can see and change what is here.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminSettingsPage;
