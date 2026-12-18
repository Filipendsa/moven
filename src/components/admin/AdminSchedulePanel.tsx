"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/shared/infrastructure/auth/adminFetch";
import {
  CalendarClock,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import type { SchoolCohortDto } from "@/modules/schedule/domain/entities/SchoolCohort";
import type {
  ScheduleItemCategory,
  ScheduleItemDto,
  ScheduleStatusOverride,
} from "@/modules/schedule/domain/entities/ScheduleItem";

const CATEGORY_LABELS: Record<ScheduleItemCategory, string> = {
  CLASS: "Aula de conteúdo",
  BREAK: "Férias / Folga / Recesso",
  EVENT: "Evento / Marco",
};

const INPUT_CLASS =
  "w-full min-h-[42px] bg-surface-sunken border border-line-strong rounded-xl px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive";

function formatDateLabel(startDate: string, endDate?: string | null): string {
  if (!startDate) return "";
  const [sy, sm, sd] = startDate.split("-");
  if (!endDate || endDate === startDate) {
    return `${sd}/${sm}/${sy}`;
  }
  const [ey, em, ed] = endDate.split("-");
  return `${sd}/${sm} a ${ed}/${em}/${ey}`;
}

export default function AdminSchedulePanel() {
  const [cohorts, setCohorts] = useState<SchoolCohortDto[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string>("");
  const [openCohortId, setOpenCohortId] = useState<string>("");
  const [items, setItems] = useState<ScheduleItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Cohort Editor State
  const [cohortFormMode, setCohortFormMode] = useState<"EDIT" | "CREATE">("EDIT");
  const [cohortName, setCohortName] = useState("");
  const [cohortOpenDate, setCohortOpenDate] = useState("");
  const [cohortCutoffDate, setCohortCutoffDate] = useState("");
  const [cohortStartDate, setCohortStartDate] = useState("");
  const [cohortEndDate, setCohortEndDate] = useState("");
  const [cohortPixDeadline, setCohortPixDeadline] = useState("2027-06-10");
  const [cohortActive, setCohortActive] = useState(true);

  // Schedule Item Create Form State
  const [dateLabel, setDateLabel] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [speaker, setSpeaker] = useState("");
  const [timeLabel, setTimeLabel] = useState("16h às 19h");
  const [category, setCategory] = useState<ScheduleItemCategory>("CLASS");
  const [topicsText, setTopicsText] = useState("");
  const [highlight, setHighlight] = useState(false);
  const [statusOverride, setStatusOverride] =
    useState<ScheduleStatusOverride>("AUTO");
  const [sortOrder, setSortOrder] = useState<number>(1);

  // Schedule Item Edit Modal State
  const [editingItem, setEditingItem] = useState<ScheduleItemDto | null>(null);
  const [editDateLabel, setEditDateLabel] = useState("");
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSpeaker, setEditSpeaker] = useState("");
  const [editTimeLabel, setEditTimeLabel] = useState("16h às 19h");
  const [editCategory, setEditCategory] = useState<ScheduleItemCategory>("CLASS");
  const [editTopicsText, setEditTopicsText] = useState("");
  const [editHighlight, setEditHighlight] = useState(false);
  const [editStatusOverride, setEditStatusOverride] =
    useState<ScheduleStatusOverride>("AUTO");
  const [editSortOrder, setEditSortOrder] = useState<number>(1);

  useEffect(() => {
    if (!editingItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditingItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingItem]);

  const loadSchedule = useCallback(async (cohortId?: string) => {
    setLoading(true);
    try {
      const qs = cohortId ? `?cohortId=${encodeURIComponent(cohortId)}` : "";
      const res = await adminFetch(`/api/admin/schedule${qs}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao carregar cronograma.");

      const loadedCohorts: SchoolCohortDto[] = data.cohorts || [];
      setCohorts(loadedCohorts);
      setOpenCohortId(data.openCohort?.id || "");
      setItems(data.items || []);

      const activeId = cohortId || loadedCohorts[0]?.id || "";
      setSelectedCohortId(activeId);
      const activeCohort = loadedCohorts.find((c) => c.id === activeId);
      if (activeCohort) {
        setCohortFormMode("EDIT");
        setCohortName(activeCohort.name);
        setCohortOpenDate(activeCohort.enrollmentOpenDate);
        setCohortCutoffDate(activeCohort.enrollmentCutoffDate);
        setCohortStartDate(activeCohort.startDate);
        setCohortEndDate(activeCohort.endDate || "");
        setCohortPixDeadline(activeCohort.pixInstallmentDeadline || "2027-06-10");
        setCohortActive(activeCohort.isActive);
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro inesperado.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSchedule();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadSchedule]);

  const handleSelectCohort = (id: string) => {
    setSelectedCohortId(id);
    setEditingItem(null);
    void loadSchedule(id);
  };

  const handleSaveCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const isCreate = cohortFormMode === "CREATE";
      const res = await adminFetch("/api/admin/schedule", {
        method: isCreate ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "COHORT",
          id: isCreate ? undefined : selectedCohortId,
          name: cohortName,
          enrollmentOpenDate: cohortOpenDate,
          enrollmentCutoffDate: cohortCutoffDate,
          startDate: cohortStartDate,
          endDate: cohortEndDate || null,
          pixInstallmentDeadline: cohortPixDeadline,
          isActive: cohortActive,
          sortOrder: isCreate ? cohorts.length + 1 : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar turma.");

      setFeedback({
        type: "success",
        text: isCreate
          ? "Nova turma criada com sucesso!"
          : "Configurações da turma atualizadas!",
      });
      await loadSchedule(data.cohort?.id || selectedCohortId);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao salvar turma.",
      });
    } finally {
      setSaving(false);
    }
  };

  const resetCreateForm = () => {
    setDateLabel("");
    setStartDate("");
    setEndDate("");
    setTitle("");
    setDescription("");
    setSpeaker("");
    setTimeLabel("16h às 19h");
    setCategory("CLASS");
    setTopicsText("");
    setHighlight(false);
    setStatusOverride("AUTO");
    setSortOrder(items.length + 1);
  };

  const handleOpenEditModal = (item: ScheduleItemDto) => {
    setEditingItem(item);
    setEditDateLabel(item.dateLabel);
    setEditStartDate(item.startDate);
    setEditEndDate(item.endDate || "");
    setEditTitle(item.title);
    setEditDescription(item.description || "");
    setEditSpeaker(item.speaker || "");
    setEditTimeLabel(
      item.timeLabel !== null && item.timeLabel !== undefined
        ? item.timeLabel
        : item.category === "CLASS"
        ? "16h às 19h"
        : ""
    );
    setEditCategory(item.category || "CLASS");
    setEditTopicsText((item.topics || []).join(", "));
    setEditHighlight(item.highlight);
    setEditStatusOverride(item.statusOverride);
    setEditSortOrder(item.sortOrder);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCohortId) return;
    setSaving(true);
    setFeedback(null);
    try {
      const computedLabel =
        dateLabel.trim() || formatDateLabel(startDate, endDate || null);

      const res = await adminFetch("/api/admin/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "ITEM",
          cohortId: selectedCohortId,
          dateLabel: computedLabel,
          startDate,
          endDate: endDate || null,
          title,
          description: description || null,
          speaker: speaker.trim() || null,
          timeLabel: timeLabel.trim() || null,
          category,
          topics:
            category === "CLASS"
              ? topicsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [],
          highlight,
          statusOverride,
          sortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao adicionar aula/marco.");

      setFeedback({
        type: "success",
        text: "Aula/marco adicionado ao cronograma!",
      });
      resetCreateForm();
      await loadSchedule(selectedCohortId);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao salvar aula.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateItemModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCohortId || !editingItem) return;
    setSaving(true);
    setFeedback(null);
    try {
      const computedLabel =
        editDateLabel.trim() || formatDateLabel(editStartDate, editEndDate || null);

      const res = await adminFetch("/api/admin/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "ITEM",
          id: editingItem.id,
          cohortId: selectedCohortId,
          dateLabel: computedLabel,
          startDate: editStartDate,
          endDate: editEndDate || null,
          title: editTitle,
          description: editDescription || null,
          speaker: editSpeaker.trim() || null,
          timeLabel: editTimeLabel.trim() || null,
          category: editCategory,
          topics:
            editCategory === "CLASS"
              ? editTopicsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [],
          highlight: editHighlight,
          statusOverride: editStatusOverride,
          sortOrder: editSortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao atualizar aula/marco.");

      setFeedback({
        type: "success",
        text: "Aula/marco atualizado!",
      });
      setEditingItem(null);
      await loadSchedule(selectedCohortId);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao atualizar aula.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleItemActive = async (item: ScheduleItemDto) => {
    try {
      const res = await adminFetch("/api/admin/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "ITEM",
          id: item.id,
          isActive: !item.isActive,
        }),
      });
      if (res.ok) {
        await loadSchedule(selectedCohortId);
      }
    } catch (err) {
      console.error("Erro ao alternar visibilidade da aula:", err);
    }
  };

  const handleDeleteItem = async (item: ScheduleItemDto) => {
    if (!window.confirm(`Excluir "${item.title}" do cronograma?`)) return;
    try {
      const res = await adminFetch(
        `/api/admin/schedule?id=${encodeURIComponent(item.id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await loadSchedule(selectedCohortId);
      }
    } catch (err) {
      console.error("Erro ao excluir aula:", err);
    }
  };

  if (loading && cohorts.length === 0) {
    return (
      <div className="py-12 flex justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-moven-primary dark:text-moven-olive" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`p-4 rounded-2xl border text-sm flex items-center gap-2.5 ${
            feedback.type === "error"
              ? "bg-status-danger/10 border-status-danger/35 text-status-danger"
              : "bg-status-success/12 border-status-success/35 text-status-success"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Block 1: Cohorts & Cutoff / Pix Deadline */}
      <section className="bg-surface rounded-2xl border border-line p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-bold text-lg text-ink flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-moven-olive-strong dark:text-moven-olive" />
              Turmas da Escola, Data de Corte & Limite Pix
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Sem limite máximo de vagas. Após a data de corte, novas inscrições pagam normalmente mas entram na próxima turma.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCohortFormMode("CREATE");
              setCohortName(`Turma ${cohorts.length + 1}`);
              setCohortOpenDate("");
              setCohortCutoffDate("");
              setCohortStartDate("");
              setCohortEndDate("");
              setCohortPixDeadline("2028-06-10");
              setCohortActive(true);
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Turma
          </button>
        </div>

        {/* Cohort Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {cohorts.map((c) => {
            const selected = c.id === selectedCohortId && cohortFormMode === "EDIT";
            const isOpen = c.id === openCohortId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCohort(c.id)}
                className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  selected
                    ? "bg-moven-primary text-moven-light border-moven-primary dark:bg-moven-olive dark:text-[#0B2422] dark:border-moven-olive"
                    : "bg-surface-sunken text-ink border-line hover:border-line-strong"
                }`}
              >
                <span>{c.name}</span>
                {isOpen && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 font-bold">
                    Aberta
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Cohort Form */}
        <form
          onSubmit={handleSaveCohort}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-line"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Nome da Turma *
            </label>
            <input
              type="text"
              required
              value={cohortName}
              onChange={(e) => setCohortName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Abertura das Inscrições *
            </label>
            <input
              type="date"
              required
              value={cohortOpenDate}
              onChange={(e) => setCohortOpenDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Data de Corte (vira p/ próxima turma) *
            </label>
            <input
              type="date"
              required
              value={cohortCutoffDate}
              onChange={(e) => setCohortCutoffDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Início das Aulas *
            </label>
            <input
              type="date"
              required
              value={cohortStartDate}
              onChange={(e) => setCohortStartDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Encerramento (opcional)
            </label>
            <input
              type="date"
              value={cohortEndDate}
              onChange={(e) => setCohortEndDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Limite Máximo Pix Parcelado *
            </label>
            <input
              type="date"
              required
              value={cohortPixDeadline}
              onChange={(e) => setCohortPixDeadline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={cohortActive}
                onChange={(e) => setCohortActive(e.target.checked)}
                className="accent-moven-primary dark:accent-moven-olive w-4 h-4"
              />
              <span>Turma ativa para exibição e matrícula</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {cohortFormMode === "CREATE" ? "Criar Turma" : "Salvar Turma"}
            </button>
          </div>
        </form>
      </section>

      {/* Block 2: Schedule Items CRUD for Selected Cohort */}
      <section className="bg-surface rounded-2xl border border-line p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading font-bold text-base sm:text-lg text-ink">
              Cronograma de Aulas —{" "}
              {cohorts.find((c) => c.id === selectedCohortId)?.name || "Turma"}
            </h3>
            <p className="text-xs text-ink-muted">
              A linha do tempo e o 1º card do Hero (Próxima aula) atualizam automaticamente pelo dia vigente.
            </p>
          </div>
        </div>

        {/* Create New Class Form (exclusive for creation) */}
        <form
          onSubmit={handleCreateItem}
          className="bg-surface-sunken p-4 rounded-2xl border border-line grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Data de Início *
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setDateLabel(formatDateLabel(e.target.value, endDate || null));
              }}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Data de Fim (se período)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                if (startDate) {
                  setDateLabel(formatDateLabel(startDate, e.target.value || null));
                }
              }}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Texto da Data (exibido)
            </label>
            <input
              type="text"
              placeholder="Ex: 07/02/2027"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Status
            </label>
            <select
              value={statusOverride}
              onChange={(e) =>
                setStatusOverride(e.target.value as ScheduleStatusOverride)
              }
              className={INPUT_CLASS}
            >
              <option value="AUTO">Automático (por dia vigente)</option>
              <option value="COMPLETED">Concluída (forçar)</option>
              <option value="CURRENT">Em andamento (forçar)</option>
              <option value="UPCOMING">Futura (forçar)</option>
              <option value="CANCELED">Adiada / Cancelada</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Categoria *
            </label>
            <select
              value={category}
              onChange={(e) => {
                const nextCat = e.target.value as ScheduleItemCategory;
                setCategory(nextCat);
                if (nextCat === "CLASS" && !timeLabel) {
                  setTimeLabel("16h às 19h");
                }
              }}
              className={INPUT_CLASS}
            >
              <option value="CLASS">Aula de conteúdo</option>
              <option value="BREAK">Férias / Folga / Recesso (não conta como aula)</option>
              <option value="EVENT">Evento / Marco (retiro, visita, formatura)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Título da Aula / Marco *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Encontro 6"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Quem vai dar a aula (Professor / Palestrante)
            </label>
            <input
              type="text"
              placeholder="Ex: Pr. Rafa da Cunha"
              value={speaker}
              onChange={(e) => setSpeaker(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Horário da aula (padrão 16h às 19h, editável)
            </label>
            <input
              type="text"
              placeholder="Ex: 16h às 19h"
              value={timeLabel}
              onChange={(e) => setTimeLabel(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className={category === "CLASS" ? "sm:col-span-2" : "sm:col-span-2 lg:col-span-4"}>
            <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              Descrição / Ementa
            </label>
            <input
              type="text"
              placeholder="Teórica / Prática..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          {category === "CLASS" && (
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                Temas da aula (separados por vírgula)
              </label>
              <input
                type="text"
                placeholder="Ex: Evangelismo, Saúde mental, Primeiros socorros"
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={highlight}
                  onChange={(e) => setHighlight(e.target.checked)}
                  className="accent-moven-primary dark:accent-moven-olive w-4 h-4"
                />
                <Sparkles className="w-3.5 h-3.5 text-moven-olive-strong dark:text-moven-olive" />
                <span>Destaque na linha do tempo</span>
              </label>

              <div className="inline-flex items-center gap-2 text-xs">
                <span className="text-ink-muted">Ordem:</span>
                <input
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
                  className="w-16 bg-surface border border-line-strong rounded-lg px-2 py-1 text-xs text-center"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adicionar Aula
            </button>
          </div>
        </form>

        {/* Items List */}
        <div className="space-y-2.5">
          {items.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              Nenhuma aula cadastrada para esta turma ainda.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                  item.isActive
                    ? "bg-surface-sunken/60 border-line"
                    : "bg-surface-sunken/30 border-line opacity-60"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-moven-secondary dark:text-moven-blue">
                      #{item.sortOrder} · {item.dateLabel}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                        item.category === "BREAK"
                          ? "bg-status-warning/12 border-status-warning/30 text-status-warning"
                          : item.category === "EVENT"
                          ? "bg-moven-secondary/10 border-moven-secondary/25 text-moven-secondary dark:text-moven-blue"
                          : "bg-moven-primary/10 border-moven-primary/25 text-moven-primary dark:bg-moven-olive/15 dark:border-moven-olive/30 dark:text-moven-olive"
                      }`}
                    >
                      {CATEGORY_LABELS[item.category || "CLASS"]}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted">
                      {item.statusOverride}
                    </span>
                    {!item.isActive && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-status-warning/15 text-status-warning">
                        Oculta
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm text-ink">
                    {item.title}
                    {item.category === "CLASS" && item.topics?.length > 0
                      ? ` — ${item.topics[0]}`
                      : ""}
                  </div>
                  {(item.speaker || item.timeLabel) && (
                    <div className="text-xs font-medium text-moven-primary dark:text-moven-olive">
                      {[item.speaker, item.timeLabel].filter(Boolean).join(" · ")}
                    </div>
                  )}
                  {item.description && (
                    <div className="text-xs text-ink-muted">
                      {item.description}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(item)}
                    title="Editar aula"
                    className="w-9 h-9 rounded-xl bg-surface border border-line hover:border-line-strong flex items-center justify-center text-ink cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleItemActive(item)}
                    title={item.isActive ? "Ocultar aula" : "Exibir aula"}
                    className="w-9 h-9 rounded-xl bg-surface border border-line hover:border-line-strong flex items-center justify-center text-ink cursor-pointer"
                  >
                    {item.isActive ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item)}
                    title="Excluir aula"
                    className="w-9 h-9 rounded-xl bg-status-danger/12 border border-status-danger/30 hover:bg-status-danger/20 flex items-center justify-center text-status-danger cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Edit Class Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-schedule-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingItem(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-line-strong shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
              <div>
                <h4
                  id="edit-schedule-modal-title"
                  className="font-heading font-bold text-lg text-ink"
                >
                  Editar Aula / Marco
                </h4>
                <p className="text-xs text-ink-muted">
                  Atualize os dados sem perder sua posição na lista.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Fechar modal"
                className="w-9 h-9 rounded-xl bg-surface-sunken border border-line hover:border-line-strong flex items-center justify-center text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleUpdateItemModal}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Data de Início *
                </label>
                <input
                  type="date"
                  required
                  value={editStartDate}
                  onChange={(e) => setEditStartDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Data de Fim (se período)
                </label>
                <input
                  type="date"
                  value={editEndDate}
                  onChange={(e) => setEditEndDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Texto da Data (exibido)
                </label>
                <input
                  type="text"
                  value={editDateLabel}
                  onChange={(e) => setEditDateLabel(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Status
                </label>
                <select
                  value={editStatusOverride}
                  onChange={(e) =>
                    setEditStatusOverride(e.target.value as ScheduleStatusOverride)
                  }
                  className={INPUT_CLASS}
                >
                  <option value="AUTO">Automático (por dia vigente)</option>
                  <option value="COMPLETED">Concluída (forçar)</option>
                  <option value="CURRENT">Em andamento (forçar)</option>
                  <option value="UPCOMING">Futura (forçar)</option>
                  <option value="CANCELED">Adiada / Cancelada</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Categoria *
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => {
                    const nextCat = e.target.value as ScheduleItemCategory;
                    setEditCategory(nextCat);
                    if (nextCat === "CLASS" && !editTimeLabel) {
                      setEditTimeLabel("16h às 19h");
                    }
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="CLASS">Aula de conteúdo</option>
                  <option value="BREAK">Férias / Folga / Recesso (não conta como aula)</option>
                  <option value="EVENT">Evento / Marco (retiro, visita, formatura)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Título da Aula / Marco *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Quem vai dar a aula (Professor)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Pr. Rafa da Cunha"
                  value={editSpeaker}
                  onChange={(e) => setEditSpeaker(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Horário da aula
                </label>
                <input
                  type="text"
                  placeholder="Ex: 16h às 19h"
                  value={editTimeLabel}
                  onChange={(e) => setEditTimeLabel(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              {editCategory === "CLASS" && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                    Temas da aula (separados por vírgula)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Evangelismo, Saúde mental, Primeiros socorros"
                    value={editTopicsText}
                    onChange={(e) => setEditTopicsText(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                  Descrição / Ementa
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editHighlight}
                      onChange={(e) => setEditHighlight(e.target.checked)}
                      className="accent-moven-primary dark:accent-moven-olive w-4 h-4"
                    />
                    <Sparkles className="w-3.5 h-3.5 text-moven-olive-strong dark:text-moven-olive" />
                    <span>Destaque na linha do tempo</span>
                  </label>

                  <div className="inline-flex items-center gap-2 text-xs">
                    <span className="text-ink-muted">Ordem:</span>
                    <input
                      type="number"
                      min={1}
                      value={editSortOrder}
                      onChange={(e) =>
                        setEditSortOrder(Number(e.target.value) || 1)
                      }
                      className="w-16 bg-surface-sunken border border-line-strong rounded-lg px-2 py-1 text-xs text-center"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-surface-sunken border border-line text-xs font-semibold text-ink cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-bold text-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Salvar alterações
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
