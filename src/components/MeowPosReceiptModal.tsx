import { Modal, Button } from "react-bootstrap";
import { Icon } from "@iconify/react/dist/iconify.js";
import type { PaymentLine } from "./MeowPosPaymentModal";

export interface ReceiptData {
  orderId: string;
  date: string;
  cashier: string;
  outlet: string;
  lines: PaymentLine[];
  total: number;
  paid: number;
  change: number;
  method: "cash" | "qris" | "debit";
}

interface MeowPosReceiptModalProps {
  show: boolean;
  onHide: () => void;
  receipt: ReceiptData | null;
  onNewTransaction: () => void;
}

const MeowPosReceiptModal = ({
  show,
  onHide,
  receipt,
  onNewTransaction,
}: MeowPosReceiptModalProps) => {
  if (!receipt) return null;

  const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const methodLabels = {
    cash: { label: "Tunai", icon: "solar:dollar-minimalistic-bold" },
    qris: { label: "QRIS", icon: "solar:qr-code-bold" },
    debit: { label: "Kartu Debit", icon: "solar:card-bold" },
  };
  const m = methodLabels[receipt.method];

  return (
    <Modal show={show} onHide={onHide} centered className="meow-pos-receipt-modal" size="md">
      <Modal.Body className="meow-pos-receipt-modal__body">
        <div className="meow-pos-receipt">
          {/* Success header */}
          <div className="meow-pos-receipt__success">
            <div className="meow-pos-receipt__success-circle">
              <Icon icon="solar:check-read-bold" />
            </div>
            <h2 className="meow-pos-receipt__success-title">Transaksi Berhasil!</h2>
            <p className="meow-pos-receipt__success-sub">
              Struk telah dikirim ke printer
            </p>
          </div>

          {/* Receipt paper */}
          <div className="meow-pos-receipt__paper">
            <div className="meow-pos-receipt__header">
              <div className="meow-pos-receipt__brand">
                <span className="meow-pos-receipt__brand-paw">🐾</span>
                <span className="meow-pos-receipt__brand-name">MEOW POS</span>
              </div>
              <div className="meow-pos-receipt__outlet">{receipt.outlet}</div>
              <div className="meow-pos-receipt__date">{formatDate(receipt.date)}</div>
            </div>

            <div className="meow-pos-receipt__meta">
              <div className="meow-pos-receipt__meta-row">
                <span>No. Order</span>
                <strong>#{receipt.orderId}</strong>
              </div>
              <div className="meow-pos-receipt__meta-row">
                <span>Kasir</span>
                <strong>{receipt.cashier}</strong>
              </div>
            </div>

            <div className="meow-pos-receipt__divider" />

            <div className="meow-pos-receipt__items">
              {receipt.lines.map((l) => (
                <div key={l.productId} className="meow-pos-receipt__item">
                  <div className="meow-pos-receipt__item-line">
                    <span className="meow-pos-receipt__item-emoji">{l.emoji}</span>
                    <span className="meow-pos-receipt__item-name">{l.name}</span>
                  </div>
                  <div className="meow-pos-receipt__item-qty">{l.qty} ×</div>
                  <div className="meow-pos-receipt__item-price">
                    {formatRupiah(l.price * l.qty)}
                  </div>
                </div>
              ))}
            </div>

            <div className="meow-pos-receipt__divider" />

            <div className="meow-pos-receipt__totals">
              <div className="meow-pos-receipt__total-row">
                <span>Subtotal</span>
                <span>{formatRupiah(receipt.total)}</span>
              </div>
              <div className="meow-pos-receipt__total-row meow-pos-receipt__total-row--main">
                <span>TOTAL</span>
                <span>{formatRupiah(receipt.total)}</span>
              </div>
              <div className="meow-pos-receipt__total-row">
                <span>
                  <Icon icon={m.icon} /> {m.label}
                </span>
                <span>{formatRupiah(receipt.paid)}</span>
              </div>
              {receipt.change > 0 && (
                <div className="meow-pos-receipt__total-row meow-pos-receipt__total-row--change">
                  <span>Kembalian</span>
                  <span>{formatRupiah(receipt.change)}</span>
                </div>
              )}
            </div>

            <div className="meow-pos-receipt__divider" />

            <div className="meow-pos-receipt__footer-note">
              Terima kasih telah berbelanja! 🐾
              <br />
              <small>Simpan struk ini sebagai bukti pembayaran yang sah.</small>
            </div>
          </div>

          <div className="meow-pos-receipt__actions">
            <Button
              variant="light"
              className="meow-pos-receipt__btn meow-pos-receipt__btn--secondary"
              onClick={() => {
                // Give DOM a tick to render kuitansi, then print
                setTimeout(() => window.print(), 100);
              }}
            >
              <Icon icon="solar:printer-minimalistic-bold" />
              <span>Cetak Struk</span>
            </Button>
            <Button
              variant="primary"
              className="meow-pos-receipt__btn meow-pos-receipt__btn--primary"
              onClick={() => {
                onNewTransaction();
                onHide();
              }}
            >
              <Icon icon="solar:add-circle-bold" />
              <span>Transaksi Baru</span>
            </Button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default MeowPosReceiptModal;
