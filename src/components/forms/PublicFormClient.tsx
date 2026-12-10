"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PauseCircle,
  Lock,
  AlertCircle,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import { useDictionary } from "@/i18n/DictionaryContext";
import {
  FormQuestion,
  FormStatus,
  FormAnswersMap,
} from "@/modules/forms/domain/entities/FormTypes";
import { ThemeToggle } from "@/components/theme";

interface PublicFormDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: FormStatus;
  questions: FormQuestion[];
  limitOnePerDevice: boolean;
  thankYouMessage: string;
}

interface FormSection {
  title?: string;
  description?: string;
  questions: FormQuestion[];
}

function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  const key = "moven_visitor_id";
  let id = localStorage.getItem(key);
  if (!id || id.length < 8) {
    id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `mv_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

const INPUT_CLASS =
  "w-full min-h-[44px] bg-surface border border-line-strong rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive transition-colors";

export default function PublicFormClient({ slug }: { slug: string }) {
  const { locale, dict } = useDictionary();
  const t = dict.forms;

  const [form, setForm] = useState<PublicFormDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [currentSectionIdx, setCurrentSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<FormAnswersMap>({});
  const [otherText, setOtherText] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/forms/${slug}`)
      .then(async (res) => {
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setForm(data.form);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const sections: FormSection[] = useMemo(() => {
    if (!form) return [];
    const result: FormSection[] = [{ questions: [] }];
    for (const q of form.questions) {
      if (q.type === "SECTION_BREAK") {
        if (
          result[result.length - 1].questions.length === 0 &&
          !result[result.length - 1].title
        ) {
          result[result.length - 1].title = q.title;
          result[result.length - 1].description = q.description;
        } else {
          result.push({
            title: q.title,
            description: q.description,
            questions: [],
          });
        }
      } else {
        result[result.length - 1].questions.push(q);
      }
    }
    return result;
  }, [form]);

  const setAnswer = (qId: string, val: string | string[] | number | null) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    setErrorMsg(null);
  };

  const toggleCheckbox = (qId: string, option: string) => {
    const current = Array.isArray(answers[qId]) ? (answers[qId] as string[]) : [];
    if (current.includes(option)) {
      setAnswer(
        qId,
        current.filter((v) => v !== option)
      );
    } else {
      setAnswer(qId, [...current, option]);
    }
  };

  const validateSection = (sec: FormSection): string | null => {
    for (const q of sec.questions) {
      const raw = answers[q.id];
      if (q.type === "CHECKBOXES") {
        const arr = Array.isArray(raw) ? raw : [];
        if (q.required && arr.length === 0) {
          return `${t.requiredFieldError} "${q.title}"`;
        }
        continue;
      }
      if (q.type === "LINEAR_SCALE") {
        if (q.required && (raw === undefined || raw === null || raw === "")) {
          return `${t.requiredFieldError} "${q.title}"`;
        }
        continue;
      }
      let strVal = raw !== undefined && raw !== null ? String(raw).trim() : "";
      if (q.type === "MULTIPLE_CHOICE" && strVal === "__OTHER__") {
        strVal = (otherText[q.id] || "").trim();
      }
      if (q.required && !strVal) {
        return `${t.requiredFieldError} "${q.title}"`;
      }
      if (strVal && q.type === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(strVal)) {
        return `${t.invalidEmailError} "${q.title}"`;
      }
      if (strVal && q.type === "PHONE" && strVal.replace(/\D/g, "").length < 8) {
        return `${t.invalidPhoneError} "${q.title}"`;
      }
    }
    return null;
  };

  const handleNextSection = () => {
    const current = sections[currentSectionIdx];
    if (!current) return;
    const err = validateSection(current);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setCurrentSectionIdx((i) => Math.min(sections.length - 1, i + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevSection = () => {
    setErrorMsg(null);
    setCurrentSectionIdx((i) => Math.max(0, i - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    const current = sections[currentSectionIdx];
    if (current) {
      const err = validateSection(current);
      if (err) {
        setErrorMsg(err);
        return;
      }
    }

    setErrorMsg(null);
    setSubmitting(true);

    const finalAnswers: FormAnswersMap = { ...answers };
    for (const q of form.questions) {
      if (q.type === "MULTIPLE_CHOICE" && finalAnswers[q.id] === "__OTHER__") {
        const custom = (otherText[q.id] || "").trim();
        finalAnswers[q.id] = custom ? `Outro: ${custom}` : "";
      }
      if (q.type === "CHECKBOXES" && Array.isArray(finalAnswers[q.id])) {
        const arr = finalAnswers[q.id] as string[];
        if (arr.includes("__OTHER__")) {
          const custom = (otherText[q.id] || "").trim();
          finalAnswers[q.id] = [
            ...arr.filter((v) => v !== "__OTHER__"),
            ...(custom ? [`Outro: ${custom}`] : []),
          ];
        }
      }
    }

    try {
      const res = await fetch(`/api/forms/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: finalAnswers,
          deviceId: getOrCreateDeviceId(),
          locale,
          humanProof: {
            webdriver:
              typeof navigator !== "undefined" ? Boolean(navigator.webdriver) : false,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.submitError);
      }

      setSubmittedMessage(data.thankYouMessage || form.thankYouMessage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : t.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <Loader2 className="w-8 h-8 animate-spin text-moven-primary dark:text-moven-olive" />
      </div>
    );
  }

  if (notFound || !form) {
    return (
      <div className="min-h-screen bg-canvas text-ink py-16 px-5 flex items-center justify-center">
        <div className="max-w-md w-full bg-surface p-8 rounded-3xl border border-line shadow-xl text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-status-warning mx-auto" />
          <h1 className="text-xl font-bold font-heading">{t.notFoundTitle}</h1>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>
        </div>
      </div>
    );
  }

  if (form.status === "PAUSED" || form.status === "CLOSED") {
    const isPaused = form.status === "PAUSED";
    return (
      <div className="min-h-screen bg-canvas text-ink py-16 px-5 flex items-center justify-center">
        <div className="max-w-md w-full bg-surface p-8 rounded-3xl border border-line shadow-xl text-center space-y-4">
          {isPaused ? (
            <PauseCircle className="w-12 h-12 text-status-warning mx-auto" />
          ) : (
            <Lock className="w-12 h-12 text-status-danger mx-auto" />
          )}
          <h1 className="text-xl font-bold font-heading">{form.title}</h1>
          <p className="text-sm text-ink-muted">
            {isPaused ? t.pausedDesc : t.closedDesc}
          </p>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>
        </div>
      </div>
    );
  }

  if (submittedMessage) {
    return (
      <div className="min-h-screen bg-canvas text-ink py-16 px-5 flex items-center justify-center">
        <div className="max-w-lg w-full bg-surface border-t-4 border-moven-primary dark:border-moven-olive p-8 sm:p-10 rounded-3xl border-x border-b border-line shadow-2xl text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-status-success mx-auto" />
          <h1 className="text-2xl font-bold font-heading">{form.title}</h1>
          <p className="text-sm sm:text-base text-ink-secondary whitespace-pre-line leading-relaxed">
            {submittedMessage}
          </p>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline pt-2"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>
        </div>
      </div>
    );
  }

  const activeSection = sections[currentSectionIdx] || { questions: [] };
  const isFirstSection = currentSectionIdx === 0;
  const isLastSection = currentSectionIdx >= sections.length - 1;

  return (
    <div className="min-h-screen bg-canvas text-ink py-10 px-4 sm:px-5">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header Card */}
        <div className="bg-surface border-t-8 border-moven-primary dark:border-moven-olive rounded-3xl border-x border-b border-line p-6 sm:p-8 shadow-lg space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-moven-olive-strong dark:text-moven-olive">
              MOVEN · Formulário
            </span>
            <div className="flex items-center gap-2.5">
              {sections.length > 1 && (
                <span className="text-xs font-semibold text-ink-muted">
                  {t.sectionLabel} {currentSectionIdx + 1} {t.ofLabel}{" "}
                  {sections.length}
                </span>
              )}
              <span className="text-[11px] text-status-danger font-semibold">
                * {t.requiredNotice}
              </span>
              <ThemeToggle />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-ink">
            {form.title}
          </h1>
          {isFirstSection && form.description && (
            <p className="text-sm text-ink-muted leading-relaxed">
              {form.description}
            </p>
          )}
          {sections.length > 1 && (
            <div className="w-full h-1.5 rounded-full bg-surface-sunken overflow-hidden">
              <div
                className="h-full bg-moven-primary dark:bg-moven-olive transition-all duration-300"
                style={{
                  width: `${Math.round(
                    ((currentSectionIdx + 1) / sections.length) * 100
                  )}%`,
                }}
              />
            </div>
          )}
        </div>

        {/* Section Banner */}
        {activeSection.title && (
          <div className="bg-moven-primary dark:bg-surface-raised text-moven-light rounded-2xl border-l-4 border-moven-olive p-5 sm:p-6 shadow-md space-y-1.5">
            <h2 className="font-heading font-bold text-lg sm:text-xl">
              {activeSection.title}
            </h2>
            {activeSection.description && (
              <p className="text-xs sm:text-sm text-moven-light/85 leading-relaxed">
                {activeSection.description}
              </p>
            )}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-status-danger/10 border border-status-danger/35 text-status-danger text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeSection.questions.map((q) => {
            const selectedAnswer =
              typeof answers[q.id] === "string" ? (answers[q.id] as string) : "";
            const quizRevealed = Boolean(q.isQuiz && selectedAnswer);
            const quizLocked = Boolean(
              quizRevealed && q.lockOnSelect !== false
            );
            const quizIsCorrect = Boolean(
              quizRevealed && q.correctOption && selectedAnswer === q.correctOption
            );

            return (
              <div
                key={q.id}
                className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-xs space-y-3"
              >
                <div>
                  <label className="block font-heading font-semibold text-sm sm:text-base text-ink">
                    {q.title}
                    {q.required && <span className="text-status-danger ml-1">*</span>}
                  </label>
                  {q.description && (
                    <p className="text-xs text-ink-muted mt-0.5">
                      {q.description}
                    </p>
                  )}
                </div>

                {(q.type === "SHORT_TEXT" ||
                  q.type === "EMAIL" ||
                  q.type === "PHONE" ||
                  q.type === "DATE") && (
                  <input
                    type={
                      q.type === "EMAIL"
                        ? "email"
                        : q.type === "PHONE"
                        ? "tel"
                        : q.type === "DATE"
                        ? "date"
                        : "text"
                    }
                    required={q.required}
                    placeholder={t.shortAnswerPlaceholder}
                    value={String(answers[q.id] || "")}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    className={INPUT_CLASS}
                  />
                )}

                {q.type === "PARAGRAPH" && (
                  <textarea
                    rows={4}
                    required={q.required}
                    placeholder={t.paragraphPlaceholder}
                    value={String(answers[q.id] || "")}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    className={INPUT_CLASS}
                  />
                )}

                {q.type === "MULTIPLE_CHOICE" && (
                  <div className="space-y-2">
                    {(q.options || []).map((opt) => {
                      const isSelected = selectedAnswer === opt;
                      const isCorrectOpt =
                        quizRevealed && q.correctOption === opt;
                      const isWrongSelected =
                        quizRevealed && isSelected && !isCorrectOpt;

                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-sm ${
                            quizLocked ? "cursor-default" : "cursor-pointer"
                          } ${
                            isCorrectOpt
                              ? "border-status-success bg-status-success/12 font-semibold"
                              : isWrongSelected
                              ? "border-status-warning bg-status-warning/12"
                              : isSelected
                              ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                              : "border-transparent hover:bg-surface-sunken"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            required={q.required}
                            disabled={quizLocked}
                            checked={isSelected}
                            onChange={() => setAnswer(q.id, opt)}
                            className="accent-moven-primary dark:accent-moven-olive w-4 h-4 flex-shrink-0"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                    {q.allowOther && (
                      <div className="flex items-center gap-2 p-2.5">
                        <input
                          type="radio"
                          name={q.id}
                          disabled={quizLocked}
                          checked={selectedAnswer === "__OTHER__"}
                          onChange={() => setAnswer(q.id, "__OTHER__")}
                          className="accent-moven-primary dark:accent-moven-olive w-4 h-4"
                        />
                        <span className="text-sm">{t.otherLabel}:</span>
                        <input
                          type="text"
                          disabled={quizLocked}
                          value={otherText[q.id] || ""}
                          onFocus={() => !quizLocked && setAnswer(q.id, "__OTHER__")}
                          onChange={(e) => {
                            setAnswer(q.id, "__OTHER__");
                            setOtherText((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }));
                          }}
                          className="flex-1 bg-transparent border-b border-line-strong px-2 py-1 text-base sm:text-sm focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
                        />
                      </div>
                    )}

                    {/* Instant Quiz Feedback Box */}
                    {quizRevealed && (
                      <div
                        className={`mt-2 p-4 rounded-xl border text-xs sm:text-sm space-y-1.5 ${
                          quizIsCorrect
                            ? "bg-status-success/12 border-status-success/35 text-ink"
                            : "bg-status-warning/12 border-status-warning/35 text-ink"
                        }`}
                      >
                        <div className="font-heading font-bold flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 flex-shrink-0 text-moven-olive-strong dark:text-moven-olive" />
                          <span>
                            {quizIsCorrect ? `${t.correctBadge} · ` : ""}
                            {t.correctAnswerLabel} {q.correctOption}
                          </span>
                        </div>
                        {q.explanation && (
                          <p className="leading-relaxed text-ink-secondary">
                            <strong>{t.explanationLabel}</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {q.type === "CHECKBOXES" && (
                  <div className="space-y-2">
                    {(q.options || []).map((opt) => {
                      const checked =
                        Array.isArray(answers[q.id]) &&
                        (answers[q.id] as string[]).includes(opt);
                      return (
                        <label
                          key={opt}
                          className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-sunken cursor-pointer text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCheckbox(q.id, opt)}
                            className="accent-moven-primary dark:accent-moven-olive w-4 h-4 rounded"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                    {q.allowOther && (
                      <div className="flex items-center gap-2 p-2.5">
                        <input
                          type="checkbox"
                          checked={
                            Array.isArray(answers[q.id]) &&
                            (answers[q.id] as string[]).includes("__OTHER__")
                          }
                          onChange={() => toggleCheckbox(q.id, "__OTHER__")}
                          className="accent-moven-primary dark:accent-moven-olive w-4 h-4 rounded"
                        />
                        <span className="text-sm">{t.otherLabel}:</span>
                        <input
                          type="text"
                          value={otherText[q.id] || ""}
                          onChange={(e) =>
                            setOtherText((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          className="flex-1 bg-transparent border-b border-line-strong px-2 py-1 text-base sm:text-sm focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
                        />
                      </div>
                    )}
                  </div>
                )}

                {q.type === "DROPDOWN" && (
                  <select
                    required={q.required}
                    value={String(answers[q.id] || "")}
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    className={INPUT_CLASS}
                  >
                    <option value="">{t.selectPlaceholder}</option>
                    {(q.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}

                {q.type === "LINEAR_SCALE" && (
                  <div className="space-y-2 pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {Array.from(
                        { length: (q.scaleMax ?? 5) - (q.scaleMin ?? 1) + 1 },
                        (_, i) => (q.scaleMin ?? 1) + i
                      ).map((val) => {
                        const active = answers[q.id] === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAnswer(q.id, val)}
                            className={`min-w-[44px] min-h-[44px] rounded-full border-2 font-heading font-bold text-sm transition-all cursor-pointer ${
                              active
                                ? "bg-moven-primary border-moven-primary text-moven-light dark:bg-moven-olive dark:border-moven-olive dark:text-[#0B2422]"
                                : "border-line-strong text-ink hover:border-moven-primary dark:hover:border-moven-olive"
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                    {(q.scaleMinLabel || q.scaleMaxLabel) && (
                      <div className="flex justify-between text-xs text-ink-muted">
                        <span>{q.scaleMinLabel || ""}</span>
                        <span>{q.scaleMaxLabel || ""}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              {!isFirstSection && (
                <button
                  type="button"
                  onClick={handlePrevSection}
                  className="min-h-[48px] bg-surface-sunken hover:bg-line text-ink border border-line font-heading font-semibold px-6 py-3 rounded-full transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.prevButton}
                </button>
              )}

              {!isLastSection ? (
                <button
                  type="button"
                  onClick={handleNextSection}
                  className="min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold px-8 py-3 rounded-full transition-colors inline-flex items-center gap-2 shadow-md cursor-pointer"
                >
                  {t.nextButton}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold px-8 py-3 rounded-full transition-colors inline-flex items-center gap-2 shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t.submitting}
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      {t.submit}
                    </>
                  )}
                </button>
              )}
            </div>

            <Link
              href={`/${locale}`}
              className="text-xs text-ink-muted hover:text-ink"
            >
              {t.backHome}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
