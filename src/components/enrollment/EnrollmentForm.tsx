"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  CreditCard,
  QrCode,
  Lock,
  Shirt,
  UserCheck,
  Ticket,
  X,
} from "lucide-react";
import { PublicMissionDto } from "@/components/missions/MissionsShowcase";
import { useDictionary } from "@/i18n/DictionaryContext";
import { formatBrl } from "@/i18n/config";
import { publicEnv } from "@/shared/config/env";
import { Cpf } from "@/modules/enrollment/domain/value-objects/Cpf";
import { Email } from "@/modules/enrollment/domain/value-objects/Email";
import { BrazilianPhone } from "@/modules/enrollment/domain/value-objects/BrazilianPhone";
import { BirthDate } from "@/modules/enrollment/domain/value-objects/BirthDate";
import {
  ShirtSize,
  ShirtSizeType,
} from "@/modules/enrollment/domain/value-objects/ShirtSize";
import ShirtSizeSelector from "./ShirtSizeSelector";
import { ThemeToggle } from "@/components/theme";

const INPUT_CLASS =
  "w-full min-h-[44px] bg-surface border border-line-strong rounded-xl px-4 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive transition-colors";

export default function EnrollmentForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { locale, dict } = useDictionary();
  const t = dict.enrollment;

  const rawModality = (
    searchParams.get("modality") ||
    searchParams.get("modalidade") ||
    ""
  ).toUpperCase();
  let defaultModality = "SCHOOL";
  if (rawModality === "MISSION" || rawModality === "MISSAO") {
    defaultModality = "MISSION";
  }
  if (rawModality === "BOTH" || rawModality === "AMBOS") {
    defaultModality = "BOTH";
  }

  const preselectedMissionId = searchParams.get("mission") || "";

  const [missions, setMissions] = useState<PublicMissionDto[]>([]);
  const [selectedMissionId, setSelectedMissionId] = useState(preselectedMissionId);
  const [openCohort, setOpenCohort] = useState<{
    id: string;
    name: string;
    enrollmentCutoffDate: string;
    pixInstallmentDeadline: string;
  } | null>(null);
  const [isNextCohortWaitlist, setIsNextCohortWaitlist] = useState(false);
  const [pixSchedule, setPixSchedule] = useState<{
    maxInstallments: number;
    deadlineFormatted: string;
    isInstallmentAvailable: boolean;
  }>({
    maxInstallments: 6,
    deadlineFormatted: "10/06/2027",
    isInstallmentAvailable: true,
  });
  const [pixInstallments, setPixInstallments] = useState<number>(1);
  const [modality, setModality] = useState(defaultModality);
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "PIX" | "">("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [shirtSize, setShirtSize] = useState<ShirtSizeType | "">("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [duplicateCpfDetected, setDuplicateCpfDetected] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountCents: number;
    finalAmountCents: number;
    isSlotGuarantee?: boolean;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/missions")
      .then((res) => res.json())
      .then((data) => {
        const list: PublicMissionDto[] = data.missions || [];
        setMissions(list);
        if (!preselectedMissionId && list.length > 0) {
          const featured = list.find((m) => m.isFeatured) || list[0];
          setSelectedMissionId(featured.id);
        }
      })
      .catch((err) => console.error("Error loading missions:", err));

    fetch("/api/schedule")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.openCohort) setOpenCohort(data.openCohort);
        setIsNextCohortWaitlist(Boolean(data.isNextCohortWaitlist));
        if (data.pixSchedule) setPixSchedule(data.pixSchedule);
      })
      .catch(() => {});
  }, [preselectedMissionId]);

  const activeMission =
    missions.find((m) => m.id === selectedMissionId) ||
    missions.find((m) => m.isFeatured) ||
    missions[0];

  const includesMission = modality === "MISSION" || modality === "BOTH";
  const isWaitlist = Boolean(includesMission && activeMission?.isWaitlistMode);

  const parsedBirthDate = BirthDate.create(birthDate);

  const isFormFilled = Boolean(
    fullName.trim().length >= 3 &&
    Email.create(email).success &&
    BrazilianPhone.create(phone).success &&
    Cpf.create(cpf).success &&
    parsedBirthDate.success &&
    ShirtSize.create(shirtSize).success &&
    termsAccepted
  );

  const effectivePaymentMethod = isFormFilled ? paymentMethod : "";

  const baseAmountCents =
    modality === "SCHOOL"
      ? 17000
      : modality === "MISSION"
        ? activeMission
          ? activeMission.priceCents
          : 250000
        : 17000 + (activeMission ? activeMission.priceCents : 250000);

  const resetCouponState = () => {
    setAppliedCoupon(null);
    setCouponError(null);
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput,
          cpf,
          modality,
          paymentMethod: effectivePaymentMethod,
          baseAmountCents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Cupom inválido.");
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discountCents: data.discountCents,
        finalAmountCents: data.finalAmountCents,
        isSlotGuarantee: Boolean(data.isSlotGuarantee),
      });
    } catch {
      setCouponError("Erro ao validar cupom.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCpf(Cpf.formatMask(e.target.value));
    setDuplicateCpfDetected(false);
    resetCouponState();
  };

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
    setPhone(v);
  };

  const localizeUrl = (url: string) =>
    url.startsWith("/") && !url.startsWith(`/${locale}/`)
      ? `/${locale}${url}`
      : url;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setDuplicateCpfDetected(false);

    if (!termsAccepted) {
      setErrorMessage(t.termsError);
      return;
    }

    if (!isFormFilled) {
      setErrorMessage(t.paymentLockedHint);
      return;
    }

    if (!isWaitlist && !effectivePaymentMethod) {
      setErrorMessage(t.selectPaymentMethodPrompt);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          cpf,
          birthDate,
          modality,
          missionId: includesMission ? activeMission?.id : undefined,
          shirtSize,
          paymentMethod: isWaitlist ? "CARD" : effectivePaymentMethod,
          pixInstallments:
            !isWaitlist && effectivePaymentMethod === "PIX"
              ? pixInstallments
              : 1,
          couponCode:
            !isWaitlist && effectivePaymentMethod === "PIX" && appliedCoupon
              ? appliedCoupon.code
              : undefined,
          termsAccepted,
          locale,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 || data.code === "DUPLICATE_CPF") {
          setDuplicateCpfDetected(true);
          setLoading(false);
          return;
        }
        throw new Error(data.error || t.genericError);
      }

      if (data.isWaitlist) {
        router.push(
          `/${locale}/enrollment/success?order_id=${data.registrationId}&waitlist=true&mission=${encodeURIComponent(
            data.missionTitle || activeMission?.title || t.missionDefaultTitle
          )}`
        );
        return;
      }

      const checkout = data.checkout;
      if (checkout.provider === "PIX") {
        router.push(localizeUrl(checkout.checkoutUrl));
      } else if (checkout.isMultipleStep) {
        router.push(
          `/${locale}/enrollment/success?order_id=${data.registrationId}&multi=true&school_url=${encodeURIComponent(
            checkout.checkoutUrl
          )}&mission_url=${encodeURIComponent(checkout.extraCheckoutUrl || "")}`
        );
      } else {
        window.location.href = checkout.checkoutUrl;
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t.unexpectedError;
      setErrorMessage(message);
      setLoading(false);
    }
  };

  const schoolPriceLabel = formatBrl(17000, locale);
  const missionPriceCents = activeMission ? activeMission.priceCents : 250000;
  const missionPriceLabel = formatBrl(missionPriceCents, locale);
  const bothPriceLabel = formatBrl(17000 + missionPriceCents, locale);

  return (
    <div className="min-h-screen bg-canvas text-ink py-10 px-4 sm:px-5 flex flex-col justify-center">
      <div className="max-w-xl mx-auto w-full bg-surface p-6 sm:p-10 rounded-3xl border border-line shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm text-moven-secondary dark:text-moven-blue font-semibold hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> {t.backHome}
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/${locale}/missionary`}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold text-moven-olive-strong dark:text-moven-olive hover:underline"
            >
              <UserCheck className="w-3.5 h-3.5" />
              {t.alreadyEnrolledPrompt} {t.alreadyEnrolledLink}
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold font-heading mb-2 text-ink">
          {t.title}
        </h1>
        <p className="text-sm text-ink-muted mb-6">{t.subtitle}</p>

        {duplicateCpfDetected && (
          <div className="mb-6 p-5 rounded-2xl bg-status-warning/12 border border-status-warning/40 text-ink space-y-3">
            <div className="flex items-start gap-3">
              <UserCheck className="w-5 h-5 flex-shrink-0 mt-0.5 text-status-warning" />
              <div>
                <h2 className="font-heading font-bold text-sm sm:text-base">
                  {t.duplicateCpfTitle}
                </h2>
                <p className="text-xs sm:text-sm mt-1 leading-relaxed text-ink-secondary">
                  {t.duplicateCpfDesc}
                </p>
              </div>
            </div>
            <Link
              href={`/${locale}/missionary?email=${encodeURIComponent(email)}`}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] hover:opacity-95 font-heading font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-opacity shadow-sm"
            >
              <UserCheck className="w-4 h-4" />
              {t.goToPanelCta}
            </Link>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-status-danger/10 border border-status-danger/35 text-status-danger text-sm flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Modality Selection */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-ink">
              {t.chooseModality}
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              <label
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  modality === "SCHOOL"
                    ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                    : "border-line bg-surface-sunken/50 hover:border-moven-primary/50 dark:hover:border-moven-olive/50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="radio"
                    name="modality"
                    value="SCHOOL"
                    checked={modality === "SCHOOL"}
                    onChange={(e) => {
                      setModality(e.target.value);
                      resetCouponState();
                    }}
                    className="accent-moven-primary dark:accent-moven-olive flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm sm:text-base text-ink">
                      {t.schoolTitle}
                    </div>
                    <div className="text-xs text-ink-muted">{t.schoolDesc}</div>
                  </div>
                </div>
                <div className="font-bold text-sm sm:text-base text-moven-primary dark:text-moven-olive flex-shrink-0 whitespace-nowrap">
                  {schoolPriceLabel}
                </div>
              </label>

              <label
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  modality === "MISSION"
                    ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                    : "border-line bg-surface-sunken/50 hover:border-moven-primary/50 dark:hover:border-moven-olive/50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="radio"
                    name="modality"
                    value="MISSION"
                    checked={modality === "MISSION"}
                    onChange={(e) => {
                      setModality(e.target.value);
                      resetCouponState();
                    }}
                    className="accent-moven-primary dark:accent-moven-olive flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm sm:text-base text-ink">
                      {activeMission ? activeMission.title : t.missionDefaultTitle}
                    </div>
                    <div className="text-xs text-ink-muted">
                      {activeMission?.isWaitlistMode
                        ? t.missionWaitlistDesc
                        : `${t.missionSlotsPrefix} ${activeMission?.minSlots || 28} ${t.missionSlotsSuffix}`}
                    </div>
                  </div>
                </div>
                <div className="font-bold text-sm sm:text-base text-moven-primary dark:text-moven-olive flex-shrink-0 whitespace-nowrap">
                  {missionPriceLabel}
                </div>
              </label>

              <label
                className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  modality === "BOTH"
                    ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                    : "border-line bg-surface-sunken/50 hover:border-moven-primary/50 dark:hover:border-moven-olive/50"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="radio"
                    name="modality"
                    value="BOTH"
                    checked={modality === "BOTH"}
                    onChange={(e) => {
                      setModality(e.target.value);
                      resetCouponState();
                    }}
                    className="accent-moven-primary dark:accent-moven-olive flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm sm:text-base text-ink">
                      {t.bothTitle}
                    </div>
                    <div className="text-xs text-ink-muted">{t.bothDesc}</div>
                  </div>
                </div>
                <div className="font-bold text-sm sm:text-base text-moven-primary dark:text-moven-olive flex-shrink-0 whitespace-nowrap">
                  {bothPriceLabel}
                </div>
              </label>
            </div>
          </div>

          {/* Mission Selector when multiple active missions exist */}
          {includesMission && missions.length > 1 && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                {t.selectMission}
              </label>
              <select
                value={selectedMissionId}
                onChange={(e) => setSelectedMissionId(e.target.value)}
                className={INPUT_CLASS}
              >
                {missions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.startDate} - {m.endDate}){" "}
                    {m.isWaitlistMode ? `— ${t.waitlistOption}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Waitlist Notice (Mission) */}
          {isWaitlist && (
            <div className="p-4 rounded-xl bg-status-warning/12 border border-status-warning/35 text-ink text-xs flex items-start gap-2.5 leading-relaxed">
              <Clock className="w-4 h-4 flex-shrink-0 mt-0.5 text-status-warning" />
              <span>
                <strong>{t.waitlistNoticeTitle}</strong> {t.waitlistNoticeBody1}{" "}
                {activeMission?.minSlots} {t.waitlistNoticeBody2}{" "}
                <strong>{t.waitlistNoticeHighlight}</strong>{" "}
                {t.waitlistNoticeBody3}
              </span>
            </div>
          )}

          {/* School Next Cohort / Waitlist Notice (Payment enabled for new cohort) */}
          {(modality === "SCHOOL" || modality === "BOTH") && openCohort && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 leading-relaxed ${
                isNextCohortWaitlist
                  ? "bg-moven-secondary/10 border-moven-secondary/35 dark:bg-moven-blue/10 dark:border-moven-blue/35 text-ink"
                  : "bg-surface-sunken border-line text-ink-secondary"
              }`}
            >
              <Clock className="w-4 h-4 flex-shrink-0 mt-0.5 text-moven-secondary dark:text-moven-blue" />
              <span>
                {isNextCohortWaitlist ? (
                  <>
                    <strong>Lista de espera · Nova Turma ({openCohort.name}):</strong>{" "}
                    A data de corte da turma anterior já encerrou. Ao concluir o pagamento agora, sua vaga já fica garantida na{" "}
                    <strong>{openCohort.name}</strong>.
                  </>
                ) : (
                  <>
                    <strong>Turma aberta da Escola:</strong> {openCohort.name} (corte em{" "}
                    {openCohort.enrollmentCutoffDate.split("-").reverse().join("/")}).
                  </>
                )}
              </span>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              {t.fullNameLabel}
            </label>
            <input
              type="text"
              required
              placeholder={t.fullNamePlaceholder}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
              {t.emailLabel}
            </label>
            <input
              type="email"
              required
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          {/* Phone & CPF */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                {t.phoneLabel}
              </label>
              <input
                type="text"
                required
                placeholder={t.phonePlaceholder}
                value={phone}
                onChange={handlePhoneChange}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-ink-secondary">
                {t.cpfLabel}
              </label>
              <input
                type="text"
                required
                placeholder={t.cpfPlaceholder}
                value={cpf}
                onChange={handleCpfChange}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Birth Date */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                {t.birthDateLabel}
              </label>
              {parsedBirthDate.success && (
                <span className="text-xs font-bold text-moven-olive-strong dark:text-moven-olive">
                  {parsedBirthDate.value.getAge()} {t.birthDateAgeSuffix}
                </span>
              )}
            </div>
            <input
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className={INPUT_CLASS}
            />
            {parsedBirthDate.success && parsedBirthDate.value.isMinor() && (
              <p className="text-[11px] text-status-warning mt-1">
                {t.birthDateMinorNote}
              </p>
            )}
          </div>

          {/* Shirt Size */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2 text-ink-secondary">
              <Shirt className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
              <span>{t.shirtSizeLabel}</span>
            </label>
            <ShirtSizeSelector value={shirtSize} onChange={setShirtSize} />
            <p className="text-[11px] text-ink-muted mt-1.5">
              {shirtSize ? t.shirtSizeHint : t.shirtSizePlaceholder}
            </p>
          </div>

          {/* LGPD Consent (required before unlocking payment method) */}
          <div className="pt-1">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-1 accent-moven-primary dark:accent-moven-olive w-4 h-4 rounded"
              />
              <span className="text-xs text-ink-muted leading-relaxed">
                {t.termsPrefix}{" "}
                <Link
                  href={`/${locale}/terms`}
                  target="_blank"
                  className="text-moven-secondary dark:text-moven-blue underline hover:text-ink"
                >
                  {t.termsLink}
                </Link>{" "}
                {t.termsMiddle}{" "}
                <Link
                  href={`/${locale}/privacy`}
                  target="_blank"
                  className="text-moven-secondary dark:text-moven-blue underline hover:text-ink"
                >
                  {t.privacyLink}
                </Link>{" "}
                {t.termsSuffix}
              </span>
            </label>
          </div>

          {/* Payment Method Selector (locked until form is completely filled) */}
          {!isWaitlist && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-sm font-semibold text-ink">
                  {t.paymentMethodLabel}
                </label>
                {!isFormFilled && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-warning">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              {!isFormFilled && (
                <div className="p-3 rounded-xl bg-surface-sunken border border-line text-xs text-ink-muted flex items-start gap-2">
                  <Lock className="w-4 h-4 flex-shrink-0 mt-0.5 text-moven-olive-strong dark:text-moven-olive" />
                  <span>{t.paymentLockedHint}</span>
                </div>
              )}

              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-3 transition-opacity ${
                  !isFormFilled ? "opacity-50 pointer-events-none select-none" : ""
                }`}
              >
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border-2 transition-all ${
                    isFormFilled ? "cursor-pointer" : "cursor-not-allowed"
                  } ${
                    effectivePaymentMethod === "CARD"
                      ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                      : "border-line bg-surface-sunken/50 hover:border-moven-primary/50 dark:hover:border-moven-olive/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    disabled={!isFormFilled}
                    checked={effectivePaymentMethod === "CARD"}
                    onChange={() => {
                      setPaymentMethod("CARD");
                      resetCouponState();
                    }}
                    className="mt-1 accent-moven-primary dark:accent-moven-olive"
                  />
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-1.5 text-ink">
                      <CreditCard className="w-4 h-4 text-moven-primary dark:text-moven-olive" />
                      {t.cardTitle}
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {t.cardDesc}
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border-2 transition-all ${
                    isFormFilled ? "cursor-pointer" : "cursor-not-allowed"
                  } ${
                    effectivePaymentMethod === "PIX"
                      ? "border-moven-primary bg-moven-primary/8 dark:border-moven-olive dark:bg-moven-olive/12"
                      : "border-line bg-surface-sunken/50 hover:border-moven-primary/50 dark:hover:border-moven-olive/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="PIX"
                    disabled={!isFormFilled}
                    checked={effectivePaymentMethod === "PIX"}
                    onChange={() => {
                      setPaymentMethod("PIX");
                      resetCouponState();
                    }}
                    className="mt-1 accent-moven-primary dark:accent-moven-olive"
                  />
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-1.5 text-ink">
                      <QrCode className="w-4 h-4 text-moven-primary dark:text-moven-olive" />
                      {t.pixTitle}
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {t.pixDescPrefix} {publicEnv.receiptContactName}
                    </div>
                  </div>
                </label>
              </div>

              {/* Special Pix Installments (up to June 10) */}
              {effectivePaymentMethod === "PIX" &&
                !appliedCoupon?.isSlotGuarantee &&
                (modality === "MISSION" || modality === "BOTH") &&
                pixSchedule.isInstallmentAvailable && (
                  <div className="mt-3 p-4 rounded-2xl bg-surface-sunken border border-line-strong space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ink">
                        Parcelamento Especial via Pix
                      </label>
                      <span className="text-[11px] font-semibold text-moven-secondary dark:text-moven-blue">
                        Limite até {pixSchedule.deadlineFormatted}
                      </span>
                    </div>
                    <select
                      value={pixInstallments}
                      onChange={(e) => setPixInstallments(Number(e.target.value))}
                      className={INPUT_CLASS}
                    >
                      {Array.from(
                        { length: Math.max(1, pixSchedule.maxInstallments) },
                        (_, idx) => idx + 1
                      ).map((n) => {
                        const finalCents = appliedCoupon
                          ? appliedCoupon.finalAmountCents
                          : baseAmountCents;
                        const perCents = Math.round(finalCents / n);
                        return (
                          <option key={n} value={n}>
                            {n === 1
                              ? `À vista no Pix — ${formatBrl(finalCents, locale)}`
                              : `${n}x de ${formatBrl(perCents, locale)} no Pix (até ${pixSchedule.deadlineFormatted})`}
                          </option>
                        );
                      })}
                    </select>
                    <p className="text-[11px] text-ink-muted">
                      O QR Code gerado abaixo será referente à 1ª parcela (ou valor integral à vista), com quitação das demais parcelas até {pixSchedule.deadlineFormatted}.
                    </p>
                  </div>
                )}

              {/* Pix Discount Coupon */}
              {effectivePaymentMethod === "PIX" && (
                <div className="mt-3 p-4 rounded-2xl bg-surface-sunken border border-line-strong space-y-2.5">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink">
                    <Ticket className="w-4 h-4 text-moven-olive-strong dark:text-moven-olive" />
                    <span>{t.couponLabel}</span>
                  </label>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between gap-2 bg-status-success/12 border border-status-success/35 rounded-xl px-3.5 py-2.5 text-xs">
                      <div>
                        <div className="font-bold text-status-success">
                          {t.couponAppliedPrefix}{" "}
                          <span className="font-mono">{appliedCoupon.code}</span> (-
                          {formatBrl(appliedCoupon.discountCents, locale)})
                        </div>
                        <div className="text-ink mt-0.5">
                          {t.couponFinalTotalLabel}{" "}
                          <strong>
                            {formatBrl(appliedCoupon.finalAmountCents, locale)}
                          </strong>
                        </div>
                        {appliedCoupon.isSlotGuarantee && (
                          <div className="mt-2 p-2.5 rounded-xl bg-status-warning/15 border border-status-warning/35 text-ink space-y-1 leading-relaxed">
                            <div className="font-bold text-status-warning">
                              {t.slotGuaranteeTitle}
                            </div>
                            <div>• {t.slotGuaranteeEntryNote}</div>
                            <div>• {t.slotGuaranteeInstallmentsNote}</div>
                            <div className="font-semibold">
                              • {t.slotGuaranteeRulesNote}
                            </div>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput("");
                          setCouponError(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-status-danger hover:underline cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        {t.couponRemove}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder={t.couponPlaceholder}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="flex-1 min-h-[44px] bg-surface border border-line-strong rounded-xl px-3.5 py-2 text-base sm:text-sm font-mono uppercase text-ink focus:outline-none focus:border-moven-primary dark:focus:border-moven-olive"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={validatingCoupon || !couponInput.trim()}
                        className="min-h-[44px] bg-moven-primary text-moven-light dark:bg-moven-olive dark:text-[#0B2422] font-heading font-semibold text-xs px-4 py-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                      >
                        {validatingCoupon ? t.couponApplying : t.couponApply}
                      </button>
                    </div>
                  )}

                  {couponError && (
                    <p className="text-xs text-status-danger">{couponError}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !isFormFilled || (!isWaitlist && !effectivePaymentMethod)}
            className="w-full min-h-[48px] bg-moven-primary hover:bg-moven-primary-hover text-moven-light dark:bg-moven-olive dark:hover:bg-[#9fb86b] dark:text-[#0B2422] font-heading font-bold py-3.5 rounded-full transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t.submitLoading}
              </>
            ) : !isFormFilled ? (
              <>
                <Lock className="w-4 h-4" />
                <span>{t.submitFillFormFirst}</span>
              </>
            ) : isWaitlist ? (
              <>
                <span>{t.submitWaitlist}</span>
                <Clock className="w-5 h-5" />
              </>
            ) : !effectivePaymentMethod ? (
              <span>{t.selectPaymentMethodPrompt}</span>
            ) : effectivePaymentMethod === "PIX" ? (
              <>
                <span>{t.submitPix}</span>
                <QrCode className="w-5 h-5" />
              </>
            ) : (
              <>
                <span>{t.submitCard}</span>
                <CheckCircle2 className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
