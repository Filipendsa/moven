"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  Clock,
  Download,
  Search,
  MessageCircle,
  LogOut,
  RefreshCw,
  Anchor,
  KeyRound,
  BookOpen,
  Compass,
  Eye,
  Heart,
  TrendingUp,
  Edit3,
  X,
  Mail,
  RotateCcw,
  UserCheck,
  Ticket,
  AlertCircle,
  FileSpreadsheet,
  ShoppingBag,
  CalendarClock,
} from "lucide-react";
import { supabaseBrowser } from "@/shared/infrastructure/supabase/client";
import { adminFetch } from "@/shared/infrastructure/auth/adminFetch";
import { publicEnv } from "@/shared/config/env";
import { APP_VERSION, APP_VERSION_LABEL } from "@/shared/config/version";
import AdminMissionsPanel from "@/components/admin/AdminMissionsPanel";
import AdminTutorialPanel from "@/components/admin/AdminTutorialPanel";
import AdminCouponsPanel from "@/components/admin/AdminCouponsPanel";
import AdminFormsPanel from "@/components/admin/forms/AdminFormsPanel";
import AdminStorePanel from "@/components/admin/AdminStorePanel";
import AdminSchedulePanel from "@/components/admin/AdminSchedulePanel";
import ActionIconTooltip from "@/components/admin/ActionIconTooltip";
import ModalityBadges from "@/components/admin/ModalityBadges";
import { ThemeToggle } from "@/components/theme";
import {
  ALLOWED_SHIRT_SIZES,
  ShirtSizeType,
} from "@/modules/enrollment/domain/value-objects/ShirtSize";

interface RegistrationItem {
  id: string;
  fullName: string;
  email: string;
  phoneFormatted: string;
  whatsAppUrl: string;
  cpf: string;
  birthDate: string | null;
  birthDateFormatted: string | null;
  age: number | null;
  isMinor: boolean;
  shirtSize: ShirtSizeType;
  modality: "SCHOOL" | "MISSION" | "BOTH";
  modalityTitle: string;
  missionId: string | null;
  missionTitle: string | null;
  schoolCohort?: string | null;
  isSchoolWaitlist?: boolean;
  pixInstallments?: number;
  pixInstallmentPlanLabel?: string | null;
  amountFormatted: string;
  discountCents?: number;
  couponCode?: string | null;
  paymentProvider: string;
  paymentStatus: "PENDING" | "PAID" | "WAITLIST" | "CANCELED";
  createdAt: string;
}

interface AdminMissionOption {
  id: string;
  title: string;
}

interface Metrics {
  totalRegistrations: number;
  totalPaid: number;
  totalPending: number;
  totalWaitlist: number;
  totalCanceled: number;
  escolaTotal: number;
  missaoTotal: number;
  ambosTotal: number;
  missaoPaidSlots: number;
  missaoMaxSlots: number;
  totalRevenueCents: number;
  pendingRevenueCents: number;
}

type AdminTab = "registrations" | "missions" | "schedule" | "store" | "coupons" | "forms" | "tutorial";

const ADMIN_TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "registrations", label: "Inscritos" },
  { id: "missions", label: "Missões" },
  { id: "schedule", label: "Turmas & Cronograma" },
  { id: "store", label: "Lojinha" },
  { id: "coupons", label: "Cupons" },
  { id: "forms", label: "Formulários" },
  { id: "tutorial", label: "Guia" },
];

export default function AdminDashboardPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>("registrations");
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [analytics, setAnalytics] = useState<{
    uniqueVisits: number;
    interestedCount: number;
  }>({ uniqueVisits: 0, interestedCount: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [modalityFilter, setModalityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [missions, setMissions] = useState<AdminMissionOption[]>([]);

  const [editingItem, setEditingItem] = useState<RegistrationItem | null>(null);
  const [editStatus, setEditStatus] = useState<RegistrationItem["paymentStatus"]>("PENDING");
  const [editModality, setEditModality] = useState<RegistrationItem["modality"]>("SCHOOL");
  const [editMissionId, setEditMissionId] = useState<string>("");
  const [editShirtSize, setEditShirtSize] = useState<ShirtSizeType>("M");
  const [editBirthDate, setEditBirthDate] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (modalityFilter) params.append("modality", modalityFilter);
      if (statusFilter) params.append("status", statusFilter);

      const [regRes, analyticsRes, missionsRes] = await Promise.all([
        adminFetch(`/api/admin/registrations?${params.toString()}`),
        fetch("/api/analytics"),
        adminFetch("/api/admin/missions"),
      ]);

      if (regRes.ok) {
        const data = await regRes.json();
        setRegistrations(data.registrations || []);
        setMetrics(data.metrics || null);
      }

      if (analyticsRes.ok) {
        const aData = await analyticsRes.json();
        setAnalytics({
          uniqueVisits: aData.uniqueVisits ?? 0,
          interestedCount: aData.interestedCount ?? 0,
        });
      }

      if (missionsRes.ok) {
        const mData = await missionsRes.json();
        setMissions(
          (mData.missions || []).map((m: { id: string; title: string }) => ({
            id: m.id,
            title: m.title,
          }))
        );
      }
    } catch (err) {
      console.error("Erro ao carregar dados admin:", err);
    } finally {
      setLoading(false);
    }
  }, [search, modalityFilter, statusFilter]);

  useEffect(() => {
    const checkAuth = async () => {
      const logged = sessionStorage.getItem("moven_admin_logged");
      if (!logged) {
        router.push("/admin/login");
        return;
      }

      const passwordChanged = sessionStorage.getItem("moven_password_changed");
      if (passwordChanged === "false") {
        router.push("/admin/change-password?first_access=true");
        return;
      }

      if (publicEnv.isSupabaseConfigured) {
        const { data } = await supabaseBrowser.auth.getUser();
        if (data.user && !data.user.user_metadata?.password_changed) {
          sessionStorage.setItem("moven_password_changed", "false");
          router.push("/admin/change-password?first_access=true");
          return;
        }
      }

      loadData();
    };

    checkAuth();
  }, [loadData, router]);

  const handleUpdateStatus = async (
    id: string,
    nextStatus: "PENDING" | "PAID"
  ) => {
    try {
      const res = await adminFetch("/api/admin/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (res.ok) {
        loadData();
      }
    } catch (err) {
      console.error("Erro ao alterar status:", err);
    }
  };

  const openEditModal = (item: RegistrationItem) => {
    setEditingItem(item);
    setEditStatus(item.paymentStatus);
    setEditModality(item.modality);
    setEditMissionId(item.missionId || missions[0]?.id || "");
    setEditShirtSize(item.shirtSize || "M");
    setEditBirthDate(item.birthDate || "");
  };

  const handleSaveEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    try {
      const res = await adminFetch("/api/admin/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingItem.id,
          status: editStatus,
          modality: editModality,
          missionId: editModality === "SCHOOL" ? undefined : editMissionId || undefined,
          shirtSize: editShirtSize,
          birthDate: editBirthDate || undefined,
        }),
      });
      if (res.ok) {
        setEditingItem(null);
        loadData();
      }
    } catch (err) {
      console.error("Erro ao salvar edição admin:", err);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTriggerReminders = async () => {
    setSendingReminders(true);
    setReminderNotice(null);
    try {
      const res = await adminFetch("/api/admin/reminders", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        if (!data.smtpConfigured) {
          setReminderNotice(
            `Elegíveis (+7 dias): ${data.totalEligible}. SMTP do Gmail ainda aguardando GMAIL_APP_PASSWORD (simulado no log do servidor).`
          );
        } else {
          setReminderNotice(
            `Lembretes enviados: ${data.sentCount} de ${data.totalEligible} pendentes há +7 dias.`
          );
        }
      }
    } catch (err) {
      console.error("Erro ao disparar lembretes:", err);
    } finally {
      setSendingReminders(false);
    }
  };

  const handleLogout = async () => {
    if (publicEnv.isSupabaseConfigured) {
      await supabaseBrowser.auth.signOut();
    }
    sessionStorage.removeItem("moven_admin_logged");
    sessionStorage.removeItem("moven_admin_email");
    sessionStorage.removeItem("moven_password_changed");
    router.push("/admin/login");
  };

  const renderTabIcon = (id: AdminTab) => {
    switch (id) {
      case "registrations":
        return <Users className="w-3.5 h-3.5 flex-shrink-0" />;
      case "missions":
        return <Compass className="w-3.5 h-3.5 flex-shrink-0" />;
      case "schedule":
        return <CalendarClock className="w-3.5 h-3.5 flex-shrink-0" />;
      case "store":
        return <ShoppingBag className="w-3.5 h-3.5 flex-shrink-0" />;
      case "coupons":
        return <Ticket className="w-3.5 h-3.5 flex-shrink-0" />;
      case "forms":
        return <FileSpreadsheet className="w-3.5 h-3.5 flex-shrink-0" />;
      case "tutorial":
        return <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />;
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Admin Shell Header */}
      <header className="bg-moven-primary dark:bg-[#071917] text-moven-light border-b border-white/15 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="text-moven-olive font-heading font-bold text-lg tracking-wider hover:opacity-85"
            >
              MOVEN
            </Link>
            <span className="hidden sm:inline-block text-[11px] bg-moven-olive/20 text-moven-olive px-2 py-0.5 rounded-full font-semibold">
              Admin
            </span>
            <span
              className="text-[10px] font-mono text-moven-light/75 bg-white/10 px-1.5 py-0.5 rounded border border-white/15"
              title={APP_VERSION_LABEL}
            >
              v{APP_VERSION}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle tone="on-dark" />
            <Link
              href="/admin/change-password"
              className="inline-flex items-center gap-1 min-h-[40px] text-xs text-moven-light/85 hover:text-moven-light px-2.5 py-1.5 rounded-full border border-white/15 hover:border-white/35 transition-colors"
              title="Alterar senha de acesso"
            >
              <KeyRound className="w-3.5 h-3.5 text-moven-olive" />
              <span className="hidden sm:inline">Senha</span>
            </Link>
            <button
              type="button"
              onClick={async () => {
                const res = await adminFetch("/api/admin/registrations?action=csv");
                if (!res.ok) return;
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "moven-inscricoes.csv";
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] bg-moven-olive text-[#0B2422] text-xs font-bold px-3 py-1.5 rounded-full hover:bg-moven-light transition-colors cursor-pointer"
              title="Exportar CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 min-h-[40px] text-xs text-moven-light/85 hover:text-moven-light px-2.5 py-1.5 rounded-full border border-white/15 hover:border-white/35 transition-colors cursor-pointer"
              title="Sair"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Mobile Section Selector + Desktop Horizontal Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-5 border-t border-white/10 py-2">
          <div className="sm:hidden">
            <label htmlFor="admin-mobile-tab" className="sr-only">
              Seção do painel
            </label>
            <select
              id="admin-mobile-tab"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as AdminTab)}
              className="w-full min-h-[42px] bg-white/10 text-moven-light border border-white/20 rounded-xl px-3 py-2 text-sm font-heading font-semibold focus:outline-none"
            >
              {ADMIN_TABS.map((tab) => (
                <option key={tab.id} value={tab.id} className="text-ink bg-surface">
                  {tab.label}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 overflow-x-auto">
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-heading font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-moven-olive text-[#0B2422] font-bold"
                    : "text-moven-light/80 bg-white/8 hover:bg-white/15"
                }`}
              >
                {renderTabIcon(tab.id)}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-5 py-6 flex-1 flex flex-col gap-6">
        {activeTab === "missions" && <AdminMissionsPanel />}

        {activeTab === "schedule" && <AdminSchedulePanel />}

        {activeTab === "store" && <AdminStorePanel />}

        {activeTab === "coupons" && <AdminCouponsPanel />}

        {activeTab === "forms" && <AdminFormsPanel />}

        {activeTab === "tutorial" && <AdminTutorialPanel />}

        {activeTab === "registrations" && (
          <>
            {/* KPIs */}
            {metrics && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                      Total de Inscritos
                    </span>
                    <span className="text-3xl font-heading font-bold text-ink">
                      {metrics.totalRegistrations}
                    </span>
                    <span className="text-xs text-ink-muted block mt-1">
                      Escola: {metrics.escolaTotal} · Missão: {metrics.missaoTotal} · Ambos: {metrics.ambosTotal}
                    </span>
                  </div>
                  <div className="p-3 bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive rounded-2xl">
                    <Users className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                  <div className="w-full pr-2">
                    <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                      Vagas Missão Amazonas
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-heading font-bold text-ink">
                        {metrics.missaoPaidSlots}
                      </span>
                      <span className="text-sm text-ink-muted">
                        / {metrics.missaoMaxSlots} mínimas
                      </span>
                    </div>
                    <div className="w-full bg-surface-sunken h-2 rounded-full mt-2 overflow-hidden">
                      <div
                        className="bg-moven-olive h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(
                            (metrics.missaoPaidSlots / metrics.missaoMaxSlots) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="p-3 bg-moven-secondary/12 text-moven-secondary dark:bg-moven-blue/15 dark:text-moven-blue rounded-2xl flex-shrink-0">
                    <Anchor className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                      Pagos / Confirmados
                    </span>
                    <span className="text-3xl font-heading font-bold text-status-success">
                      {metrics.totalPaid}
                    </span>
                    <span className="text-xs text-ink-muted block mt-1">
                      R$ {(metrics.totalRevenueCents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="p-3 bg-status-success/15 text-status-success rounded-2xl">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                  <div>
                    <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                      Pendentes & Lista de Espera
                    </span>
                    <span className="text-3xl font-heading font-bold text-status-warning">
                      {metrics.totalPending + metrics.totalWaitlist}
                    </span>
                    <span className="text-xs text-ink-muted block mt-1">
                      {metrics.totalPending} pendentes · {metrics.totalWaitlist} lista de espera
                    </span>
                  </div>
                  <div className="p-3 bg-status-warning/15 text-status-warning rounded-2xl">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
              </div>
            )}

            {/* Anti-Bot Traffic & Interest KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                    Visitas Reais (Sem Bots)
                  </span>
                  <span className="text-3xl font-heading font-bold text-ink">
                    {analytics.uniqueVisits.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-xs text-ink-muted block mt-1">
                    Visitantes humanos únicos
                  </span>
                </div>
                <div className="p-3 bg-moven-primary/10 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive rounded-2xl">
                  <Eye className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                    Pessoas Interessadas
                  </span>
                  <span className="text-3xl font-heading font-bold text-ink">
                    {analytics.interestedCount.toLocaleString("pt-BR")}
                  </span>
                  <span className="text-xs text-ink-muted block mt-1">
                    Cliques em inscrição, grupo ou interesse
                  </span>
                </div>
                <div className="p-3 bg-status-danger/12 text-status-danger rounded-2xl">
                  <Heart className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-surface p-5 rounded-2xl border border-line shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs text-ink-muted font-semibold uppercase tracking-wider block mb-1">
                    Taxa de Interesse
                  </span>
                  <span className="text-3xl font-heading font-bold text-status-success">
                    {analytics.uniqueVisits > 0
                      ? `${Math.min(
                          Math.round(
                            (analytics.interestedCount / analytics.uniqueVisits) *
                              100
                          ),
                          100
                        )}%`
                      : "0%"}
                  </span>
                  <span className="text-xs text-ink-muted block mt-1">
                    Interessados / visitas únicas
                  </span>
                </div>
                <div className="p-3 bg-status-success/15 text-status-success rounded-2xl">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-surface p-4 rounded-2xl border border-line shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1 min-w-[240px] relative">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por nome, CPF ou e-mail..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl pl-9 pr-4 py-2 text-sm text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={modalityFilter}
                  onChange={(e) => setModalityFilter(e.target.value)}
                  className="min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink focus:outline-none"
                >
                  <option value="">Todas Modalidades</option>
                  <option value="SCHOOL">Escola de Missões</option>
                  <option value="MISSION">Missão Amazonas</option>
                  <option value="BOTH">Ambos (Combo)</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink focus:outline-none"
                >
                  <option value="">Todos os Status</option>
                  <option value="PAID">Confirmado (Pago)</option>
                  <option value="PENDING">Pendente</option>
                  <option value="WAITLIST">Lista de Espera</option>
                  <option value="CANCELED">Cancelado</option>
                </select>

                <button
                  type="button"
                  onClick={handleTriggerReminders}
                  disabled={sendingReminders}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 bg-surface-sunken hover:bg-line text-ink border border-line rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                  title="Enviar lembrete por e-mail para pendentes há 7+ dias"
                >
                  <Mail className="w-3.5 h-3.5 text-moven-olive-strong dark:text-moven-olive" />
                  {sendingReminders ? "Enviando..." : "Lembretes (+7d)"}
                </button>

                <button
                  type="button"
                  onClick={loadData}
                  className="min-w-[42px] min-h-[42px] flex items-center justify-center bg-surface-sunken border border-line rounded-xl hover:bg-line transition-colors cursor-pointer"
                  title="Recarregar dados"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {reminderNotice && (
              <div className="p-3.5 rounded-xl bg-moven-primary/10 dark:bg-moven-olive/15 border border-line-strong text-xs font-medium text-ink flex items-center justify-between gap-2">
                <span>{reminderNotice}</span>
                <button
                  type="button"
                  onClick={() => setReminderNotice(null)}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Mobile Cards View */}
            <div className="md:hidden flex flex-col gap-3">
              {registrations.length === 0 ? (
                <div className="bg-surface rounded-2xl border border-line p-8 text-center text-sm text-ink-muted">
                  {loading
                    ? "Carregando inscrições..."
                    : "Nenhuma inscrição encontrada com os filtros aplicados."}
                </div>
              ) : (
                registrations.map((item) => (
                  <div
                    key={item.id}
                    className="bg-surface rounded-2xl border border-line p-4 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-ink truncate">
                          {item.fullName}
                        </div>
                        <div className="text-xs text-ink-muted break-all">
                          {item.email}
                        </div>
                        <div className="text-xs text-ink-muted mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>
                            {item.phoneFormatted} · CPF:{" "}
                            <span className="font-mono">{item.cpf}</span>
                          </span>
                          {item.age !== null ? (
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded font-semibold ${
                                item.isMinor
                                  ? "bg-status-warning/15 text-status-warning"
                                  : "bg-surface-sunken text-ink"
                              }`}
                              title={`Nasc.: ${item.birthDateFormatted}`}
                            >
                              {item.age} anos
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 text-status-warning font-semibold"
                              title="Data de nascimento não informada"
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                              Sem data
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {item.paymentStatus === "PAID" && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-status-success bg-status-success/12 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Pago
                          </span>
                        )}
                        {item.paymentStatus === "PENDING" && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-status-warning bg-status-warning/12 px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" /> Pendente
                          </span>
                        )}
                        {item.paymentStatus === "WAITLIST" && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-moven-secondary dark:text-moven-blue bg-moven-secondary/12 dark:bg-moven-blue/15 px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" /> Lista de Espera
                          </span>
                        )}
                        {item.paymentStatus === "CANCELED" && (
                          <span className="inline-block text-xs font-bold text-status-danger bg-status-danger/12 px-2.5 py-0.5 rounded-full">
                            Cancelado
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ModalityBadges
                          modality={item.modality}
                          missionTitle={item.missionTitle}
                        />
                        {item.schoolCohort && (
                          <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-moven-secondary/12 text-moven-secondary dark:text-moven-blue">
                            {item.schoolCohort}
                            {item.isSchoolWaitlist ? " · Nova Turma" : ""}
                          </span>
                        )}
                        <span className="inline-block font-mono font-bold px-2 py-0.5 rounded-full bg-surface-sunken text-ink border border-line">
                          Camisa: {item.shirtSize}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono font-semibold ${
                            item.paymentProvider === "PIX"
                              ? "bg-moven-primary/12 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive"
                              : "text-ink-muted"
                          }`}
                        >
                          {item.paymentProvider}
                        </span>
                        <span className="font-bold text-ink">
                          {item.amountFormatted}
                        </span>
                        {item.couponCode && (
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-status-success/12 text-status-success">
                            {item.couponCode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {item.paymentStatus === "WAITLIST" ? (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(item.id, "PENDING")}
                          className="flex-1 min-h-[44px] text-xs px-3 py-2 rounded-xl font-semibold bg-moven-secondary text-moven-light hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          Liberar Vaga
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateStatus(
                              item.id,
                              item.paymentStatus === "PAID" ? "PENDING" : "PAID"
                            )
                          }
                          className={`flex-1 min-h-[44px] text-xs px-3 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                            item.paymentStatus === "PAID"
                              ? "bg-status-warning/15 text-status-warning hover:bg-status-warning/25"
                              : "bg-status-success text-white hover:opacity-90"
                          }`}
                        >
                          {item.paymentStatus === "PAID"
                            ? "Marcar Pendente"
                            : "Confirmar Pagamento"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-ink bg-surface-sunken hover:bg-line rounded-xl transition-colors cursor-pointer"
                        title="Editar inscrição / camisa / missão / cancelar"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <a
                        href={item.whatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-status-success bg-status-success/12 hover:bg-status-success/20 rounded-xl transition-colors"
                        title="Chamar no WhatsApp"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-surface rounded-2xl border border-line shadow-xs flex-1">
              <div className="overflow-x-auto lg:overflow-visible">
                <table className="w-full text-left text-sm">
                  <thead className="bg-moven-primary dark:bg-[#071917] text-moven-light text-xs uppercase tracking-wider font-heading">
                    <tr>
                      <th className="py-3.5 px-4 rounded-tl-2xl">Inscrito</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">CPF</th>
                      <th className="py-3.5 px-4 text-center whitespace-nowrap">Idade</th>
                      <th className="py-3.5 px-4 text-center whitespace-nowrap">Camisa</th>
                      <th className="py-3.5 px-4">Modalidade</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Valor</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Provedor</th>
                      <th className="py-3.5 px-4 text-center rounded-tr-2xl whitespace-nowrap">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {registrations.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-10 text-center text-ink-muted">
                          {loading
                            ? "Carregando inscrições..."
                            : "Nenhuma inscrição encontrada com os filtros aplicados."}
                        </td>
                      </tr>
                    ) : (
                      registrations.map((item) => (
                        <tr
                          key={item.id}
                          className="hover:bg-surface-sunken/70 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="font-semibold text-ink">
                              {item.fullName}
                            </div>
                            <div className="text-xs text-ink-muted">
                              {item.email} · {item.phoneFormatted}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs whitespace-nowrap text-ink-secondary">
                            {item.cpf}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            {item.age !== null ? (
                              <div className="inline-flex flex-col items-center">
                                <span
                                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                    item.isMinor
                                      ? "bg-status-warning/15 text-status-warning"
                                      : "bg-surface-sunken text-ink"
                                  }`}
                                >
                                  {item.age} anos
                                </span>
                                <span className="text-[10px] text-ink-muted mt-0.5">
                                  {item.birthDateFormatted}
                                </span>
                              </div>
                            ) : (
                              <span
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-status-warning/15 text-status-warning"
                                title="Data de nascimento não informada"
                              >
                                <AlertCircle className="w-4 h-4" />
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <span className="inline-flex items-center justify-center w-8 h-7 font-mono text-xs font-bold rounded-lg bg-surface-sunken border border-line text-ink">
                              {item.shirtSize}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <ModalityBadges
                              modality={item.modality}
                              missionTitle={item.missionTitle}
                            />
                            {item.schoolCohort && (
                              <div className="mt-1 text-[11px] font-semibold text-moven-secondary dark:text-moven-blue">
                                {item.schoolCohort}
                                {item.isSchoolWaitlist ? " (Nova Turma)" : ""}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-xs whitespace-nowrap text-ink">
                            <div>{item.amountFormatted}</div>
                            {item.pixInstallmentPlanLabel && (
                              <div className="text-[10px] font-medium text-moven-secondary dark:text-moven-blue mt-0.5">
                                {item.pixInstallmentPlanLabel}
                              </div>
                            )}
                            {item.couponCode && (
                              <span className="inline-block mt-0.5 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-status-success/12 text-status-success">
                                {item.couponCode} (-R${" "}
                                {((item.discountCents || 0) / 100)
                                  .toFixed(2)
                                  .replace(".", ",")}
                                )
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {item.paymentStatus === "PAID" && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-status-success bg-status-success/12 px-2.5 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" /> Pago
                              </span>
                            )}
                            {item.paymentStatus === "PENDING" && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-status-warning bg-status-warning/12 px-2.5 py-0.5 rounded-full">
                                <Clock className="w-3 h-3" /> Pendente
                              </span>
                            )}
                            {item.paymentStatus === "WAITLIST" && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-moven-secondary dark:text-moven-blue bg-moven-secondary/12 dark:bg-moven-blue/15 px-2.5 py-0.5 rounded-full">
                                <Clock className="w-3 h-3" /> Lista de Espera
                              </span>
                            )}
                            {item.paymentStatus === "CANCELED" && (
                              <span className="inline-block text-xs font-bold text-status-danger bg-status-danger/12 px-2.5 py-0.5 rounded-full">
                                Cancelado
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs font-mono whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md font-semibold ${
                                item.paymentProvider === "PIX"
                                  ? "bg-moven-primary/12 text-moven-primary dark:bg-moven-olive/20 dark:text-moven-olive"
                                  : "text-ink-muted"
                              }`}
                            >
                              {item.paymentProvider}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {item.paymentStatus === "WAITLIST" ? (
                                <ActionIconTooltip
                                  label="Liberar vaga (mover para Pendente)"
                                  variant="purple"
                                  icon={<UserCheck className="w-4 h-4" />}
                                  onClick={() => handleUpdateStatus(item.id, "PENDING")}
                                />
                              ) : item.paymentStatus === "PAID" ? (
                                <ActionIconTooltip
                                  label="Marcar como pendente"
                                  variant="amber"
                                  icon={<RotateCcw className="w-4 h-4" />}
                                  onClick={() => handleUpdateStatus(item.id, "PENDING")}
                                />
                              ) : (
                                <ActionIconTooltip
                                  label="Validar pagamento"
                                  variant="emerald"
                                  icon={<CheckCircle2 className="w-4 h-4" />}
                                  onClick={() => handleUpdateStatus(item.id, "PAID")}
                                />
                              )}

                              <ActionIconTooltip
                                label="Editar inscrição, missão, camisa ou cancelar"
                                variant="neutral"
                                icon={<Edit3 className="w-4 h-4" />}
                                onClick={() => openEditModal(item)}
                              />

                              <ActionIconTooltip
                                label="Chamar no WhatsApp"
                                variant="emerald"
                                icon={<MessageCircle className="w-4 h-4" />}
                                href={item.whatsAppUrl}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Admin Edit Registration Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h2 className="font-heading font-bold text-lg text-ink">
                  Editar Inscrição
                </h2>
                <p className="text-xs text-ink-muted">
                  {editingItem.fullName} · {editingItem.cpf}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-2 rounded-full hover:bg-surface-sunken cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Status da Inscrição
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(
                      e.target.value as RegistrationItem["paymentStatus"]
                    )
                  }
                  className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
                >
                  <option value="PENDING">Pendente</option>
                  <option value="PAID">Pago / Confirmado</option>
                  <option value="WAITLIST">Lista de Espera</option>
                  <option value="CANCELED">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Modalidade
                </label>
                <select
                  value={editModality}
                  onChange={(e) =>
                    setEditModality(
                      e.target.value as RegistrationItem["modality"]
                    )
                  }
                  className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
                >
                  <option value="SCHOOL">Escola de Missões</option>
                  <option value="MISSION">Missão (Somente Missão)</option>
                  <option value="BOTH">Escola + Missão (Combo)</option>
                </select>
              </div>

              {editModality !== "SCHOOL" && missions.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                    Missão Vinculada
                  </label>
                  <select
                    value={editMissionId}
                    onChange={(e) => setEditMissionId(e.target.value)}
                    className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
                  >
                    {missions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Tamanho da Camisa
                </label>
                <select
                  value={editShirtSize}
                  onChange={(e) =>
                    setEditShirtSize(e.target.value as ShirtSizeType)
                  }
                  className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
                >
                  {ALLOWED_SHIRT_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  max={new Date().toISOString().slice(0, 10)}
                  value={editBirthDate}
                  onChange={(e) => setEditBirthDate(e.target.value)}
                  className="w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3 py-2 text-sm text-ink"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl border border-line-strong text-sm font-semibold hover:bg-surface-sunken cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold text-sm hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
