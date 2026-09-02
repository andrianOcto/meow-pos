import { useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Link, useNavigate } from "react-router-dom";

interface MeowPosLoginLayerProps {
  onLogin: (cashier: { name: string; shift: string; outlet: string }) => void;
}

const MeowPosLoginLayer = ({ onLogin }: MeowPosLoginLayerProps) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "kasir@meowpos.id",
    password: "meow1234",
    outlet: "outlet-1",
    remember: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password.trim()) {
      setError("Email dan password wajib diisi");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    setLoading(true);
    // Simulate auth (no backend)
    setTimeout(() => {
      setLoading(false);
      const cashier = {
        name: "Siti Aminah",
        shift: "Shift Siang (08:00 - 16:00)",
        outlet: "Outlet Jakarta Selatan",
      };
      try {
        if (form.remember) {
          localStorage.setItem("meow_pos_cashier", JSON.stringify(cashier));
        }
      } catch {}
      onLogin(cashier);
    }, 700);
  };

  return (
    <div className="meow-pos-auth">
      <div className="meow-pos-auth__bg">
        <div className="meow-pos-auth__blob meow-pos-auth__blob--1" />
        <div className="meow-pos-auth__blob meow-pos-auth__blob--2" />
        <div className="meow-pos-auth__blob meow-pos-auth__blob--3" />
      </div>

      <div className="meow-pos-auth__card">
        <Link to="/" className="meow-pos-auth__back">
          <Icon icon="solar:arrow-left-linear" />
          <span>Kembali</span>
        </Link>

        <div className="meow-pos-auth__brand">
          <div className="meow-pos-auth__logo">
            <span className="meow-pos-auth__paw">🐾</span>
          </div>
          <div>
            <div className="meow-pos-auth__brand-name">MEOW POS</div>
            <div className="meow-pos-auth__brand-tag">Modern Point of Sale System</div>
          </div>
        </div>

        <h1 className="meow-pos-auth__title">Masuk ke Kasir</h1>
        <p className="meow-pos-auth__subtitle">
          Login dengan akun kasir Anda untuk mulai transaksi
        </p>

        {error && (
          <div className="meow-pos-auth__alert">
            <Icon icon="solar:danger-circle-bold" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="meow-pos-auth__form" autoComplete="off">
          <div className="meow-pos-auth__field">
            <label className="meow-pos-auth__label">Email / Username</label>
            <div className="meow-pos-auth__input-wrap">
              <Icon icon="solar:user-circle-outline" className="meow-pos-auth__input-icon" />
              <input
                type="email"
                className="meow-pos-auth__input"
                placeholder="kasir@meowpos.id"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="meow-pos-auth__field">
            <label className="meow-pos-auth__label">Password</label>
            <div className="meow-pos-auth__input-wrap">
              <Icon icon="solar:lock-password-outline" className="meow-pos-auth__input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                className="meow-pos-auth__input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="meow-pos-auth__toggle-pw"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password"
              >
                <Icon icon={showPassword ? "solar:eye-closed-linear" : "solar:eye-linear"} />
              </button>
            </div>
          </div>

          <div className="meow-pos-auth__field">
            <label className="meow-pos-auth__label">Outlet</label>
            <div className="meow-pos-auth__input-wrap">
              <Icon icon="solar:shop-outline" className="meow-pos-auth__input-icon" />
              <select
                className="meow-pos-auth__input meow-pos-auth__select"
                value={form.outlet}
                onChange={(e) => setForm({ ...form, outlet: e.target.value })}
                disabled={loading}
              >
                <option value="outlet-1">🏪 Outlet Jakarta Selatan</option>
                <option value="outlet-2">🏪 Outlet Jakarta Pusat</option>
                <option value="outlet-3">🏪 Outlet Bandung Dago</option>
                <option value="outlet-4">🏪 Outlet Surabaya Pusat</option>
              </select>
            </div>
          </div>

          <div className="meow-pos-auth__row">
            <label className="meow-pos-auth__check">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) => setForm({ ...form, remember: e.target.checked })}
              />
              <span>Ingat saya</span>
            </label>
            <a href="#" onClick={(e) => { e.preventDefault(); setError("Hubungi admin untuk reset password"); }} className="meow-pos-auth__link">
              Lupa password?
            </a>
          </div>

          <button
            type="submit"
            className="meow-pos-auth__btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="meow-pos-auth__spinner" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <Icon icon="solar:login-2-bold" />
                <span>Masuk ke Kasir</span>
              </>
            )}
          </button>

          <div className="meow-pos-auth__demo">
            <Icon icon="solar:info-circle-linear" />
            <div>
              <strong>Akun demo:</strong>{" "}
              <code>kasir@meowpos.id</code> / <code>meow1234</code>
              <div className="meow-pos-auth__demo-note">
                Klik tombol masuk — tidak ada validasi backend, data dummy.
              </div>
            </div>
          </div>
        </form>

        <div className="meow-pos-auth__footer">
          <span>Belum punya akun?</span>{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); setError("Hubungi manager outlet untuk aktivasi akun kasir"); }} className="meow-pos-auth__link">
            Hubungi Manager
          </a>
        </div>
      </div>
    </div>
  );
};

export default MeowPosLoginLayer;
