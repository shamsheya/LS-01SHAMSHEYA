import { Shield } from "lucide-react";
import EmployeeLayout from "../components/layout/EmployeeLayout";

function EmployeeSettingsPage() {
  return (
    <EmployeeLayout breadcrumb="Settings">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="font-display text-2xl text-ink mb-1">Settings</h1>
          <p className="text-slate text-sm">How this area works.</p>
        </div>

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
    </EmployeeLayout>
  );
}

export default EmployeeSettingsPage;