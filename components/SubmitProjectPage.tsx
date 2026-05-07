"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  X,
  Loader2,
  FileText,
  Video,
  ArrowRight,
} from "lucide-react";

const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || "";

// File limits
const MAX_FILES = 5;
const MAX_FILE_MB = 10;
const MAX_TOTAL_MB = 30;

// Brand tokens — The Garage / Superteam Brasil DemoDay
const BRAND = {
  yellow: "#EAFD7C",
  yellowDark: "#D4E768",
  purple: "#C299EE",
  black: "#0A0A0A",
  panel: "#0A0A0A",
  panelInner: "#1A1A1A",
  white: "#FAFAFA",
  border: "rgba(255,255,255,0.15)",
  borderStrong: "rgba(255,255,255,0.25)",
  errorRed: "#FF6B5B",
};

export default function SubmitProjectPage() {
  const [form, setForm] = useState({
    projectName: "",
    description: "",
    founderName: "",
    email: "",
    telegram: "",
    track: "",
    stage: "",
    website: "",
    videoUrl: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [status, setStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (k: string, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }));
  };

  const onFilesAdded = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const arr = Array.from(newFiles);
    const combined = [...files, ...arr].slice(0, MAX_FILES);

    for (const f of arr) {
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        setErrors((e) => ({
          ...e,
          files: `Arquivo "${f.name}" excede ${MAX_FILE_MB}MB`,
        }));
        return;
      }
    }
    const totalBytes = combined.reduce((s, f) => s + f.size, 0);
    if (totalBytes > MAX_TOTAL_MB * 1024 * 1024) {
      setErrors((e) => ({
        ...e,
        files: `Total dos arquivos não pode passar de ${MAX_TOTAL_MB}MB`,
      }));
      return;
    }
    setErrors((e) => ({ ...e, files: null }));
    setFiles(combined);
  };

  const removeFile = (idx: number) =>
    setFiles((f) => f.filter((_, i) => i !== idx));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.projectName.trim()) e.projectName = "Obrigatório";
    if (!form.description.trim()) e.description = "Obrigatório";
    if (!form.founderName.trim()) e.founderName = "Obrigatório";
    if (!form.email.trim()) e.email = "Obrigatório";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Email inválido";
    if (!form.telegram.trim()) e.telegram = "Obrigatório";
    if (!form.track) e.track = "Obrigatório";
    if (!form.stage) e.stage = "Obrigatório";
    if (files.length === 0) e.files = "Anexe pelo menos o pitch deck";
    if (form.videoUrl && !/^https?:\/\//.test(form.videoUrl))
      e.videoUrl = "URL deve começar com http(s)://";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = (reader.result as string).split(",")[1];
        resolve(result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async () => {
    if (!validate()) {
      const firstErr = document.querySelector("[data-error='true']");
      firstErr?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!APPS_SCRIPT_URL) {
      setErrorMsg("URL do Apps Script não configurada");
      setStatus("error");
      return;
    }
    setStatus("uploading");
    setErrorMsg("");
    try {
      const filesPayload = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          mimeType: f.type || "application/octet-stream",
          base64: await fileToBase64(f),
        }))
      );

      const payload = { ...form, files: filesPayload };

      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Erro desconhecido");
      setStatus("success");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Falha ao enviar");
      setStatus("error");
    }
  };

  const tracks = [
    "DeFi",
    "Consumer / Social",
    "Infra / DePIN",
    "GameFi",
    "AI x Crypto",
    "Payments / Stablecoins",
    "Tooling / Dev",
    "Outro",
  ];
  const stages = ["Ideia", "MVP", "Em produção", "Com tração", "Escalando"];

  // ===== SUCCESS STATE — ABSOLUTE SOLANA =====
  if (status === "success") {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden"
        style={{ backgroundColor: BRAND.yellow }}
      >
        {/* halftone background of hands-up guy */}
        <div className="relative w-full max-w-3xl">
          <img
            src="/absolute-solana.png"
            alt=""
            className="w-full h-auto block mx-auto"
            style={{ maxHeight: "60vh", objectFit: "contain" }}
          />
          {/* ABSOLUTE SOLANA pixel text overlaid */}
          <div
            className="absolute inset-x-0 bottom-2 md:bottom-6 text-center px-4"
            style={{
              fontFamily: "var(--font-silkscreen), monospace",
              fontWeight: 700,
              color: BRAND.black,
              fontSize: "clamp(2rem, 8vw, 5.5rem)",
              lineHeight: 0.95,
              letterSpacing: "0.02em",
              textShadow: `4px 4px 0 ${BRAND.yellow}`,
            }}
          >
            ABSOLUTE
            <br />
            SOLANA
          </div>
        </div>

        {/* confirmation block */}
        <div className="mt-10 max-w-xl text-center">
          <p
            className="text-lg md:text-xl mb-2"
            style={{ color: BRAND.black, fontWeight: 600 }}
          >
            <strong>{form.projectName}</strong> tá no jogo.
          </p>
          <p
            className="text-base mb-8"
            style={{ color: BRAND.black, opacity: 0.7 }}
          >
            Vamos revisar seu pitch e te chamamos no Telegram ou WhatsApp até
            sexta-feira (08/05/2026).
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 rounded-full transition-colors"
            style={{
              backgroundColor: BRAND.black,
              color: BRAND.yellow,
              fontWeight: 600,
              fontFamily: "var(--font-silkscreen), monospace",
              fontSize: "0.85rem",
              letterSpacing: "0.05em",
            }}
          >
            SUBMETER OUTRO
          </button>
        </div>
      </div>
    );
  }

  // ===== MAIN FORM =====
  return (
    <div
      className="min-h-screen pb-32 relative overflow-hidden"
      style={{ backgroundColor: BRAND.yellow, color: BRAND.black }}
    >
      {/* Decorative — Senna car, top right */}
      <img
        src="/senna.png"
        alt=""
        className="hidden lg:block absolute pointer-events-none select-none"
        style={{
          top: "60px",
          right: "-80px",
          width: "420px",
          transform: "rotate(-8deg)",
          opacity: 0.95,
        }}
        aria-hidden="true"
      />

      {/* Header — minimal, single-purpose */}
      <header className="max-w-3xl mx-auto px-6 pt-12 md:pt-16 pb-8 relative z-10">
        {/* Superteam Brasil logo */}
        <div className="mb-10">
          <img
            src="/superteam-logo.png"
            alt="Superteam Brasil"
            style={{ height: "44px", width: "auto" }}
          />
        </div>

        {/* Eyebrow */}
        <div
          className="text-xs mb-5 flex items-center gap-2"
          style={{
            fontFamily: "var(--font-silkscreen), monospace",
            color: BRAND.black,
            letterSpacing: "0.1em",
          }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: BRAND.purple }}
          />
          DEMO DAY · 09 MAIO · THE/GARAGE
        </div>

        <h1
          className="leading-[0.88] mb-5"
          style={{
            fontWeight: 800,
            fontSize: "clamp(3rem, 8vw, 6rem)",
            letterSpacing: "-0.04em",
          }}
        >
          Submeta
          <br />
          seu pitch.
        </h1>
        <p
          className="text-lg md:text-xl max-w-xl"
          style={{ color: BRAND.black, fontWeight: 500, opacity: 0.85 }}
        >
          3 minutos no palco. Founders brasileiros construindo na Solana. Demo
          Day acontece no encerramento do The Garage.
        </p>
      </header>

      {/* Demo Day announcement banner */}
      <section className="max-w-3xl mx-auto px-6 pb-10 relative z-10">
        <div
          className="rounded-3xl overflow-hidden border-4"
          style={{
            borderColor: BRAND.black,
            boxShadow: "8px 8px 0 #0A0A0A",
          }}
        >
          <img
            src="/demoday-banner.jpg"
            alt="Demo Day · 09 Maio · The Garage"
            className="w-full h-auto block"
          />
        </div>
      </section>

      {/* Tips callout */}
      <section className="max-w-3xl mx-auto px-6 pb-12 relative z-10">
        <div
          className="rounded-3xl px-7 md:px-10 py-8 md:py-10 border-4"
          style={{
            backgroundColor: BRAND.yellow,
            borderColor: BRAND.black,
            boxShadow: "8px 8px 0 #0A0A0A",
            color: BRAND.black,
          }}
        >
          <div className="flex items-baseline gap-3 mb-5">
            <div
              style={{
                fontFamily: "var(--font-silkscreen), monospace",
                fontSize: "0.7rem",
                letterSpacing: "0.15em",
              }}
            >
              DICAS DE OURO
            </div>
            <div
              className="h-px flex-1"
              style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
            />
          </div>

          <h2
            className="text-2xl md:text-4xl mb-7"
            style={{
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.0,
            }}
          >
            Como impressionar
            <br />
            os jurados.
          </h2>

          <ol className="space-y-5">
            {[
              {
                title: "Capricha no one-liner",
                body: "Descreva sua solução em uma frase. Se o jurado não pegar o que vocês fazem em 10 segundos, perdeu o interesse.",
              },
              {
                title: "3 minutos é 3 minutos",
                body: "Cronômetro vale. Quando termina o tempo, o microfone é silenciado — insistir custa pontos. Ensaia com timer antes.",
              },
              {
                title: "Mostra, não conta",
                body: "Se o produto funciona, abre ele no palco. Demo ao vivo vale mais que 20 slides bonitos.",
              },
              {
                title: "Repositório público",
                body: "Deixa o GitHub aberto e a URL acessível pros jurados verificarem o que vocês construíram. Credibilidade.",
              },
              {
                title: "Revisa antes de mandar",
                body: "Erros de português nos slides ou legendas do vídeo matam pontuação. Faz um último pass com calma.",
              },
            ].map((tip, i) => (
              <li key={i} className="flex gap-4 md:gap-5">
                <div
                  className="flex-shrink-0 flex items-center justify-center rounded-md"
                  style={{
                    backgroundColor: BRAND.black,
                    color: BRAND.yellow,
                    fontFamily: "var(--font-silkscreen), monospace",
                    width: "36px",
                    height: "36px",
                    fontSize: "0.7rem",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="flex-1 pt-1">
                  <div className="font-bold mb-1 text-base md:text-lg">
                    {tip.title}
                  </div>
                  <div
                    className="text-sm md:text-base leading-relaxed"
                    style={{ opacity: 0.78 }}
                  >
                    {tip.body}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Form */}
      <section
        id="submit"
        className="max-w-3xl mx-auto px-6 space-y-6 relative z-10"
      >
        {/* 01 — Projeto */}
        <FormSection title="01 — PROJETO">
          <Field
            label="Nome do projeto"
            value={form.projectName}
            onChange={(v) => update("projectName", v)}
            error={errors.projectName}
            placeholder="ex.: RedotsClub"
          />
          <Textarea
            label="Sobre o projeto"
            value={form.description}
            onChange={(v) => update("description", v)}
            error={errors.description}
            placeholder="Em poucas palavras: o que vocês fazem, qual problema resolvem, e quem é o público."
            rows={4}
          />
          <div className="grid md:grid-cols-2 gap-5">
            <Select
              label="Track"
              value={form.track}
              onChange={(v) => update("track", v)}
              error={errors.track}
              options={tracks}
            />
            <Select
              label="Estágio"
              value={form.stage}
              onChange={(v) => update("stage", v)}
              error={errors.stage}
              options={stages}
            />
          </div>
          <Field
            label="Website (opcional)"
            value={form.website}
            onChange={(v) => update("website", v)}
            placeholder="https://"
          />
        </FormSection>

        {/* 02 — Contato */}
        <FormSection title="02 — CONTATO">
          <div className="grid md:grid-cols-2 gap-5">
            <Field
              label="Founder principal"
              value={form.founderName}
              onChange={(v) => update("founderName", v)}
              error={errors.founderName}
              placeholder="Nome completo"
            />
            <Field
              label="Email"
              type="email"
              value={form.email}
              onChange={(v) => update("email", v)}
              error={errors.email}
              placeholder="voce@projeto.xyz"
            />
          </div>
          <Field
            label="Telegram"
            value={form.telegram}
            onChange={(v) => update("telegram", v)}
            error={errors.telegram}
            placeholder="@username"
          />
        </FormSection>

        {/* 03 — Pitch Deck e Anexos */}
        <FormSection title="03 — PITCH DECK E ANEXOS">
          <div data-error={!!errors.files}>
            <label
              className="block mb-2 text-sm"
              style={{ color: BRAND.yellow, fontWeight: 600 }}
            >
              Arquivos (até {MAX_FILES})
            </label>
            <p
              className="mb-3 text-xs"
              style={{ color: BRAND.white, opacity: 0.55 }}
            >
              Pitch deck + até 4 anexos (one-pager, screenshots, modelo
              financeiro, etc.). Máx {MAX_FILE_MB}MB por arquivo, {MAX_TOTAL_MB}
              MB total.
            </p>

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onFilesAdded(e.dataTransfer.files);
              }}
              className="rounded-2xl px-6 py-10 text-center cursor-pointer transition-colors"
              style={{
                backgroundColor: BRAND.panelInner,
                border: `2px dashed ${BRAND.yellow}`,
              }}
            >
              <Upload
                size={32}
                style={{ color: BRAND.yellow, margin: "0 auto 12px" }}
              />
              <div style={{ color: BRAND.yellow, fontWeight: 600 }}>
                Clique ou arraste seus arquivos
              </div>
              <div
                className="text-xs mt-1"
                style={{ color: BRAND.white, opacity: 0.5 }}
              >
                PDF, PPTX, KEY, DOC, IMG aceitos
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.pptx,.ppt,.key,.doc,.docx,.png,.jpg,.jpeg,.zip"
                onChange={(e) => onFilesAdded(e.target.files)}
                className="hidden"
              />
            </div>

            {errors.files && (
              <div
                className="mt-2 text-sm"
                style={{ color: BRAND.errorRed, fontWeight: 500 }}
              >
                {errors.files}
              </div>
            )}

            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                {files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl px-4 py-3"
                    style={{
                      backgroundColor: BRAND.yellow,
                      color: BRAND.black,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText size={18} style={{ color: BRAND.black }} />
                      <div className="min-w-0">
                        <div
                          className="truncate text-sm"
                          style={{ fontWeight: 600 }}
                        >
                          {f.name}
                        </div>
                        <div className="text-xs opacity-60">
                          {(f.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(i)}
                      className="ml-3 p-1 rounded-full hover:bg-black/10 transition-colors"
                      aria-label="Remover arquivo"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <div
                  className="text-xs mt-2"
                  style={{ color: BRAND.white, opacity: 0.5 }}
                >
                  {files.length} de {MAX_FILES} arquivos •{" "}
                  {(
                    files.reduce((s, f) => s + f.size, 0) /
                    1024 /
                    1024
                  ).toFixed(2)}{" "}
                  MB total
                </div>
              </div>
            )}
          </div>

          <Field
            label="Link do vídeo de demo"
            value={form.videoUrl}
            onChange={(v) => update("videoUrl", v)}
            error={errors.videoUrl}
            placeholder="https://youtube.com/... ou https://loom.com/..."
            hint="YouTube, Loom, Vimeo, Drive — qualquer link público"
            icon={<Video size={16} style={{ color: BRAND.yellow }} />}
          />
        </FormSection>

        {/* Submit */}
        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={status === "uploading"}
            className="w-full rounded-full py-5 px-8 flex items-center justify-center gap-3 transition-colors disabled:opacity-60"
            style={{
              backgroundColor: BRAND.black,
              color: BRAND.yellow,
              fontWeight: 700,
              fontSize: "1.05rem",
              fontFamily: "var(--font-silkscreen), monospace",
              letterSpacing: "0.05em",
            }}
          >
            {status === "uploading" ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                ENVIANDO...
              </>
            ) : (
              <>
                ENVIAR PITCH <ArrowRight size={20} />
              </>
            )}
          </button>

          {status === "error" && (
            <div
              className="mt-4 rounded-xl px-4 py-3 text-sm"
              style={{
                backgroundColor: BRAND.black,
                color: BRAND.errorRed,
                fontWeight: 500,
              }}
            >
              Ops, deu erro: {errorMsg}. Tenta de novo ou fala com{" "}
              <a
                href="https://t.me/cigarrosnft"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "underline", color: BRAND.yellow }}
              >
                @cigarrosnft
              </a>
              .
            </div>
          )}

          <p
            className="mt-4 text-xs text-center"
            style={{ color: BRAND.black, opacity: 0.55 }}
          >
            Ao enviar, você concorda em compartilhar essas informações com a
            equipe do Superteam Brasil.
          </p>
        </div>
      </section>

      {/* Footer — THE/GARAGE logo */}
      <footer className="max-w-3xl mx-auto px-6 pt-20 pb-8 flex flex-col items-center gap-3 relative z-10">
        <img
          src="/the-garage-logo.png"
          alt="The Garage"
          style={{ height: "32px", width: "auto" }}
        />
        <div
          className="text-[10px]"
          style={{
            fontFamily: "var(--font-silkscreen), monospace",
            color: BRAND.black,
            opacity: 0.55,
            letterSpacing: "0.15em",
          }}
        >
          SOLANA · BRASIL · 2026
        </div>
      </footer>
    </div>
  );
}

// ============== SUBCOMPONENTS ==============

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-3xl p-6 md:p-8 space-y-5"
      style={{
        backgroundColor: BRAND.panel,
        border: `1px solid ${BRAND.borderStrong}`,
        boxShadow: "6px 6px 0 #0A0A0A",
      }}
    >
      <div
        className="text-xs mb-2"
        style={{
          fontFamily: "var(--font-silkscreen), monospace",
          color: BRAND.yellow,
          letterSpacing: "0.1em",
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  placeholder?: string;
  type?: string;
  hint?: string;
  icon?: React.ReactNode;
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  hint,
  icon,
}: FieldProps) {
  return (
    <div data-error={!!error}>
      <label
        className="block mb-2 text-sm"
        style={{ color: BRAND.yellow, fontWeight: 600 }}
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            {icon}
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl outline-none transition-colors text-base"
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            color: BRAND.white,
            border: `1.5px solid ${error ? BRAND.errorRed : BRAND.border}`,
            padding: icon ? "14px 16px 14px 42px" : "14px 16px",
            fontFamily: "inherit",
          }}
          onFocus={(e) =>
            (e.target.style.borderColor = error
              ? BRAND.errorRed
              : BRAND.yellow)
          }
          onBlur={(e) =>
            (e.target.style.borderColor = error
              ? BRAND.errorRed
              : BRAND.border)
          }
        />
      </div>
      {hint && !error && (
        <div
          className="mt-1 text-xs"
          style={{ color: BRAND.white, opacity: 0.5 }}
        >
          {hint}
        </div>
      )}
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: BRAND.errorRed, fontWeight: 500 }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

interface TextareaProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  placeholder?: string;
  rows?: number;
}

function Textarea({
  label,
  value,
  onChange,
  error,
  placeholder,
  rows = 4,
}: TextareaProps) {
  return (
    <div data-error={!!error}>
      <label
        className="block mb-2 text-sm"
        style={{ color: BRAND.yellow, fontWeight: 600 }}
      >
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl outline-none transition-colors text-base resize-none leading-relaxed"
        style={{
          backgroundColor: "rgba(255,255,255,0.05)",
          color: BRAND.white,
          border: `1.5px solid ${error ? BRAND.errorRed : BRAND.border}`,
          padding: "14px 16px",
          fontFamily: "inherit",
        }}
        onFocus={(e) =>
          (e.target.style.borderColor = error ? BRAND.errorRed : BRAND.yellow)
        }
        onBlur={(e) =>
          (e.target.style.borderColor = error ? BRAND.errorRed : BRAND.border)
        }
      />
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: BRAND.errorRed, fontWeight: 500 }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  options: string[];
}

function Select({ label, value, onChange, error, options }: SelectProps) {
  return (
    <div data-error={!!error}>
      <label
        className="block mb-2 text-sm"
        style={{ color: BRAND.yellow, fontWeight: 600 }}
      >
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl outline-none transition-colors text-base appearance-none cursor-pointer"
        style={{
          backgroundColor: "rgba(255,255,255,0.05)",
          color: BRAND.white,
          border: `1.5px solid ${error ? BRAND.errorRed : BRAND.border}`,
          padding: "14px 40px 14px 16px",
          fontFamily: "inherit",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23EAFD7C' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 16px center",
        }}
        onFocus={(e) =>
          (e.target.style.borderColor = error ? BRAND.errorRed : BRAND.yellow)
        }
        onBlur={(e) =>
          (e.target.style.borderColor = error ? BRAND.errorRed : BRAND.border)
        }
      >
        <option value="" style={{ backgroundColor: BRAND.black }}>
          Selecione...
        </option>
        {options.map((o) => (
          <option key={o} value={o} style={{ backgroundColor: BRAND.black }}>
            {o}
          </option>
        ))}
      </select>
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: BRAND.errorRed, fontWeight: 500 }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
