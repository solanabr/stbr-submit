"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  X,
  CheckCircle2,
  Loader2,
  FileText,
  Video,
  ArrowRight,
} from "lucide-react";

// ============================================================
//  Apps Script Web App URL — set in .env.local / Vercel env vars
//  Veja apps-script/Code.gs + README.md
// ============================================================
const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || "";

// File limits
const MAX_FILES = 5;
const MAX_FILE_MB = 10;
const MAX_TOTAL_MB = 30;

// Brand tokens — Superteam Brasil
const BRAND = {
  cream: "#FBF1CC",
  green: "#1F4D2E",
  greenDark: "#163821",
  yellow: "#E8C547",
  yellowHover: "#D4B43E",
  textDark: "#0F1F12",
  greenSoft: "#A8C5A8",
  border: "rgba(31, 77, 46, 0.2)",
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
      setErrorMsg(
        "URL do Apps Script não configurada (NEXT_PUBLIC_APPS_SCRIPT_URL)"
      );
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

  // ===== SUCCESS STATE =====
  if (status === "success") {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-6"
        style={{ color: BRAND.textDark }}
      >
        <div className="max-w-xl w-full text-center">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-8"
            style={{ backgroundColor: BRAND.green }}
          >
            <CheckCircle2 size={40} color={BRAND.yellow} />
          </div>
          <h1
            className="text-6xl mb-4 leading-none"
            style={{ fontWeight: 800, letterSpacing: "-0.03em" }}
          >
            Recebido!
          </h1>
          <p className="text-lg mb-10" style={{ color: BRAND.green }}>
            Seu projeto <strong>{form.projectName}</strong> foi enviado com
            sucesso. Vamos revisar e te chamamos no Telegram em até 7 dias.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 rounded-full transition-colors"
            style={{
              backgroundColor: BRAND.green,
              color: BRAND.cream,
              fontWeight: 600,
            }}
          >
            Submeter outro projeto
          </button>
        </div>
      </div>
    );
  }

  // ===== MAIN FORM =====
  return (
    <div className="min-h-screen pb-32" style={{ color: BRAND.textDark }}>
      {/* Header — minimal, single-purpose */}
      <header className="max-w-3xl mx-auto px-6 pt-16 md:pt-24 pb-12">
        <div
          className="text-xs mb-6 flex items-center gap-2"
          style={{
            color: BRAND.green,
            fontWeight: 700,
            letterSpacing: "0.18em",
          }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full"
            style={{ backgroundColor: BRAND.yellow }}
          />
          SUPERTEAM BRASIL
        </div>
        <h1
          className="leading-[0.9] mb-4"
          style={{
            fontWeight: 800,
            fontSize: "clamp(3rem, 7vw, 5.5rem)",
            letterSpacing: "-0.04em",
          }}
        >
          Submeter Projeto
        </h1>
        <p className="text-lg" style={{ color: BRAND.green, fontWeight: 500 }}>
          Envie seu pitch deck e mostre seu projeto pra gente.
        </p>
      </header>

      {/* Form */}
      <section id="submit" className="max-w-3xl mx-auto px-6 space-y-8">
        {/* 01 — Projeto */}
        <FormSection title="01 — Projeto">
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
            placeholder="Descreva em poucas palavras o que vocês fazem, o problema que resolvem e quem é o público."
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
        <FormSection title="02 — Contato">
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

        {/* 03 — Arquivos */}
        <FormSection title="03 — Pitch Deck e Anexos">
          <div data-error={!!errors.files}>
            <label
              className="block mb-2 text-sm"
              style={{ color: BRAND.green, fontWeight: 600 }}
            >
              Arquivos (até {MAX_FILES})
            </label>
            <p
              className="mb-3 text-xs"
              style={{ color: BRAND.green, opacity: 0.7 }}
            >
              Anexe seu pitch deck + até 4 documentos extras (one-pager, modelo
              financeiro, screenshots, etc.). Máx {MAX_FILE_MB}MB por arquivo,{" "}
              {MAX_TOTAL_MB}MB no total.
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
                backgroundColor: "rgba(31, 77, 46, 0.04)",
                border: `2px dashed ${BRAND.green}`,
              }}
            >
              <Upload
                size={32}
                style={{ color: BRAND.green, margin: "0 auto 12px" }}
              />
              <div style={{ color: BRAND.green, fontWeight: 600 }}>
                Clique para selecionar ou arraste seus arquivos
              </div>
              <div
                className="text-xs mt-1"
                style={{ color: BRAND.green, opacity: 0.6 }}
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
                style={{ color: "#B7361E", fontWeight: 500 }}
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
                    style={{ backgroundColor: BRAND.green, color: BRAND.cream }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText size={18} style={{ color: BRAND.yellow }} />
                      <div className="min-w-0">
                        <div
                          className="truncate text-sm"
                          style={{ fontWeight: 500 }}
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
                      className="ml-3 p-1 rounded-full hover:bg-black/20 transition-colors"
                      aria-label="Remover arquivo"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <div
                  className="text-xs mt-2"
                  style={{ color: BRAND.green, opacity: 0.7 }}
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
            icon={<Video size={16} style={{ color: BRAND.green }} />}
          />
        </FormSection>

        {/* Submit */}
        <div className="pt-4">
          <button
            onClick={handleSubmit}
            disabled={status === "uploading"}
            className="w-full rounded-full py-5 px-8 flex items-center justify-center gap-3 transition-colors disabled:opacity-60"
            style={{
              backgroundColor: BRAND.yellow,
              color: BRAND.textDark,
              fontWeight: 700,
              fontSize: "1.1rem",
            }}
            onMouseEnter={(e) => {
              if (status !== "uploading")
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  BRAND.yellowHover;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                BRAND.yellow;
            }}
          >
            {status === "uploading" ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                Enviar projeto <ArrowRight size={20} />
              </>
            )}
          </button>

          {status === "error" && (
            <div
              className="mt-4 rounded-xl px-4 py-3 text-sm"
              style={{
                backgroundColor: "#FFE5E0",
                color: "#B7361E",
                fontWeight: 500,
              }}
            >
              Ops, deu erro: {errorMsg}. Tenta de novo ou fala com{" "}
              <a
                href="https://t.me/cigarrosnft"
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "underline" }}
              >
                @cigarrosnft
              </a>
              .
            </div>
          )}

          <p
            className="mt-4 text-xs text-center"
            style={{ color: BRAND.green, opacity: 0.6 }}
          >
            Ao enviar, você concorda em compartilhar essas informações com a
            equipe do Superteam Brasil.
          </p>
        </div>
      </section>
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
      className="rounded-3xl p-7 md:p-9 space-y-5"
      style={{
        backgroundColor: "rgba(255,255,255,0.4)",
        border: `1px solid ${BRAND.border}`,
      }}
    >
      <div
        className="text-xs tracking-wider mb-2"
        style={{ color: BRAND.green, fontWeight: 700, letterSpacing: "0.1em" }}
      >
        {title.toUpperCase()}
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
        style={{ color: BRAND.green, fontWeight: 600 }}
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
            backgroundColor: BRAND.cream,
            color: BRAND.textDark,
            border: `1.5px solid ${error ? "#B7361E" : BRAND.border}`,
            padding: icon ? "14px 16px 14px 42px" : "14px 16px",
            fontFamily: "inherit",
          }}
          onFocus={(e) =>
            (e.target.style.borderColor = error ? "#B7361E" : BRAND.green)
          }
          onBlur={(e) =>
            (e.target.style.borderColor = error ? "#B7361E" : BRAND.border)
          }
        />
      </div>
      {hint && !error && (
        <div
          className="mt-1 text-xs"
          style={{ color: BRAND.green, opacity: 0.6 }}
        >
          {hint}
        </div>
      )}
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: "#B7361E", fontWeight: 500 }}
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
        style={{ color: BRAND.green, fontWeight: 600 }}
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
          backgroundColor: BRAND.cream,
          color: BRAND.textDark,
          border: `1.5px solid ${error ? "#B7361E" : BRAND.border}`,
          padding: "14px 16px",
          fontFamily: "inherit",
        }}
        onFocus={(e) =>
          (e.target.style.borderColor = error ? "#B7361E" : BRAND.green)
        }
        onBlur={(e) =>
          (e.target.style.borderColor = error ? "#B7361E" : BRAND.border)
        }
      />
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: "#B7361E", fontWeight: 500 }}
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
        style={{ color: BRAND.green, fontWeight: 600 }}
      >
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl outline-none transition-colors text-base appearance-none cursor-pointer"
        style={{
          backgroundColor: BRAND.cream,
          color: BRAND.textDark,
          border: `1.5px solid ${error ? "#B7361E" : BRAND.border}`,
          padding: "14px 40px 14px 16px",
          fontFamily: "inherit",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%231F4D2E' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 16px center",
        }}
        onFocus={(e) =>
          (e.target.style.borderColor = error ? "#B7361E" : BRAND.green)
        }
        onBlur={(e) =>
          (e.target.style.borderColor = error ? "#B7361E" : BRAND.border)
        }
      >
        <option value="">Selecione...</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {error && (
        <div
          className="mt-1 text-xs"
          style={{ color: "#B7361E", fontWeight: 500 }}
        >
          {error}
        </div>
      )}
    </div>
  );
}
