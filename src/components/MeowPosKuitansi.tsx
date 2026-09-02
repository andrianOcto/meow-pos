import type { ReceiptData } from "./MeowPosReceiptModal";

interface MeowPosKuitansiProps {
  receipt: ReceiptData | null;
}

const MeowPosKuitansi = ({ receipt }: MeowPosKuitansiProps) => {
  if (!receipt) return null;

  const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const methodLabels = {
    cash: "TUNAI",
    qris: "QRIS",
    debit: "DEBIT",
  };
  const methodIcons = {
    cash: "[$]",
    qris: "[Q]",
    debit: "[#]",
  };

  // Hitung lebar struk: standard 80mm thermal printer = 32 karakter
  const W = 32;
  const padRight = (s: string, len: number) => {
    if (s.length >= len) return s.slice(0, len);
    return s + " ".repeat(len - s.length);
  };
  const padLeft = (s: string, len: number) => {
    if (s.length >= len) return s.slice(0, len);
    return " ".repeat(len - s.length) + s;
  };
  const padCenter = (s: string, len: number) => {
    if (s.length >= len) return s;
    const total = len - s.length;
    const left = Math.floor(total / 2);
    const right = total - left;
    return " ".repeat(left) + s + " ".repeat(right);
  };
  const line = "=".repeat(W);
  const dash = "-".repeat(W);

  // Build line untuk item dengan qty
  const formatItemLine = (name: string, qty: number, total: number) => {
    const priceStr = formatRupiah(total);
    // First line: name
    // Second line: "  2 x Rp 1.500          Rp 3.000"
    const qtyLine = `  ${qty} x ${formatRupiah(total / qty)}`;
    return {
      name: name.length > W ? name.slice(0, W) : name,
      sub: padRight(qtyLine, W - priceStr.length) + priceStr,
    };
  };

  return (
    <div className="meow-pos-kuitansi" aria-hidden="true">
      <div className="meow-pos-kuitansi__paper">
        <div className="meow-pos-kuitansi__header">
          <div className="meow-pos-kuitansi__brand">MEOW POS</div>
          <div className="meow-pos-kuitansi__outlet">{receipt.outlet}</div>
          <div className="meow-pos-kuitansi__addr">
            Jl. Raya Kemang No. 88, Jakarta Selatan
          </div>
          <div className="meow-pos-kuitansi__addr">Telp: (021) 1234-5678</div>
        </div>

        <div className="meow-pos-kuitansi__sep">{line}</div>

        <div className="meow-pos-kuitansi__meta">
          <div>No   : #{receipt.orderId}</div>
          <div>Tgl  : {formatDate(receipt.date)}</div>
          <div>Kasir: {receipt.cashier}</div>
        </div>

        <div className="meow-pos-kuitansi__sep">{dash}</div>

        <div className="meow-pos-kuitansi__items">
          {receipt.lines.map((l) => {
            const lines = formatItemLine(l.name, l.qty, l.price * l.qty);
            return (
              <div key={l.productId} className="meow-pos-kuitansi__item">
                <div className="meow-pos-kuitansi__item-name">{lines.name}</div>
                <div className="meow-pos-kuitansi__item-sub">{lines.sub}</div>
              </div>
            );
          })}
        </div>

        <div className="meow-pos-kuitansi__sep">{dash}</div>

        <div className="meow-pos-kuitansi__totals">
          <div className="meow-pos-kuitansi__row">
            <span>Subtotal</span>
            <span>{formatRupiah(receipt.total)}</span>
          </div>
          <div className="meow-pos-kuitansi__row">
            <span>Pajak (0%)</span>
            <span>{formatRupiah(0)}</span>
          </div>
          <div className="meow-pos-kuitansi__row meow-pos-kuitansi__row--big">
            <span>TOTAL</span>
            <span>{formatRupiah(receipt.total)}</span>
          </div>
          <div className="meow-pos-kuitansi__row">
            <span>
              {methodIcons[receipt.method]} {methodLabels[receipt.method]}
            </span>
            <span>{formatRupiah(receipt.paid)}</span>
          </div>
          {receipt.change > 0 && (
            <div className="meow-pos-kuitansi__row meow-pos-kuitansi__row--change">
              <span>Kembali</span>
              <span>{formatRupiah(receipt.change)}</span>
            </div>
          )}
        </div>

        <div className="meow-pos-kuitansi__sep">{line}</div>

        <div className="meow-pos-kuitansi__footer">
          <div className="meow-pos-kuitansi__thanks">
            Terima kasih atas kunjungannya!
          </div>
          <div className="meow-pos-kuitansi__barcode">
            <div className="meow-pos-kuitansi__barcode-strip">
              {Array.from({ length: 40 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: (i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2) + "px",
                  }}
                />
              ))}
            </div>
            <div className="meow-pos-kuitansi__barcode-num">
              *{receipt.orderId}*{receipt.date.replace(/[^0-9]/g, "").slice(2, 12)}*
            </div>
          </div>
          <div className="meow-pos-kuitansi__copy">** STRUK PEMBAYARAN **</div>
          <div className="meow-pos-kuitansi__copy">Simpan struk ini sebagai</div>
          <div className="meow-pos-kuitansi__copy">bukti pembayaran yang sah</div>
        </div>
      </div>
    </div>
  );
};

export default MeowPosKuitansi;
