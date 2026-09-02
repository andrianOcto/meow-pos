import { useState, useMemo, useEffect } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Link, useNavigate } from "react-router-dom";
import MeowPosProductCard, { type MeowPosProduct } from "./child/MeowPosProductCard";
import MeowPosPaymentModal, { type PaymentLine } from "./MeowPosPaymentModal";
import MeowPosReceiptModal, { type ReceiptData } from "./MeowPosReceiptModal";
import MeowPosKuitansi from "./MeowPosKuitansi";

interface MeowPosCashierLayerProps {
  cashier: { name: string; shift: string; outlet: string };
  onLogout: () => void;
}

// === MOCK DATA — realistic minimarket products ===
const CATEGORIES = [
  { id: "all", name: "Semua", icon: "solar:widget-4-outline" },
  { id: "makanan", name: "Makanan", icon: "solar:bowl-spoon-outline" },
  { id: "minuman", name: "Minuman", icon: "solar:cup-hot-outline" },
  { id: "snack", name: "Snack", icon: "solar:chef-hat-outline" },
  { id: "kebersihan", name: "Kebersihan", icon: "solar:broom-outline" },
  { id: "atk", name: "ATK", icon: "solar:pen-outline" },
];

const PRODUCTS: MeowPosProduct[] = [
  // Makanan
  { id: "p001", name: "Indomie Goreng", price: 3500, category: "makanan", emoji: "🍜", stock: 45, sku: "IND-GRG-001", color: "#ef4444" },
  { id: "p002", name: "Indomie Kuah Soto", price: 3500, category: "makanan", emoji: "🍲", stock: 32, sku: "IND-SOT-002" },
  { id: "p003", name: "Mie Sedap Goreng", price: 3500, category: "makanan", emoji: "🥡", stock: 28, sku: "MSD-GRG-003" },
  { id: "p004", name: "Pop Mie Rasa Ayam", price: 5000, category: "makanan", emoji: "🍲", stock: 18, sku: "POP-AYM-004" },
  { id: "p005", name: "Nasi Goreng Instan", price: 8500, category: "makanan", emoji: "🍚", stock: 12, sku: "NSG-INS-005", color: "#f59e0b" },
  { id: "p006", name: "Sarden ABC", price: 12000, category: "makanan", emoji: "🐟", stock: 8, sku: "SRD-ABC-006" },
  { id: "p007", name: "Sosis Sonice", price: 9500, category: "makanan", emoji: "🌭", stock: 15, sku: "SOS-SON-007" },
  { id: "p008", name: "Nugget Fiesta", price: 18500, category: "makanan", emoji: "🍗", stock: 0, sku: "NGT-FST-008" },
  // Minuman
  { id: "m001", name: "Aqua 600ml", price: 4000, category: "minuman", emoji: "💧", stock: 60, sku: "AQA-600-001", color: "#0ea5e9" },
  { id: "m002", name: "Teh Botol Sosro", price: 5000, category: "minuman", emoji: "🍵", stock: 38, sku: "TBS-500-002", color: "#10b981" },
  { id: "m003", name: "Coca-Cola 390ml", price: 6000, category: "minuman", emoji: "🥤", stock: 24, sku: "CC-390-003", color: "#dc2626" },
  { id: "m004", name: "Fanta Strawberry", price: 6000, category: "minuman", emoji: "🍓", stock: 18, sku: "FAN-STB-004" },
  { id: "m005", name: "Pocari Sweat", price: 7500, category: "minuman", emoji: "🥛", stock: 22, sku: "PCR-500-005" },
  { id: "m006", name: "Floridina Orange", price: 5500, category: "minuman", emoji: "🍊", stock: 16, sku: "FLD-ORG-006", color: "#f59e0b" },
  { id: "m007", name: "Kopi Sachet ABC", price: 2000, category: "minuman", emoji: "☕", stock: 50, sku: "KPI-ABC-007" },
  { id: "m008", name: "Energen Coklat", price: 3500, category: "minuman", emoji: "🍫", stock: 4, sku: "ENG-CKL-008" },
  // Snack
  { id: "s001", name: "Chitato Sapi Panggang", price: 11000, category: "snack", emoji: "🥔", stock: 20, sku: "CHT-SPG-001", color: "#f59e0b" },
  { id: "s002", name: "Lays Rumput Laut", price: 11000, category: "snack", emoji: "🥔", stock: 18, sku: "LYS-RLT-002" },
  { id: "s003", name: "Tango Wafer Coklat", price: 6500, category: "snack", emoji: "🍫", stock: 25, sku: "TNG-CKL-003" },
  { id: "s004", name: "SilverQueen 65g", price: 14500, category: "snack", emoji: "🍫", stock: 12, sku: "SVQ-65-004" },
  { id: "s005", name: "Beng Beng", price: 2500, category: "snack", emoji: "🍫", stock: 40, sku: "BNB-001-005" },
  { id: "s006", name: "Taro Net 18g", price: 2000, category: "snack", emoji: "🥔", stock: 35, sku: "TRO-18-006" },
  { id: "s007", name: "Qtela Balado", price: 8500, category: "snack", emoji: "🌶️", stock: 22, sku: "QTL-BLD-007" },
  // Kebersihan
  { id: "k001", name: "Sabun Mandi Lifebuoy", price: 4500, category: "kebersihan", emoji: "🧼", stock: 28, sku: "LFB-SMN-001" },
  { id: "k002", name: "Shampoo Sunslick 170ml", price: 22000, category: "kebersihan", emoji: "🧴", stock: 14, sku: "SNS-170-002" },
  { id: "k003", name: "Pasta Gigi Pepsodent", price: 8000, category: "kebersihan", emoji: "🪥", stock: 19, sku: "PGT-PEP-003" },
  { id: "k004", name: "Tissue Paseo 250", price: 12000, category: "kebersihan", emoji: "🧻", stock: 16, sku: "TSO-PSO-004" },
  { id: "k005", name: "Deterjen Rinso 800g", price: 18500, category: "kebersihan", emoji: "🧺", stock: 9, sku: "RNS-800-005" },
  // ATK
  { id: "a001", name: "Pulpen Standard AE7", price: 2500, category: "atk", emoji: "🖊️", stock: 30, sku: "PN-AE7-001" },
  { id: "a002", name: "Buku Tulis Sinar Dunia 58", price: 5500, category: "atk", emoji: "📓", stock: 18, sku: "BTSD-58-002" },
  { id: "a003", name: "Penggaris 30cm", price: 3500, category: "atk", emoji: "📏", stock: 22, sku: "PGR-30-003" },
  { id: "a004", name: "Penghapus Staedtler", price: 4000, category: "atk", emoji: "🧽", stock: 26, sku: "STP-001-004" },
];

const MeowPosCashierLayer = ({ cashier, onLogout }: MeowPosCashierLayerProps) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<PaymentLine[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchCat = activeCategory === "all" || p.category === activeCategory;
      const q = search.toLowerCase();
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, search]);

  const cartTotal = useMemo(
    () => cart.reduce((s, l) => s + l.price * l.qty, 0),
    [cart]
  );
  const cartCount = useMemo(
    () => cart.reduce((s, l) => s + l.qty, 0),
    [cart]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleAdd = (product: MeowPosProduct) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast(`Stok ${product.name} tinggal ${product.stock}`);
          return prev;
        }
        return prev.map((l) =>
          l.productId === product.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          emoji: product.emoji,
          price: product.price,
          qty: 1,
        },
      ];
    });
  };

  const handleQtyChange = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((l) => {
          if (l.productId !== productId) return l;
          const newQty = l.qty + delta;
          const product = PRODUCTS.find((p) => p.id === productId);
          if (product && newQty > product.stock) {
            showToast(`Stok ${l.name} tinggal ${product.stock}`);
            return l;
          }
          return { ...l, qty: newQty };
        })
        .filter((l) => l.qty > 0);
    });
  };

  const handleRemove = (productId: string) => {
    setCart((prev) => prev.filter((l) => l.productId !== productId));
  };

  const handleClearCart = () => {
    if (cart.length === 0) return;
    if (window.confirm("Kosongkan keranjang?")) {
      setCart([]);
      showToast("Keranjang dikosongkan");
    }
  };

  const handlePaymentConfirm = (
    method: "cash" | "qris" | "debit",
    paid: number
  ) => {
    setShowPayment(false);
    const orderId = String(Date.now()).slice(-6);
    const newReceipt: ReceiptData = {
      orderId,
      date: new Date().toISOString(),
      cashier: cashier.name,
      outlet: cashier.outlet,
      lines: [...cart],
      total: cartTotal,
      paid,
      change: method === "cash" ? Math.max(0, paid - cartTotal) : 0,
      method,
    };
    setReceipt(newReceipt);
    setShowReceipt(true);
    // Auto-trigger print after modal animation completes
    setTimeout(() => {
      try { window.print(); } catch {}
    }, 600);
  };

  const handleNewTransaction = () => {
    setCart([]);
    setReceipt(null);
  };

  // Close profile menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".meow-pos-topbar__profile")) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "F2") {
        e.preventDefault();
        document.querySelector<HTMLInputElement>(".meow-pos-cashier__search-input")?.focus();
      } else if (e.key === "F4" && cart.length > 0 && !showPayment) {
        e.preventDefault();
        setShowPayment(true);
      } else if (e.key === "Escape" && showPayment) {
        setShowPayment(false);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [cart.length, showPayment]);

  return (
    <div className="meow-pos-app">
      {/* Topbar */}
      <header className="meow-pos-topbar">
        <div className="meow-pos-topbar__left">
          <div className="meow-pos-topbar__brand">
            <div className="meow-pos-topbar__logo">🐾</div>
            <div>
              <div className="meow-pos-topbar__brand-name">MEOW POS</div>
              <div className="meow-pos-topbar__brand-sub">{cashier.outlet}</div>
            </div>
          </div>
        </div>

        <div className="meow-pos-topbar__right">
          <div className="meow-pos-topbar__time">
            <Icon icon="solar:clock-circle-bold" />
            <span>
              {new Date().toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              WIB
            </span>
          </div>
          <div className="meow-pos-topbar__shortcut">
            <span className="meow-pos-topbar__kbd">F2</span>
            <span>Cari</span>
            <span className="meow-pos-topbar__kbd">F4</span>
            <span>Bayar</span>
          </div>
          <div className="meow-pos-topbar__profile">
            <button
              type="button"
              className="meow-pos-topbar__profile-btn"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <div className="meow-pos-topbar__avatar">{cashier.name.charAt(0)}</div>
              <div className="meow-pos-topbar__profile-info">
                <div className="meow-pos-topbar__profile-name">{cashier.name}</div>
                <div className="meow-pos-topbar__profile-role">Kasir</div>
              </div>
              <Icon icon="solar:alt-arrow-down-linear" />
            </button>
            {showProfileMenu && (
              <div className="meow-pos-topbar__dropdown">
                <div className="meow-pos-topbar__dropdown-header">
                  <div className="meow-pos-topbar__avatar meow-pos-topbar__avatar--lg">
                    {cashier.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{cashier.name}</div>
                    <div style={{ fontSize: 12, color: "var(--meow-fg-muted)" }}>
                      {cashier.shift}
                    </div>
                  </div>
                </div>
                <div className="meow-pos-topbar__dropdown-divider" />
                <button className="meow-pos-topbar__dropdown-item" onClick={() => showToast("Profil: Coming soon")}>
                  <Icon icon="solar:user-circle-outline" />
                  <span>Profil Saya</span>
                </button>
                <button className="meow-pos-topbar__dropdown-item" onClick={() => showToast("Shift: Coming soon")}>
                  <Icon icon="solar:clock-circle-outline" />
                  <span>Info Shift</span>
                </button>
                <button className="meow-pos-topbar__dropdown-item" onClick={() => showToast("Laporan: Coming soon")}>
                  <Icon icon="solar:chart-square-outline" />
                  <span>Laporan Harian</span>
                </button>
                <div className="meow-pos-topbar__dropdown-divider" />
                <Link to="/" className="meow-pos-topbar__dropdown-item" onClick={() => setShowProfileMenu(false)}>
                  <Icon icon="solar:home-angle-outline" />
                  <span>Ke Beranda Template</span>
                </Link>
                <button
                  className="meow-pos-topbar__dropdown-item meow-pos-topbar__dropdown-item--danger"
                  onClick={() => {
                    if (window.confirm("Yakin ingin keluar dari kasir?")) {
                      onLogout();
                    }
                  }}
                >
                  <Icon icon="solar:logout-2-outline" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main: 2 columns */}
      <div className="meow-pos-cashier">
        {/* LEFT: Product grid */}
        <main className="meow-pos-cashier__left">
          <div className="meow-pos-cashier__search">
            <Icon icon="solar:magnifer-linear" className="meow-pos-cashier__search-icon" />
            <input
              type="search"
              className="meow-pos-cashier__search-input"
              placeholder="Cari produk atau scan barcode... (tekan F2)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            {search && (
              <button
                className="meow-pos-cashier__search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear"
              >
                <Icon icon="solar:close-circle-bold" />
              </button>
            )}
          </div>

          <div className="meow-pos-cashier__categories">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`meow-pos-cat ${activeCategory === c.id ? "meow-pos-cat--active" : ""}`}
                onClick={() => setActiveCategory(c.id)}
              >
                <Icon icon={c.icon} className="meow-pos-cat__icon" />
                <span>{c.name}</span>
              </button>
            ))}
          </div>

          <div className="meow-pos-cashier__products">
            <div className="meow-pos-cashier__products-header">
              <div>
                <h3 className="meow-pos-cashier__products-title">
                  {CATEGORIES.find((c) => c.id === activeCategory)?.name}
                </h3>
                <p className="meow-pos-cashier__products-sub">
                  {filteredProducts.length} produk tersedia
                </p>
              </div>
              <div className="meow-pos-cashier__products-sort">
                <Icon icon="solar:tuning-2-outline" />
                <span>Urut: Populer</span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="meow-pos-empty">
                <Icon icon="solar:box-outline" className="meow-pos-empty__icon" />
                <h4>Produk tidak ditemukan</h4>
                <p>Coba kata kunci lain atau pilih kategori berbeda</p>
              </div>
            ) : (
              <div className="meow-pos-cashier__grid">
                {filteredProducts.map((p) => (
                  <MeowPosProductCard key={p.id} product={p} onAdd={handleAdd} />
                ))}
              </div>
            )}
          </div>
        </main>

        {/* RIGHT: Cart */}
        <aside className="meow-pos-cashier__right">
          <div className="meow-pos-cart">
            <div className="meow-pos-cart__header">
              <div>
                <h3 className="meow-pos-cart__title">
                  <Icon icon="solar:cart-large-2-bold" />
                  <span>Keranjang</span>
                </h3>
                <p className="meow-pos-cart__sub">
                  {cartCount > 0 ? `${cartCount} item • ${cart.length} produk` : "Belum ada item"}
                </p>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  className="meow-pos-cart__clear"
                  onClick={handleClearCart}
                  title="Kosongkan keranjang"
                >
                  <Icon icon="solar:trash-bin-trash-outline" />
                </button>
              )}
            </div>

            <div className="meow-pos-cart__items">
              {cart.length === 0 ? (
                <div className="meow-pos-cart__empty">
                  <Icon icon="solar:cart-large-2-outline" className="meow-pos-cart__empty-icon" />
                  <p>Keranjang kosong</p>
                  <span>Klik produk di sebelah kiri untuk menambahkan</span>
                </div>
              ) : (
                cart.map((line) => (
                  <div key={line.productId} className="meow-pos-cart__item">
                    <div className="meow-pos-cart__item-emoji">{line.emoji}</div>
                    <div className="meow-pos-cart__item-body">
                      <div className="meow-pos-cart__item-name">{line.name}</div>
                      <div className="meow-pos-cart__item-price">
                        {formatRupiah(line.price)}
                      </div>
                    </div>
                    <div className="meow-pos-cart__item-qty">
                      <button
                        type="button"
                        onClick={() => handleQtyChange(line.productId, -1)}
                        aria-label="Kurangi"
                      >
                        <Icon icon="solar:minus-bold" />
                      </button>
                      <span>{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => handleQtyChange(line.productId, 1)}
                        aria-label="Tambah"
                      >
                        <Icon icon="solar:add-bold" />
                      </button>
                    </div>
                    <div className="meow-pos-cart__item-total">
                      {formatRupiah(line.price * line.qty)}
                    </div>
                    <button
                      type="button"
                      className="meow-pos-cart__item-remove"
                      onClick={() => handleRemove(line.productId)}
                      aria-label="Hapus"
                    >
                      <Icon icon="solar:trash-bin-trash-outline" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="meow-pos-cart__footer">
              <div className="meow-pos-cart__summary">
                <div className="meow-pos-cart__row">
                  <span>Subtotal ({cartCount} item)</span>
                  <span>{formatRupiah(cartTotal)}</span>
                </div>
                <div className="meow-pos-cart__row">
                  <span>Pajak (0%)</span>
                  <span>{formatRupiah(0)}</span>
                </div>
                <div className="meow-pos-cart__row meow-pos-cart__row--total">
                  <span>Total</span>
                  <span>{formatRupiah(cartTotal)}</span>
                </div>
              </div>
              <button
                type="button"
                className="meow-pos-cart__pay"
                disabled={cart.length === 0}
                onClick={() => setShowPayment(true)}
              >
                <Icon icon="solar:card-recive-bold" />
                <span>Bayar Sekarang</span>
                <span className="meow-pos-cart__pay-kbd">F4</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Modals */}
      <MeowPosPaymentModal
        show={showPayment}
        onHide={() => setShowPayment(false)}
        total={cartTotal}
        lines={cart}
        onConfirm={handlePaymentConfirm}
      />
      <MeowPosReceiptModal
        show={showReceipt}
        onHide={() => setShowReceipt(false)}
        receipt={receipt}
        onNewTransaction={handleNewTransaction}
      />

      {/* Hidden thermal-style kuitansi (only visible when printing) */}
      <MeowPosKuitansi receipt={receipt} />

      {/* Toast */}
      {toastMsg && (
        <div className="meow-pos-toast">
          <Icon icon="solar:info-circle-bold" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};

export default MeowPosCashierLayer;
