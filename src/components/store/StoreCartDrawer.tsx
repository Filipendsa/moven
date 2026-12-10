"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  X,
  Trash2,
  Plus,
  Minus,
  QrCode,
  Copy,
  Check,
  MessageCircle,
  Loader2,
  AlertCircle,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { publicEnv } from "@/shared/config/env";
import { CartItem, PixCartOrderResult } from "./types";

interface StoreCartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type CheckoutStep = "CART" | "DETAILS" | "PIX";

export default function StoreCartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: StoreCartDrawerProps) {
  const { locale, dict } = useDictionary();
  const t = dict.store;

  const [step, setStep] = useState<CheckoutStep>("CART");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pixResult, setPixResult] = useState<PixCartOrderResult | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!pixResult?.pixCode) return;
    QRCode.toDataURL(pixResult.pixCode, {
      width: 220,
      margin: 2,
      color: { dark: "#15524D", light: "#ffffff" },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR generation error:", err));
  }, [pixResult]);

  if (!open) return null;

  const totalCents = items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 11) v = v.slice(0, 11);
    if (v.length > 10) {
      v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    } else if (v.length > 6) {
      v = `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
    } else if (v.length > 2) {
      v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    }
    setBuyerPhone(v);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CHECKOUT_PIX_CART",
          buyerName,
          buyerEmail,
          buyerPhone,
          items: items.map((i) => ({
            productId: i.productId,
            shirtSize: i.shirtSize,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao gerar Pix.");
      }
      setPixResult(data);
      setStep("PIX");
      onClearCart();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === "PIX") {
      setStep("CART");
      setPixResult(null);
    }
    onClose();
  };

  const whatsappUrl = pixResult
    ? `https://wa.me/${publicEnv.receiptWhatsapp}?text=${encodeURIComponent(
        `Olá ${publicEnv.receiptContactName}! Segue o comprovante do meu pedido na Lojinha MOVEN:\n` +
          `• Protocolo: #${pixResult.protocol}\n` +
          `• Itens: ${pixResult.itemsSummary}\n` +
          `• Total: ${pixResult.amountFormatted}`
      )}`
    : "#";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"
      onClick={handleCloseDrawer}
    >
      <div
        className="bg-surface text-ink w-full max-w-md h-full flex flex-col shadow-2xl border-l border-line"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header + Stepper */}
        <div className="p-5 border-b border-line space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg flex items-center gap-2 text-ink">
              <ShoppingBag className="w-5 h-5 text-moven-olive-strong dark:text-moven-olive" />
              {t.cartTitle}
            </h2>
            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label="Fechar carrinho"
              className="w-9 h-9 rounded-full bg-surface-sunken hover:bg-line flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold text-center">
            {(["CART", "DETAILS", "PIX"] as const).map((s, idx) => {
              const label =
                s === "CART"
                  ? t.stepCart
                  : s === "DETAILS"
                  ? t.stepDetails
                  : t.stepPix;
              const isActive = step === s;
              return (
                <div
                  key={s}
                  className={`py-1.5 rounded-full ${
                    isActive
                      ? "bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-bold"
                      : "bg-surface-sunken text-ink-muted"
                  }`}
                >
                  {idx + 1}. {label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === "CART" && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center text-sm text-ink-muted space-y-2">
                  <ShoppingBag className="w-10 h-10 mx-auto text-ink-muted/30" />
                  <p>{t.cartEmpty}</p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3 p-3 rounded-2xl bg-surface-sunken border border-line"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm truncate text-ink">
                          {item.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-status-danger hover:opacity-80 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {item.shirtSize && (
                        <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-surface border border-line text-ink">
                          {item.shirtSize}
                        </span>
                      )}
                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center gap-2 bg-surface rounded-lg border border-line px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            className="p-1 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs font-bold w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            className="p-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-sm text-moven-olive-strong dark:text-moven-olive">
                          {formatBrl(item.priceCents * item.quantity, locale)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {step === "DETAILS" && (
            <form
              id="store-checkout-form"
              onSubmit={handleSubmitOrder}
              className="space-y-4"
            >
              <button
                type="button"
                onClick={() => setStep("CART")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-moven-secondary dark:text-moven-blue hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {t.backToCart}
              </button>

              <div className="p-3.5 rounded-2xl bg-surface-sunken border border-line text-xs space-y-1">
                {items.map((i) => (
                  <div key={i.key} className="flex justify-between text-ink-secondary">
                    <span>
                      {i.title}
                      {i.shirtSize ? ` (${i.shirtSize})` : ""} × {i.quantity}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatBrl(i.priceCents * i.quantity, locale)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-moven-olive-strong dark:text-moven-olive flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5" />
                  {t.pixOnlyBadge}
                </p>
                <input
                  type="text"
                  required
                  placeholder={t.namePlaceholder}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full min-h-[44px] bg-surface border border-line-strong rounded-xl px-3.5 py-2.5 text-sm text-ink"
                />
                <input
                  type="email"
                  required
                  placeholder={t.emailPlaceholder}
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full min-h-[44px] bg-surface border border-line-strong rounded-xl px-3.5 py-2.5 text-sm text-ink"
                />
                <input
                  type="text"
                  required
                  placeholder={t.phonePlaceholder}
                  value={buyerPhone}
                  onChange={handlePhoneChange}
                  className="w-full min-h-[44px] bg-surface border border-line-strong rounded-xl px-3.5 py-2.5 text-sm text-ink"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-status-danger/10 border border-status-danger/35 text-status-danger text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </form>
          )}

          {step === "PIX" && pixResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-heading font-bold text-base text-status-success flex items-center gap-1.5">
                  <QrCode className="w-5 h-5" />
                  {t.pixSuccessTitle}
                </span>
                <span className="font-mono text-xs bg-surface-sunken border border-line px-2.5 py-0.5 rounded-full font-bold text-ink">
                  #{pixResult.protocol}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-surface-sunken border border-line text-xs flex justify-between items-center">
                <span className="text-ink-muted">{t.cartSubtotal}:</span>
                <span className="font-heading font-bold text-lg text-moven-primary dark:text-moven-olive">
                  {pixResult.amountFormatted}
                </span>
              </div>

              {qrDataUrl && (
                <div className="flex justify-center">
                  <div className="bg-white p-3 rounded-2xl border border-line shadow-sm">
                    <img
                      src={qrDataUrl}
                      alt="QR Code Pix"
                      className="w-48 h-48 object-contain"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 bg-surface-sunken p-2.5 rounded-xl border border-line">
                <span className="font-mono text-[11px] truncate text-ink-muted">
                  {pixResult.pixCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(pixResult.pixCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] px-3 py-1.5 rounded-lg flex-shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> {t.copyPixCode}
                    </>
                  )}
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold py-3 px-4 rounded-xl hover:opacity-95 transition-opacity text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                {t.sendReceiptWhatsapp}
              </a>

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full min-h-[44px] py-2.5 rounded-xl border border-line-strong text-xs font-semibold hover:bg-surface-sunken cursor-pointer"
              >
                {t.clearAndClose}
              </button>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {step !== "PIX" && items.length > 0 && (
          <div className="p-5 border-t border-line bg-surface-sunken space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted font-semibold">
                {t.cartSubtotal}
              </span>
              <span className="font-heading font-bold text-xl text-ink">
                {formatBrl(totalCents, locale)}
              </span>
            </div>

            {step === "CART" ? (
              <button
                type="button"
                onClick={() => setStep("DETAILS")}
                className="w-full min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold py-3.5 rounded-full transition-colors text-sm shadow-md cursor-pointer"
              >
                {t.goToCheckout}
              </button>
            ) : (
              <button
                type="submit"
                form="store-checkout-form"
                disabled={submitting}
                className="w-full min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold py-3.5 rounded-full transition-colors text-sm shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.generatingPix}
                  </>
                ) : (
                  <>
                    <QrCode className="w-4 h-4" />
                    {t.continueToPix}
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
