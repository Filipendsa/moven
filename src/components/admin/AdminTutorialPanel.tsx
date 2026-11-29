"use client";

import { useState, useEffect } from "react";
import {
  BookOpen,
  Anchor,
  CheckCircle2,
  MessageCircle,
  Compass,
  Ticket,
  ShoppingBag,
  FileSpreadsheet,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  X,
  PlayCircle,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { publicEnv } from "@/shared/config/env";

interface TutorialStep {
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  title: string;
  color: string;
  summary: string;
  items: { label: string; detail: string }[];
  tip: string;
}

export default function AdminTutorialPanel() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const steps: TutorialStep[] = [
    {
      icon: CheckCircle2,
      badge: "Passo 1",
      title: "Inscritos, Validação & Edição",
      color: "text-emerald-600 bg-emerald-500/15",
      summary:
        "Gerencie todas as inscrições da Escola e da Missão Amazonas com ações rápidas na ponta dos dedos.",
      items: [
        {
          label: "Validar pagamento com 1 clique",
          detail:
            "Na coluna Ações, passe o mouse sobre o ícone verde de check e clique em 'Validar pagamento' após conferir o comprovante no WhatsApp ou no Even3.",
        },
        {
          label: "Chips de Modalidade & Camisa",
          detail:
            "Veja rapidamente quem está só na Escola, só na Missão ou nos dois, além do tamanho da camisa (PP a XG).",
        },
        {
          label: "Editar ou Cancelar (inclusive pagos)",
          detail:
            "Use o ícone de lápis para alterar modalidade, missão vinculada, camisa ou cancelar uma inscrição já paga.",
        },
      ],
      tip: "Participantes que já pagaram só podem ter a missão alterada ou cancelada por aqui (eles não conseguem alterar sozinhos na Área do Missionário).",
    },
    {
      icon: Compass,
      badge: "Passo 2",
      title: "Missões & Lista de Espera",
      color: "text-[#8fa66a] bg-[#8fa66a]/20",
      summary:
        "Cadastre expedições, controle o mínimo de 28 vagas pagas e acompanhe a Lista de Espera automática.",
      items: [
        {
          label: "Contagem automática de vagas",
          detail:
            "Somente inscrições com status 'Pago' ocupam as 28 vagas iniciais do barco.",
        },
        {
          label: "Lista de Espera automática",
          detail:
            "Ao atingir o limite, o site muda o botão para 'Entrar na Lista de Espera' sem cobrar na hora.",
        },
        {
          label: "Liberar vaga",
          detail:
            "Quando surgir uma vaga, filtre por Lista de Espera, chame no WhatsApp e clique no ícone roxo de 'Liberar vaga'.",
        },
      ],
      tip: "Você pode destacar qualquer missão na página inicial usando o botão 'Destacar na Home' na aba Missões.",
    },
    {
      icon: Ticket,
      badge: "Passo 3",
      title: "Cupons Pix & Garantia de Vaga (Mato Grosso)",
      color: "text-amber-600 bg-amber-500/15",
      summary:
        "Crie cupons de desconto único/campanha ou a modalidade especial de Garantia de Vaga (Pix Parcelado).",
      items: [
        {
          label: "Modalidade Garantia de Vaga (R$ 180 + 6x R$ 380)",
          detail:
            "Ao criar um cupom no formato 'Garantia de Vaga · Pix Parcelado', o participante resgata 1 vez por CPF, paga R$ 180,00 no Pix para garantir a vaga na Missão Amazonas e parcela o restante em 6x de R$ 380,00 no Pix.",
        },
        {
          label: "Somente Pix & Sem Devolução",
          detail:
            "Quem resgata esse cupom visualiza apenas o Pix Direto e recebe o aviso claro de que os R$ 180,00 da garantia não possuem devolução.",
        },
        {
          label: "Rastreio de Resgates",
          detail:
            "Clique no contador de usos de qualquer cupom para ver o CPF, valor original, desconto e data de resgate.",
        },
      ],
      tip: "Todos os cupons são limitados a 1 resgate por CPF e válidos exclusivamente para pagamento via Pix.",
    },
    {
      icon: ShoppingBag,
      badge: "Passo 4",
      title: "Lojinha MOVEN (Pix Direto)",
      color: "text-teal-600 bg-teal-500/15",
      summary:
        "Cadastre camisas e produtos oficiais com carrossel de fotos, avaliações e pedidos via Pix.",
      items: [
        {
          label: "Carrossel de Fotos",
          detail:
            "Na aba Lojinha, adicione quantas fotos quiser (por URL ou upload direto) para exibir no carrossel do produto.",
        },
        {
          label: "Likes & Comentários",
          detail:
            "Os visitantes podem curtir e avaliar com estrelas (1 a 5). Você pode moderar comentários inadequados pelo painel.",
        },
        {
          label: "Pedidos Pix",
          detail:
            "Confira os pedidos da lojinha, chame o comprador no WhatsApp e confirme o pagamento em 'Confirmar Pix'.",
        },
      ],
      tip: "Pagamentos da lojinha vão direto para a mesma chave Pix oficial configurada no sistema.",
    },
    {
      icon: FileSpreadsheet,
      badge: "Passo 5",
      title: "Formulários, Lembretes (+7d) & CSV",
      color: "text-sky-600 bg-sky-500/15",
      summary:
        "Crie formulários personalizados, dispare lembretes de pagamento e exporte planilhas para o Excel.",
      items: [
        {
          label: "Lembretes (+7 dias)",
          detail:
            "O sistema envia e-mail automático de boas-vindas e lembrete após 7 dias para pendentes. Você também pode clicar em 'Lembretes (+7d)' manualmente.",
        },
        {
          label: "Formulários Dinâmicos",
          detail:
            "Monte formulários extras na aba Formulários com link público compartilhável e visualização de respostas.",
        },
        {
          label: "Exportar CSV",
          detail:
            "O botão 'CSV' no topo gera a planilha completa com nome, e-mail, WhatsApp, CPF, camisa, modalidade e aceite LGPD.",
        },
      ],
      tip: "O CSV já sai formatado com UTF-8 BOM para abrir no Microsoft Excel sem erros de acentuação.",
    },
    {
      icon: ShieldCheck,
      badge: "Passo 6",
      title: "Área do Missionário & Segurança",
      color: "text-[var(--terra)] bg-[var(--terra)]/20",
      summary:
        "Entenda como o participante acompanha sua vaga e como os dados são protegidos.",
      items: [
        {
          label: "Área do Missionário (/[idioma]/missionary)",
          detail:
            "O participante entra usando o e-mail cadastrado + os 4 últimos dígitos do CPF para ver se foi aprovado, pegar o Pix/Cartão, trocar a camisa ou adicionar/retirar missão (se ainda não pagou).",
        },
        {
          label: "Troca de Senha Admin",
          detail:
            "Novos líderes trocam a senha provisória no primeiro acesso e podem atualizá-la pelo botão 'Senha' no topo.",
        },
        {
          label: "Conformidade LGPD",
          detail:
            "Todos os dados são protegidos no Supabase com Row Level Security (RLS) e registro de aceite dos termos.",
        },
      ],
      tip: `Comprovantes Pix são enviados para ${publicEnv.receiptContactName} (+${publicEnv.receiptWhatsapp}).`,
    },
  ];

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : Math.min(steps.length - 1, prev + 1)
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : Math.max(0, prev - 1)
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, steps.length]);

  const activeStep = activeIndex !== null ? steps[activeIndex] : null;

  return (
    <div className="space-y-6">
          {/* Intro Banner */}
          <div className="bg-[#072119] text-[#e9e1d0] p-6 sm:p-8 rounded-3xl border border-[#8fa66a]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-[#8fa66a]/20 text-[#8fa66a] rounded-2xl flex-shrink-0">
                <BookOpen className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-heading mb-1">
                  Guia Rápido da Liderança · MOVEN
                </h2>
                <p className="text-sm text-[#d5cfbf] leading-relaxed max-w-xl">
                  Explore o tutorial interativo passo a passo (1 tópico por vez) ou clique diretamente no card do assunto que deseja revisar.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveIndex(0)}
              className="inline-flex items-center justify-center gap-2 bg-[#8fa66a] text-[#072119] font-heading font-bold text-xs sm:text-sm px-5 py-3 rounded-full hover:bg-[#e9e1d0] transition-colors flex-shrink-0 shadow-lg"
            >
              <PlayCircle className="w-4 h-4" />
              Iniciar Tour Passo a Passo
            </button>
          </div>

            {/* Topic Selector Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
            <button
              key={step.badge}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="text-left bg-[var(--card)] p-5 rounded-2xl border border-[var(--terra)]/20 hover:border-[#8fa66a] transition-all shadow-sm hover:shadow-md flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${step.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[var(--mut)] bg-black/5 dark:bg-white/5 px-2.5 py-0.5 rounded-full">
                    {step.badge}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base text-[var(--ink)] group-hover:text-[#8fa66a] transition-colors">
                  {step.title}
                </h3>
                <p className="text-xs text-[var(--mut)] leading-relaxed">
                  {step.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8fa66a]">
                Abrir tópico <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </button>
                );
              })}
            </div>

            {/* Footer Info */}
            <div className="bg-[var(--card)] p-5 rounded-2xl border border-[var(--terra)]/20 flex items-center justify-between flex-wrap gap-3 text-xs text-[var(--mut)]">
              <div className="flex items-center gap-2">
                <Anchor className="w-4 h-4 text-[#8fa66a]" />
                <span>MOVEN · Núcleo de Missões · Igreja UNASP-HT</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#8fa66a]" />
                <span>
                  Suporte técnico:{" "}
                  <a
                    href={publicEnv.poweredByUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#8fa66a]"
                  >
                    Yesode
                  </a>
                </span>
              </div>
            </div>

            {/* Step-by-step Interactive Modal (1 topic at a time) */}
            {activeStep && activeIndex !== null && (
              <div
                className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setActiveIndex(null)}
              >
                <div
                  className="bg-[var(--card)] border border-[#8fa66a]/40 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Top Progress & Close */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#8fa66a]/20 text-[var(--ink)]">
                        {activeIndex + 1} de {steps.length}
                      </span>
                      <span className="text-xs text-[var(--mut)] font-semibold">
                        {activeStep.badge}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(null)}
                      aria-label="Fechar tutorial"
                      className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Step Title & Icon */}
                  <div className="flex items-start gap-3.5">
                    <div className={`p-3 rounded-2xl flex-shrink-0 ${activeStep.color}`}>
                      <activeStep.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold font-heading text-[var(--ink)]">
                        {activeStep.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--mut)] mt-1">
                        {activeStep.summary}
                      </p>
                    </div>
                  </div>

                  {/* Bullet Items */}
                  <div className="space-y-2.5">
                    {activeStep.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10"
                      >
                        <div className="font-semibold text-xs sm:text-sm text-[var(--ink)] flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#8fa66a] flex-shrink-0" />
                          {item.label}
                        </div>
                        <p className="text-xs text-[var(--mut)] mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Practical Tip */}
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs flex items-start gap-2.5 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Dica prática:</strong> {activeStep.tip}
                    </span>
                  </div>

                  {/* Dots + Prev/Next Navigation */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-black/10 dark:border-white/10">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((i) => (i !== null ? i - 1 : 0))}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-black/15 dark:border-white/15 text-xs font-semibold hover:bg-black/5 disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Anterior
                    </button>

                    <div className="flex items-center gap-1.5">
                      {steps.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Ir para passo ${idx + 1}`}
                          onClick={() => setActiveIndex(idx)}
                          className={`h-2 rounded-full transition-all ${idx === activeIndex
                              ? "w-5 bg-[#8fa66a]"
                              : "w-2 bg-black/20 dark:bg-white/20"
                            }`}
                        />
                      ))}
                    </div>

                    {activeIndex < steps.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((i) =>
                            i !== null ? Math.min(steps.length - 1, i + 1) : 0
                          )
                        }
                        className="inline-flex items-center gap-1 px-5 py-2 rounded-full bg-[#8fa66a] text-[#072119] font-heading font-bold text-xs hover:bg-[#8fa66a]/90"
                      >
                        Próximo
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveIndex(null)}
                        className="inline-flex items-center gap-1 px-5 py-2 rounded-full bg-[#072119] text-[#e9e1d0] font-heading font-bold text-xs hover:bg-[var(--terra)]"
                      >
                        Concluir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          );
}
