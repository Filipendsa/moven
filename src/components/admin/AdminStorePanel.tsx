"use client";

import { useState, useEffect, useCallback } from "react";
import { adminFetch } from "@/shared/infrastructure/auth/adminFetch";
import {
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  MessageCircle,
  Loader2,
  ImagePlus,
  X,
  ShoppingBag,
  Star,
  RefreshCw,
} from "lucide-react";

interface AdminStoreProduct {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  priceFormatted: string;
  images: string[];
  hasSizes: boolean;
  likesCount: number;
  isActive: boolean;
}

interface AdminStoreReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface AdminStoreReviewEvent {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  status: "PENDING" | "PUBLISHED" | "FAILED";
  errorMessage: string | null;
  attempts: number;
  createdAt: string;
  publishedAt: string | null;
}

interface AdminStoreOrder {
  id: string;
  protocol: string;
  productTitle: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhoneFormatted: string;
  whatsAppUrl: string;
  shirtSize: string | null;
  quantity: number;
  amountFormatted: string;
  paymentStatus: "PENDING" | "PAID" | "CANCELED";
  createdAt: string;
}

export default function AdminStorePanel() {
  const [products, setProducts] = useState<AdminStoreProduct[]>([]);
  const [reviews, setReviews] = useState<AdminStoreReview[]>([]);
  const [reviewEvents, setReviewEvents] = useState<AdminStoreReviewEvent[]>([]);
  const [orders, setOrders] = useState<AdminStoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [republishingId, setRepublishingId] = useState<string | null>(null);

  // Product Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceBrl, setPriceBrl] = useState("70.00");
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [hasSizes, setHasSizes] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const loadStore = useCallback(async () => {
    try {
      const res = await adminFetch("/api/admin/store");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setReviews(data.reviews || []);
        setReviewEvents(data.reviewEvents || []);
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error("Erro ao carregar lojinha:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    adminFetch("/api/admin/store")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setProducts(data.products || []);
        setReviews(data.reviews || []);
        setReviewEvents(data.reviewEvents || []);
        setOrders(data.orders || []);
      })
      .catch((err) => console.error("Erro ao carregar lojinha:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setPriceBrl("70.00");
    setImages([]);
    setNewImageUrl("");
    setHasSizes(true);
    setIsActive(true);
    setShowForm(false);
  };

  const openEditProduct = (p: AdminStoreProduct) => {
    setEditingId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setPriceBrl((p.priceCents / 100).toFixed(2));
    setImages(p.images || []);
    setHasSizes(p.hasSizes);
    setIsActive(p.isActive);
    setShowForm(true);
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const priceCents = Math.round(parseFloat(priceBrl.replace(",", ".")) * 100);
      const res = await adminFetch("/api/admin/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId || undefined,
          title,
          description,
          priceCents,
          images,
          hasSizes,
          isActive,
        }),
      });
      if (res.ok) {
        resetForm();
        loadStore();
      }
    } catch (err) {
      console.error("Erro ao salvar produto:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleOrderStatus = async (
    orderId: string,
    status: AdminStoreOrder["paymentStatus"]
  ) => {
    await adminFetch("/api/admin/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    loadStore();
  };

  const handleDelete = async (type: "product" | "review", id: string) => {
    await adminFetch(`/api/admin/store?type=${type}&id=${id}`, {
      method: "DELETE",
    });
    loadStore();
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-ink-muted flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-moven-olive-strong dark:text-moven-olive" />
        Carregando Lojinha...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-heading flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-moven-olive-strong dark:text-moven-olive" />
            Produtos da Lojinha (Pix)
          </h2>
          <p className="text-xs text-ink-muted">
            Cadastre produtos, valores, descrições e fotos para o carrossel.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 bg-moven-olive text-[#0B2422] font-heading font-bold text-xs px-4 py-2.5 rounded-full hover:bg-moven-light transition-colors"
        >
          <Plus className="w-4 h-4" />
          Adicionar Produto
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-surface border border-moven-primary dark:border-moven-olive/30 rounded-2xl p-5 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-base">
              {editingId ? "Editar Produto" : "Novo Produto"}
            </h3>
            <button type="button" onClick={resetForm}>
              <X className="w-5 h-5 text-ink-muted" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Nome do Produto *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Camisa Oficial MOVEN"
                className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Valor (R$) *
              </label>
              <input
                type="text"
                required
                value={priceBrl}
                onChange={(e) => setPriceBrl(e.target.value)}
                placeholder="70.00"
                className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Descrição *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          {/* Carousel Images Manager */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold">
              Fotos do Carrossel
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Cole a URL da foto (/images/... ou https://...)"
                className="flex-1 bg-white/70 dark:bg-black/30 border border-black/15 dark:border-white/15 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 py-2 rounded-xl bg-black/10 dark:bg-white/10 text-xs font-semibold hover:bg-black/20"
              >
                Adicionar URL
              </button>
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-moven-olive/20 text-xs font-semibold cursor-pointer hover:bg-moven-olive/30">
                <ImagePlus className="w-4 h-4" />
                Upload Foto
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative w-16 h-16 rounded-xl overflow-hidden border border-black/15"
                  >
                    <img
                      src={img}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasSizes}
                onChange={(e) => setHasSizes(e.target.checked)}
                className="accent-moven-primary dark:accent-moven-olive"
              />
              Possui tamanhos (PP a XG)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-moven-primary dark:accent-moven-olive"
              />
              Visível na lojinha
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-moven-primary dark:bg-[#071917] text-moven-light font-heading font-bold text-xs px-6 py-2.5 rounded-full hover:opacity-90 transition-colors disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar Produto"}
          </button>
        </form>
      )}

      {/* Products List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map((p) => (
          <div
            key={p.id}
            className="bg-surface border border-line rounded-2xl p-4 flex gap-4 items-start"
          >
            <img
              src={p.images[0] || "/images/moven-logo.png"}
              alt={p.title}
              className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-black/10"
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-sm truncate">{p.title}</h4>
                <span className="font-bold text-xs text-moven-olive-strong dark:text-moven-olive whitespace-nowrap">
                  {p.priceFormatted}
                </span>
              </div>
              <p className="text-xs text-ink-muted line-clamp-2">
                {p.description}
              </p>
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-ink-muted">
                  {p.images.length} foto(s) · {p.likesCount} curtida(s)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditProduct(p)}
                    className="p-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/15"
                    title="Editar"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete("product", p.id)}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Store Pix Orders */}
      <div className="space-y-3">
        <h3 className="font-heading font-bold text-base">
          Pedidos da Lojinha ({orders.length})
        </h3>
        {orders.length === 0 ? (
          <p className="text-xs text-ink-muted">
            Nenhum pedido realizado na lojinha ainda.
          </p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((o) => (
              <div
                key={o.id}
                className="bg-surface border border-line rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-sm">
                    {o.buyerName} ·{" "}
                    <span className="text-moven-olive-strong dark:text-moven-olive">{o.amountFormatted}</span>
                  </div>
                  <div className="text-ink-muted">
                    #{o.protocol} · {o.productTitle}
                    {o.shirtSize ? ` (${o.shirtSize})` : ""} × {o.quantity} ·{" "}
                    {o.buyerPhoneFormatted}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {o.paymentStatus === "PAID" ? (
                    <button
                      type="button"
                      onClick={() => handleOrderStatus(o.id, "PENDING")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Pago
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOrderStatus(o.id, "PAID")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold hover:bg-emerald-600 hover:text-white transition-colors"
                    >
                      <Clock className="w-3.5 h-3.5" /> Confirmar Pix
                    </button>
                  )}
                  <a
                    href={o.whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews Moderation */}
      {reviews.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-base">
            Avaliações & Comentários ({reviews.length})
          </h3>
          <div className="space-y-2">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="bg-surface border border-black/10 dark:border-white/10 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold">{r.authorName}</span>{" "}
                  <span className="inline-flex items-center gap-0.5 text-amber-500 ml-1">
                    <Star className="w-3 h-3 fill-amber-500" /> {r.rating}
                  </span>
                  <p className="text-ink-muted mt-0.5">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete("review", r.id)}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-500/10"
                  title="Remover comentário"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Events Outbox (Republicar em caso de erro) */}
      {reviewEvents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-base">
            Eventos de Avaliações ({reviewEvents.length})
          </h3>
          <div className="space-y-2">
            {reviewEvents.map((ev) => (
              <div
                key={ev.id}
                className="bg-surface border border-black/10 dark:border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{ev.authorName}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500">
                      <Star className="w-3 h-3 fill-amber-500" /> {ev.rating}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ev.status === "PUBLISHED"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : ev.status === "FAILED"
                          ? "bg-red-500/15 text-red-700 dark:text-red-400"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {ev.status === "PUBLISHED"
                        ? "Publicada"
                        : ev.status === "FAILED"
                        ? "Falhou"
                        : "Pendente"}
                    </span>
                    <span className="text-[10px] text-ink-muted">
                      Tentativas: {ev.attempts}
                    </span>
                  </div>
                  <p className="text-ink-muted">{ev.comment}</p>
                  {ev.errorMessage && (
                    <p className="text-[11px] text-red-600 dark:text-red-400">
                      Erro: {ev.errorMessage}
                    </p>
                  )}
                </div>

                {ev.status !== "PUBLISHED" && (
                  <button
                    type="button"
                    disabled={republishingId === ev.id}
                    onClick={async () => {
                      setRepublishingId(ev.id);
                      try {
                        await adminFetch("/api/admin/store", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "REPUBLISH_REVIEW_EVENT",
                            eventId: ev.id,
                          }),
                        });
                        await loadStore();
                      } finally {
                        setRepublishingId(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-moven-primary dark:bg-[#071917] text-moven-light font-bold hover:bg-moven-olive hover:text-[#0B2422] transition-colors disabled:opacity-50"
                  >
                    {republishingId === ev.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Republicar
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
