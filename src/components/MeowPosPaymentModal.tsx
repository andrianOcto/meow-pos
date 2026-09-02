import { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import { Icon } from "@iconify/react/dist/iconify.js";

export interface PaymentLine {
  productId: string;
  name: string;
  emoji: string;
  price: number;
  qty: number;
}

interface MeowPosPaymentModalProps {
  show: boolean;
  onHide: () => void;
  total: number;
  lines: PaymentLine[];
  onConfirm: (method: "cash" | "qris" | "debit", paidAmount: number) => void;
}

const MeowPosPaymentModal = ({
  show,
  onHide,
  total,
  lines,
  onConfirm,
}: MeowPosPaymentModalProps) => {
  const [method, setMethod] = useState<"cash" | "qris" | "debit">("cash");
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [processing, setProcessing] = useState(false);
  const [qrisStep, setQrisStep] = useState<"scan" | "success">("scan");
  const [qrisCountdown, setQrisCountdown] = useState(60);

  useEffect(() => {
    if (show) {
      setMethod("cash");
      setCashReceived(0);
      setProcessing(false);
      setQrisStep("scan");
      setQrisCountdown(60);
    }
  }, [show]);

  useEffect(() => {
    if (method === "qris" && qrisStep === "scan" && qrisCountdown > 0) {
      const t = setTimeout(() => setQrisCountdown((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }
    if (qrisCountdown === 0 && qrisStep === "scan") {
      setQrisStep("scan"); // expired handling
    }
  }, [qrisCountdown, method, qrisStep]);

  const formatRupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");

  const cashValid = method !== "cash" || cashReceived >= total;
  const change = method === "cash" && cashValid ? cashReceived - total : 0;

  const quickCash = [50000, 100000, 200000, 500000, 1000000];

  const handlePay = () => {
    if (!cashValid) return;
    setProcessing(true);
    setTimeout(() => {
      onConfirm(method, method === "cash" ? cashReceived : total);
      setProcessing(false);
    }, 700);
  };

  const handleQrisSimulate = () => {
    setQrisStep("success");
    setTimeout(() => {
      onConfirm("qris", total);
    }, 900);
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg" className="meow-pos-modal">
      <Modal.Header closeButton className="meow-pos-modal__header">
        <Modal.Title className="meow-pos-modal__title">
          <Icon icon="solar:card-recive-outline" />
          <span>Pembayaran</span>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="meow-pos-modal__body">
        <div className="meow-pos-modal__total">
          <div className="meow-pos-modal__total-label">Total Tagihan</div>
          <div className="meow-pos-modal__total-value">{formatRupiah(total)}</div>
          <div className="meow-pos-modal__total-items">
            {lines.reduce((s, l) => s + l.qty, 0)} item • {lines.length} produk
          </div>
        </div>

        <div className="meow-pos-modal__methods">
          <button
            type="button"
            className={`meow-pos-method ${method === "cash" ? "meow-pos-method--active" : ""}`}
            onClick={() => setMethod("cash")}
          >
            <Icon icon="solar:dollar-minimalistic-linear" className="meow-pos-method__icon" />
            <div className="meow-pos-method__name">Tunai</div>
            <div className="meow-pos-method__desc">Bayar cash</div>
          </button>
          <button
            type="button"
            className={`meow-pos-method ${method === "qris" ? "meow-pos-method--active" : ""}`}
            onClick={() => setMethod("qris")}
          >
            <Icon icon="solar:qr-code-outline" className="meow-pos-method__icon" />
            <div className="meow-pos-method__name">QRIS</div>
            <div className="meow-pos-method__desc">E-wallet / m-banking</div>
          </button>
          <button
            type="button"
            className={`meow-pos-method ${method === "debit" ? "meow-pos-method--active" : ""}`}
            onClick={() => setMethod("debit")}
          >
            <Icon icon="solar:card-outline" className="meow-pos-method__icon" />
            <div className="meow-pos-method__name">Debit</div>
            <div className="meow-pos-method__desc">Kartu ATM</div>
          </button>
        </div>

        {method === "cash" && (
          <div className="meow-pos-modal__cash">
            <label className="meow-pos-modal__label">Tunai Diterima</label>
            <div className="meow-pos-modal__input-wrap">
              <span className="meow-pos-modal__input-prefix">Rp</span>
              <input
                type="number"
                className="meow-pos-modal__input"
                value={cashReceived || ""}
                onChange={(e) => setCashReceived(parseInt(e.target.value) || 0)}
                placeholder="0"
                autoFocus
              />
              {cashReceived > 0 && (
                <button
                  type="button"
                  className="meow-pos-modal__input-clear"
                  onClick={() => setCashReceived(0)}
                >
                  <Icon icon="solar:close-circle-bold" />
                </button>
              )}
            </div>
            <div className="meow-pos-modal__quick">
              {quickCash.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`meow-pos-modal__quick-btn ${cashReceived === amt ? "meow-pos-modal__quick-btn--active" : ""}`}
                  onClick={() => setCashReceived(amt)}
                >
                  {formatRupiah(amt)}
                </button>
              ))}
              <button
                type="button"
                className="meow-pos-modal__quick-btn meow-pos-modal__quick-btn--exact"
                onClick={() => setCashReceived(total)}
              >
                <Icon icon="solar:check-circle-bold" />
                Pas
              </button>
            </div>
            {cashReceived >= total && cashReceived > 0 && (
              <div className="meow-pos-modal__change">
                <Icon icon="solar:wallet-money-bold" />
                <div>
                  <div className="meow-pos-modal__change-label">Kembalian</div>
                  <div className="meow-pos-modal__change-value">{formatRupiah(change)}</div>
                </div>
              </div>
            )}
            {cashReceived > 0 && cashReceived < total && (
              <div className="meow-pos-modal__short">
                <Icon icon="solar:danger-triangle-bold" />
                Kurang {formatRupiah(total - cashReceived)}
              </div>
            )}
          </div>
        )}

        {method === "qris" && (
          <div className="meow-pos-modal__qris">
            {qrisStep === "scan" ? (
              <>
                <div className="meow-pos-modal__qris-box">
                  <div className="meow-pos-modal__qris-pattern" />
                  <div className="meow-pos-modal__qris-center">🐾</div>
                  <div className="meow-pos-modal__qris-stamp">SCAN</div>
                </div>
                <div className="meow-pos-modal__qris-timer">
                  <Icon icon="solar:clock-circle-bold" />
                  <span>QR berlaku: <strong>{qrisCountdown}s</strong></span>
                </div>
                <div className="meow-pos-modal__qris-instructions">
                  Buka e-wallet Anda dan scan QR di atas
                </div>
                <Button
                  variant="success"
                  className="meow-pos-modal__simulate-btn"
                  onClick={handleQrisSimulate}
                >
                  <Icon icon="solar:check-circle-bold" /> Simulasi Pembayaran Berhasil
                </Button>
              </>
            ) : (
              <div className="meow-pos-modal__qris-success">
                <div className="meow-pos-modal__qris-success-circle">
                  <Icon icon="solar:check-read-bold" />
                </div>
                <div className="meow-pos-modal__qris-success-text">
                  Pembayaran QRIS berhasil!
                </div>
              </div>
            )}
          </div>
        )}

        {method === "debit" && (
          <div className="meow-pos-modal__debit">
            <div className="meow-pos-modal__debit-icon">
              <Icon icon="solar:card-2-bold" />
            </div>
            <p className="meow-pos-modal__debit-text">
              Masukkan kartu debit ke mesin EDC, lalu masukkan PIN di mesin.
            </p>
            <Button
              variant="primary"
              className="meow-pos-modal__simulate-btn"
              onClick={() => {
                setProcessing(true);
                setTimeout(() => onConfirm("debit", total), 700);
              }}
            >
              <Icon icon="solar:check-circle-bold" /> Simulasi EDC Approved
            </Button>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer className="meow-pos-modal__footer">
        <div className="meow-pos-modal__summary">
          <div className="meow-pos-modal__summary-row">
            <span>Subtotal ({lines.reduce((s, l) => s + l.qty, 0)} item)</span>
            <span>{formatRupiah(total)}</span>
          </div>
          <div className="meow-pos-modal__summary-row meow-pos-modal__summary-row--total">
            <span>Total</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </div>
        <div className="meow-pos-modal__actions">
          <Button
            variant="light"
            onClick={onHide}
            disabled={processing}
            className="meow-pos-modal__cancel"
          >
            Batal
          </Button>
          <Button
            variant="primary"
            onClick={handlePay}
            disabled={!cashValid || processing}
            className="meow-pos-modal__confirm"
          >
            {processing ? (
              <>
                <span className="meow-pos-modal__spinner" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <Icon icon="solar:check-circle-bold" />
                <span>Konfirmasi Bayar</span>
              </>
            )}
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default MeowPosPaymentModal;
