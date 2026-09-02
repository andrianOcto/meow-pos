import { useEffect, useState } from "react";
import MeowPosLoginLayer from "../components/MeowPosLoginLayer";
import MeowPosCashierLayer from "../components/MeowPosCashierLayer";

interface Cashier {
  name: string;
  shift: string;
  outlet: string;
}

const STORAGE_KEY = "meow_pos_cashier";

const MeowPosPage = () => {
  const [cashier, setCashier] = useState<Cashier | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setCashier(JSON.parse(saved));
      }
    } catch {}
    setHydrated(true);
  }, []);

  // Lock body scroll when on login (no scroll needed)
  useEffect(() => {
    if (!cashier) {
      document.body.classList.add("meow-pos-body--auth");
    } else {
      document.body.classList.remove("meow-pos-body--auth");
    }
    return () => {
      document.body.classList.remove("meow-pos-body--auth");
    };
  }, [cashier]);

  if (!hydrated) {
    return (
      <div className="meow-pos-loading">
        <div className="meow-pos-loading__paw">🐾</div>
      </div>
    );
  }

  if (!cashier) {
    return <MeowPosLoginLayer onLogin={setCashier} />;
  }

  return (
    <MeowPosCashierLayer
      cashier={cashier}
      onLogout={() => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {}
        setCashier(null);
      }}
    />
  );
};

export default MeowPosPage;
