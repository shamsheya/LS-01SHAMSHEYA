import { useEffect, useState } from "react";
import api from "../../services/api";

// Shown while the server runs on its temporary database
function TemporaryDataNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    api
      .get("/api/status")
      .then((res) => setVisible(res.data.temporaryDatabase === true))
      .catch(() => {});
  }, []);

  if (!visible) return null;

  return (
    <p role="status" className="bg-signal text-paper text-center text-xs px-4 py-2">
      Demo mode: anything you add here is temporary and will be erased.
    </p>
  );
}

export default TemporaryDataNotice;
