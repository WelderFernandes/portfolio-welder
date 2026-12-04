"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { personalInfo } from "@/data/portfolio";
import { BorderBeam } from "./BorderBeam";
import { MailIcon, PencilIcon, SendIcon, WhatsappIcon } from "./icons";

/* ============ Roteiro da conversa ============ */

const REASONS = [
  { id: "freelance", label: "Projeto freelance", ask: "Massa! Me conta um pouco do projeto." },
  { id: "vaga", label: "Vaga / oportunidade", ask: "Show! Conta um pouco da vaga ou da empresa." },
  { id: "parceria", label: "Parceria", ask: "Curti. Qual é a ideia da parceria?" },
  { id: "oi", label: "Só dizer oi", ask: "Que bom! Quer deixar um recado? (opcional)" },
] as const;

const DEADLINES = [
  { id: "mes", label: "Este mês" },
  { id: "trimestre", label: "Em 1 a 3 meses" },
  { id: "tranquilo", label: "Sem pressa" },
] as const;

type ReasonId = (typeof REASONS)[number]["id"];
type DeadlineId = (typeof DEADLINES)[number]["id"];
type Step = "name" | "reason" | "deadline" | "message" | "review" | "sent";
type Field = "name" | "reason" | "deadline" | "message";

type State = {
  step: Step;
  name: string;
  reason: ReasonId | "";
  deadline: DeadlineId | "";
  message: string;
  messageDone: boolean;
  /** Enquanto true, mostra "digitando…" no lugar da próxima pergunta */
  typing: boolean;
};

type Action =
  | { type: "answer"; field: Field; value: string }
  | { type: "edit"; field: Field }
  | { type: "typed" }
  | { type: "sent" }
  | { type: "restart" }
  | { type: "restore"; state: State };

const INITIAL: State = { step: "name", name: "", reason: "", deadline: "", message: "", messageDone: false, typing: false };
const STORAGE_KEY = "contact-chat";

function order(s: State): Step[] {
  return s.reason === "freelance"
    ? ["name", "reason", "deadline", "message", "review", "sent"]
    : ["name", "reason", "message", "review", "sent"];
}

/** Próximo passo: o primeiro ainda sem resposta; com tudo respondido, o resumo. */
function nextStep(s: State): Step {
  if (!s.name) return "name";
  if (!s.reason) return "reason";
  if (s.reason === "freelance" && !s.deadline) return "deadline";
  if (!s.messageDone) return "message";
  return "review";
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "answer": {
      const n: State = { ...s, [a.field]: a.value.trim() };
      if (a.field === "message") n.messageDone = true;
      n.step = nextStep(n);
      n.typing = true;
      return n;
    }
    case "edit":
      return { ...s, step: a.field, typing: false };
    case "typed":
      return { ...s, typing: false };
    case "sent":
      return { ...s, step: "sent", typing: true };
    case "restart":
      return { ...INITIAL, name: s.name, step: "reason", typing: true };
    case "restore":
      return { ...a.state, typing: false };
  }
}

const reasonOf = (id: string) => REASONS.find((r) => r.id === id);
const deadlineOf = (id: string) => DEADLINES.find((d) => d.id === id);

function buildText(s: State) {
  const lines = [`Olá, Welder! Sou ${s.name}. Vim pelo seu portfólio.`, `Assunto: ${reasonOf(s.reason)?.label ?? ""}`];
  if (s.reason === "freelance" && s.deadline) lines.push(`Prazo: ${deadlineOf(s.deadline)?.label}`);
  if (s.message) lines.push("", s.message);
  return lines.join("\n");
}

/* ============ Componente ============ */

export function ContactChat() {
  const [s, dispatch] = useReducer(reducer, INITIAL);
  const listRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const interacted = useRef(false);
  const restored = useRef(false);
  const flyFrom = useRef<DOMRect | null>(null);

  const act = (a: Action) => {
    interacted.current = true;
    dispatch(a);
  };

  // Guarda a conversa na sessão; na primeira vez, recupera a que já existia.
  // Ler só uma vez evita que a segunda execução do efeito (modo estrito) leia o estado vazio recém-gravado.
  useEffect(() => {
    try {
      if (!restored.current) {
        restored.current = true;
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) dispatch({ type: "restore", state: JSON.parse(saved) as State });
        return;
      }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {}
  }, [s]);

  // "digitando…" antes de cada fala do Welder
  useEffect(() => {
    if (!s.typing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => dispatch({ type: "typed" }), reduced ? 0 : 650);
    return () => clearTimeout(t);
  }, [s.typing, s.step]);

  // Rola só a lista de mensagens (nunca a página) e foca o próximo campo
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: interacted.current ? "smooth" : "auto" });
    if (!s.typing && interacted.current) {
      const target = inputRef.current ?? footRef.current?.querySelector<HTMLElement>("button") ?? listRef.current?.querySelector<HTMLElement>(".chat-review .btn");
      target?.focus({ preventScroll: true });
    }
  }, [s.step, s.typing]);

  // O chip escolhido "voa" até virar a bolha da resposta (FLIP com transform)
  useLayoutEffect(() => {
    const from = flyFrom.current;
    flyFrom.current = null;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bubbles = listRef.current?.querySelectorAll<HTMLElement>(".chat-me");
    const to = bubbles?.[bubbles.length - 1];
    if (!to) return;
    // A linha da bolha tem a entrada padrão (fade); aqui quem anima é o voo
    to.parentElement?.getAnimations().forEach((an) => an.finish());
    const r = to.getBoundingClientRect();
    to.animate(
      [
        { transform: `translate(${from.left - r.left}px, ${from.top - r.top}px)`, opacity: 1 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" },
    );
  }, [s.step]);

  const steps = order(s);
  const current = steps.indexOf(s.step);
  const before = (step: Step) => steps.indexOf(step) !== -1 && steps.indexOf(step) < current;
  /** A pergunta do passo já foi feita (no passo atual, só depois do "digitando…") */
  const asked = (step: Step) => before(step) || (s.step === step && !s.typing);
  const reason = reasonOf(s.reason);
  const text = buildText(s);
  const wa = personalInfo.whatsapp ? `https://wa.me/${personalInfo.whatsapp}?text=${encodeURIComponent(text)}` : "";
  const mail = `mailto:${personalInfo.email}?subject=${encodeURIComponent(`Contato pelo portfólio — ${reason?.label ?? ""}`)}&body=${encodeURIComponent(text)}`;

  const chip = (field: Field, value: string, label: string, i: number) => (
    <button
      key={value}
      type="button"
      className="chat-chip"
      style={{ "--i": i } as React.CSSProperties}
      onClick={(e) => {
        flyFrom.current = e.currentTarget.getBoundingClientRect();
        act({ type: "answer", field, value });
      }}
    >
      {label}
    </button>
  );

  return (
    <div className="chat" aria-label={`Conversa com ${personalInfo.firstName}`} role="group">
      <header className="chat-head">
        <span className="chat-avatar">
          <Image src="/me.webp" alt="" width={40} height={40} />
        </span>
        <span className="chat-who">
          <b>{personalInfo.firstName}</b>
          <span className="mono">
            <i aria-hidden="true" /> online · respondo rápido
          </span>
        </span>
      </header>

      <div ref={listRef} className="chat-list" aria-live="polite">
        <Bot>Oi! 👋 Eu sou o {personalInfo.firstName}. Como você se chama?</Bot>
        {before("name") && <Me onEdit={() => act({ type: "edit", field: "name" })}>{s.name}</Me>}

        {asked("reason") && <Bot>Prazer, {s.name}! O que te traz aqui?</Bot>}
        {before("reason") && <Me onEdit={() => act({ type: "edit", field: "reason" })}>{reason?.label}</Me>}

        {s.reason === "freelance" && asked("deadline") && <Bot>Pra quando você precisa?</Bot>}
        {s.reason === "freelance" && before("deadline") && (
          <Me onEdit={() => act({ type: "edit", field: "deadline" })}>{deadlineOf(s.deadline)?.label}</Me>
        )}

        {asked("message") && <Bot>{reason?.ask}</Bot>}
        {before("message") && s.message && (
          <Me onEdit={() => act({ type: "edit", field: "message" })}>{s.message}</Me>
        )}

        {((s.step === "review" && !s.typing) || s.step === "sent") && (
          <div className="chat-review chat-in">
            <BorderBeam size={120} duration={7} borderWidth={2} radius="18px" />
            <p className="mono chat-review-k">Sua mensagem</p>
            <p className="chat-review-text">{text}</p>
            <div className="chat-review-actions">
              {wa ? (
                <a className="btn" href={wa} target="_blank" rel="noreferrer" onClick={() => act({ type: "sent" })}>
                  <WhatsappIcon size={18} /> Enviar no WhatsApp
                </a>
              ) : (
                <a className="btn" href={mail} onClick={() => act({ type: "sent" })}>
                  <MailIcon /> Enviar por e-mail
                </a>
              )}
              {wa && (
                <a className="chat-link" href={mail} onClick={() => act({ type: "sent" })}>
                  Prefere e-mail?
                </a>
              )}
            </div>
          </div>
        )}

        {s.step === "sent" && !s.typing && (
          <Bot>
            Pronto! Abri {wa ? "o WhatsApp" : "seu e-mail"} com a mensagem. É só enviar por lá que eu respondo rapidinho. 🚀
          </Bot>
        )}

        {s.typing && (
          <div className="chat-bubble chat-bot chat-typing" aria-label="digitando">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <div ref={footRef} className="chat-foot">
        {!s.typing && s.step === "name" && (
          <TextForm
            key="name"
            inputRef={inputRef}
            initial={s.name}
            placeholder="Seu nome"
            onSubmit={(v) => act({ type: "answer", field: "name", value: v })}
          />
        )}
        {!s.typing && s.step === "reason" && (
          <div className="chat-chips">{REASONS.map((r, i) => chip("reason", r.id, r.label, i))}</div>
        )}
        {!s.typing && s.step === "deadline" && (
          <div className="chat-chips">{DEADLINES.map((d, i) => chip("deadline", d.id, d.label, i))}</div>
        )}
        {!s.typing && s.step === "message" && (
          <TextForm
            key="message"
            multiline
            optional={s.reason === "oi"}
            inputRef={inputRef}
            initial={s.message}
            placeholder={s.reason === "oi" ? "Seu recado (pode pular)" : "Escreva aqui…"}
            onSubmit={(v) => act({ type: "answer", field: "message", value: v })}
          />
        )}
        {s.step === "sent" && !s.typing && (
          <button type="button" className="chat-link" onClick={() => act({ type: "restart" })}>
            Mandar outra mensagem
          </button>
        )}
      </div>
    </div>
  );
}

/* ============ Peças ============ */

function Bot({ children }: { children: React.ReactNode }) {
  return <p className="chat-bubble chat-bot chat-in">{children}</p>;
}

function Me({ children, onEdit }: { children: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="chat-me-row chat-in">
      <button type="button" className="chat-edit" onClick={onEdit} aria-label="Editar resposta">
        <PencilIcon />
      </button>
      <p className="chat-bubble chat-me">{children}</p>
    </div>
  );
}

function TextForm({
  initial,
  placeholder,
  multiline = false,
  optional = false,
  inputRef,
  onSubmit,
}: {
  initial: string;
  placeholder: string;
  multiline?: boolean;
  optional?: boolean;
  inputRef: React.RefObject<HTMLInputElement & HTMLTextAreaElement | null>;
  onSubmit: (value: string) => void;
}) {
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = inputRef.current?.value.trim() ?? "";
    if (v || optional) onSubmit(v);
    else inputRef.current?.focus();
  };
  return (
    <form className="chat-form" onSubmit={submit}>
      {multiline ? (
        <textarea
          ref={inputRef}
          defaultValue={initial}
          placeholder={placeholder}
          rows={2}
          maxLength={600}
          aria-label={placeholder}
          onKeyDown={(e) => {
            // Enter envia; Shift+Enter quebra linha
            if (e.key === "Enter" && !e.shiftKey) submit(e);
          }}
        />
      ) : (
        <input
          ref={inputRef}
          defaultValue={initial}
          placeholder={placeholder}
          maxLength={60}
          autoComplete="name"
          aria-label={placeholder}
        />
      )}
      <button type="submit" className="chat-send" aria-label={optional ? "Enviar ou pular" : "Enviar"}>
        <SendIcon />
      </button>
    </form>
  );
}
