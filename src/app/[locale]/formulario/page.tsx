"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  m,
  AnimatePresence,
  LazyMotion,
  domMax,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { Link } from "@/i18n/navigation";

const EASE = [0.22, 1, 0.36, 1] as const;

const STEP_MOTION = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -48 }),
};

const videoStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

function FormPageShell({
  children,
  scrollRef,
  footer,
}: {
  children: React.ReactNode;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  footer?: React.ReactNode;
}) {
  const desktopRef = useRef<HTMLVideoElement>(null);
  const mobileRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  useEffect(() => {
    const playVisible = () => {
      const isMobile = window.innerWidth < 768;
      [
        { ref: mobileRef, show: isMobile },
        { ref: desktopRef, show: !isMobile },
      ].forEach(({ ref, show }) => {
        if (!ref.current) return;
        if (show) {
          ref.current.preload = "auto";
          ref.current.style.display = "block";
          ref.current.play().catch(() => {});
        } else {
          ref.current.pause();
          ref.current.style.display = "none";
          ref.current.preload = "none";
        }
      });
    };
    playVisible();
    window.addEventListener("resize", playVisible, { passive: true });
    return () => window.removeEventListener("resize", playVisible);
  }, []);

  return (
    <div className="relative h-dvh overflow-hidden bg-warm-dark">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <video ref={desktopRef} loop muted playsInline preload="none" aria-hidden="true" style={videoStyle}>
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
        <video ref={mobileRef} loop muted playsInline preload="none" aria-hidden="true" style={videoStyle}>
          <source src="/videos/hero-bg-mobile.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 form-shell-vignette" />
      </div>
      <div
        ref={scrollRef}
        className="relative z-10 h-dvh overflow-y-auto overscroll-contain px-3 sm:px-4 pt-3 pb-4"
      >
        {children}
      </div>
      {footer}
    </div>
  );
}

function resolveFormSource(searchParams: { get(name: string): string | null }) {
  const utmSource = searchParams.get("utm_source");
  const facebookUtm = utmSource === "facebook" || utmSource === "fb" || utmSource === "meta";
  const source =
    utmSource === "instagram" || utmSource === "whatsapp"
      ? utmSource
      : facebookUtm || searchParams.get("fbclid")
        ? "facebook"
        : null;

  if (source) {
    try {
      sessionStorage.setItem("form-source", source);
    } catch {
      /* ignore quota / private mode */
    }
    return source;
  }

  try {
    const stored = sessionStorage.getItem("form-source");
    if (stored === "instagram" || stored === "whatsapp" || stored === "facebook") return stored;
  } catch {
    /* ignore quota / private mode */
  }

  return "web";
}

const FOOD_KEY_TO_ES: Record<string, string> = {
  pollo: "Pollo", pavo: "Pavo", ternera: "Ternera", cerdo: "Cerdo", cordero: "Cordero",
  conejo: "Conejo", jamon: "Jamón", lomo: "Lomo", solomillo: "Solomillo", higado: "Hígado",
  salmon: "Salmón", atun: "Atún", merluza: "Merluza", bacalao: "Bacalao", lubina: "Lubina",
  dorada: "Dorada", sardinas: "Sardinas", gambas: "Gambas", langostinos: "Langostinos",
  mejillones: "Mejillones", pulpo: "Pulpo", calamares: "Calamares", brocoli: "Brócoli",
  espinacas: "Espinacas", calabacin: "Calabacín", pimiento: "Pimiento", tomate: "Tomate",
  lechuga: "Lechuga", cebolla: "Cebolla", zanahoria: "Zanahoria", judias_verdes: "Judías verdes",
  berenjena: "Berenjena", coliflor: "Coliflor", esparragos: "Espárragos", champinones: "Champiñones",
  alcachofa: "Alcachofa", pepino: "Pepino", platano: "Plátano", manzana: "Manzana", fresas: "Fresas",
  naranja: "Naranja", mandarina: "Mandarina", uvas: "Uvas", sandia: "Sandía", melon: "Melón",
  pina: "Piña", kiwi: "Kiwi", pera: "Pera", melocoton: "Melocotón", mango: "Mango",
  arandanos: "Arándanos", arroz: "Arroz", pasta: "Pasta", pan: "Pan", huevos: "Huevos",
  avena: "Avena", patata: "Patata", boniato: "Boniato", legumbres: "Legumbres", quinoa: "Quinoa",
  frutos_secos: "Frutos secos", yogur: "Yogur", queso: "Queso", leche: "Leche",
  aceite_oliva: "Aceite de oliva", aguacate: "Aguacate", tofu: "Tofu",
};

const REQUIRED_FIELDS = [
  "name", "email", "phone", "age", "height", "weight",
  "comidasYHorarios", "diaTipo", "diasEntrenoActual", "diasEntrenoCompromiso",
  "mejoraRendimiento", "mejoraEstetica",
] as const;

const SECTION_NAV = [
  { id: "sec-about", navKey: "navAbout" },
  { id: "sec-health", navKey: "navHealth" },
  { id: "sec-food", navKey: "navFood" },
  { id: "sec-train", navKey: "navTrain" },
  { id: "sec-goals", navKey: "navGoals" },
  { id: "sec-extra", navKey: "navExtra" },
] as const;

const STEP_REQUIRED_IDS = [
  ["f-name", "f-email", "f-phone", "f-age", "f-height", "f-weight"],
  [],
  ["f-comidas", "f-diaTipo"],
  ["f-diasActual", "f-diasCompromiso"],
  ["f-rendimiento", "f-estetica"],
  [],
] as const;

const REQUIRED_FIELD_STEP: Record<string, number> = {
  "f-name": 0, "f-email": 0, "f-phone": 0, "f-age": 0, "f-height": 0, "f-weight": 0,
  "f-comidas": 2, "f-diaTipo": 2,
  "f-diasActual": 3, "f-diasCompromiso": 3,
  "f-rendimiento": 4, "f-estetica": 4,
};

const REQUIRED_VALUE_KEY: Record<string, string> = {
  "f-name": "name",
  "f-email": "email",
  "f-phone": "phone",
  "f-age": "age",
  "f-height": "height",
  "f-weight": "weight",
  "f-comidas": "comidasYHorarios",
  "f-diaTipo": "diaTipo",
  "f-diasActual": "diasEntrenoActual",
  "f-diasCompromiso": "diasEntrenoCompromiso",
  "f-rendimiento": "mejoraRendimiento",
  "f-estetica": "mejoraEstetica",
};

function firstInvalidId(ids: readonly string[], values: Record<string, string>) {
  for (const id of ids) {
    const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
    if (el) {
      if (!el.checkValidity()) return id;
      continue;
    }
    const value = (values[REQUIRED_VALUE_KEY[id]] ?? "").trim();
    if (!value) return id;
    if (id === "f-email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return id;
  }
  return null;
}

const fieldClass =
  "w-full min-h-12 px-4 py-3 rounded-2xl bg-white border border-warm-gray-200 text-warm-dark text-base placeholder:text-warm-gray-400 shadow-[0_1px_0_rgba(61,44,44,0.03)] transition-[border-color,box-shadow,background-color] duration-200 focus:outline-none focus-visible:border-rosa-500 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-rosa-400/30 focus-visible:shadow-[0_0_0_5px_rgba(212,144,143,0.12)]";

const fieldFilledClass = "border-rosa-200 bg-rosa-50/50";

function FormularioContent() {
  const t = useTranslations("Formulario");
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const prefillName = searchParams.get("name") || "";
  const prefillEmail = searchParams.get("email") || "";
  const prefillPhone = searchParams.get("phone") || "";
  const prefillService = searchParams.get("service") || "";

  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: prefillName,
    email: prefillEmail,
    phone: prefillPhone,
    service: prefillService,
    age: "",
    height: "",
    weight: "",
    goalWeight: "",
    enfermedadesInfancia: "",
    lesiones: "",
    cirugias: "",
    diabetes: "",
    hipertension: "",
    corazon: "",
    hipotiroidismo: "",
    colesterolTrigliceridos: "",
    digestivo: "",
    medicamentos: "",
    fumaOBebe: "",
    descanso: "",
    comidasYHorarios: "",
    apetito: "",
    momentoApetito: "",
    diaTipo: "",
    alergiasAlimentarias: "",
    suplementacion: "",
    suplementacionInteres: "",
    dietaAnteriorBase: "",
    dietaAnteriorTiempo: "",
    dietaAnteriorDuracion: "",
    dietaAnteriorObservaciones: "",
    diasEntrenoActual: "",
    diasEntrenoCompromiso: "",
    horaEntreno: "",
    duracionSesion: "",
    casaOGimnasio: "",
    materialCasa: "",
    mejoraRendimiento: "",
    mejoraEstetica: "",
    extra: "",
  });

  const [foodSelections, setFoodSelections] = useState<Record<string, "liked" | "disliked">>({});

  const toggleFood = (food: string) => {
    if (!hasTrackedStart.current) {
      hasTrackedStart.current = true;
      posthog.capture("form_started", { source: resolveFormSource(searchParams) });
    }
    setFoodSelections((prev) => {
      const current = prev[food];
      const next = { ...prev };
      if (!current) next[food] = "liked";
      else if (current === "liked") next[food] = "disliked";
      else delete next[food];
      return next;
    });
  };

  const hasTrackedStart = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [onIntro, setOnIntro] = useState(true);
  const [direction, setDirection] = useState(1);
  const [showSteps, setShowSteps] = useState(false);
  const onIntroRef = useRef(true);
  const pendingInvalidId = useRef<string | null>(null);
  onIntroRef.current = onIntro;
  const lastStep = SECTION_NAV.length - 1;
  const activeSection = SECTION_NAV[stepIndex].id;

  useEffect(() => {
    if (!pendingInvalidId.current) return;
    const id = pendingInvalidId.current;
    const timer = window.setTimeout(() => {
      pendingInvalidId.current = null;
      const el = document.getElementById(id) as HTMLInputElement | null;
      el?.focus();
      el?.reportValidity();
    }, reduceMotion ? 0 : 400);
    return () => window.clearTimeout(timer);
  }, [stepIndex, reduceMotion]);

  useEffect(() => {
    if (onIntro) {
      setShowSteps(false);
      return;
    }
    if (reduceMotion) setShowSteps(true);
  }, [onIntro, reduceMotion]);

  const filledRequired = REQUIRED_FIELDS.filter((key) => form[key].trim()).length;
  const progressPct = Math.round((filledRequired / REQUIRED_FIELDS.length) * 100);

  const scrollFormTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const goToStep = (index: number) => {
    const next = Math.max(0, Math.min(lastStep, index));
    setDirection(next >= stepIndex ? 1 : -1);
    setOnIntro(false);
    setStepIndex(next);
    scrollFormTop();
  };

  const goBack = () => {
    setDirection(-1);
    if (stepIndex === 0) {
      setShowSteps(false);
      setOnIntro(true);
      scrollFormTop();
      return;
    }
    goToStep(stepIndex - 1);
  };

  const goNext = () => {
    setDirection(1);
    if (onIntro) {
      setOnIntro(false);
      scrollFormTop();
      return;
    }
    const invalidId = firstInvalidId(STEP_REQUIRED_IDS[stepIndex], form);
    if (invalidId) {
      document.getElementById(invalidId)?.focus();
      (document.getElementById(invalidId) as HTMLInputElement | null)?.reportValidity();
      return;
    }
    goToStep(stepIndex + 1);
  };

  const goToSection = (id: string) => {
    const index = SECTION_NAV.findIndex((item) => item.id === id);
    if (index >= 0) goToStep(index);
  };

  const update = (field: string, value: string) => {
    if (!hasTrackedStart.current) {
      hasTrackedStart.current = true;
      posthog.capture("form_started", { source: resolveFormSource(searchParams) });
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onIntro || stepIndex < lastStep) {
      goNext();
      return;
    }
    const requiredIds = STEP_REQUIRED_IDS.flat();
    const invalidId = firstInvalidId(requiredIds, form);
    if (invalidId) {
      const target = REQUIRED_FIELD_STEP[invalidId] ?? 0;
      if (target === stepIndex) {
        const el = document.getElementById(invalidId) as HTMLInputElement | null;
        el?.focus();
        el?.reportValidity();
      } else {
        pendingInvalidId.current = invalidId;
        setOnIntro(false);
        goToStep(target);
      }
      return;
    }
    const privacy = document.getElementById("f-privacy") as HTMLInputElement | null;
    if (privacy && !privacy.checkValidity()) {
      privacy.reportValidity();
      return;
    }
    setIsSending(true);
    setError(null);
    try {
      const res = await fetch("/api/intake-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          formSource: resolveFormSource(searchParams),
          alimentosPreferidos: Object.entries(foodSelections)
            .filter(([, v]) => v === "liked")
            .map(([k]) => FOOD_KEY_TO_ES[k] || k)
            .join(", "),
          alimentosNoGustan: Object.entries(foodSelections)
            .filter(([, v]) => v === "disliked")
            .map(([k]) => FOOD_KEY_TO_ES[k] || k)
            .join(", "),
          alimentosNeutros: Object.keys(FOOD_KEY_TO_ES)
            .filter((key) => !foodSelections[key])
            .map((key) => FOOD_KEY_TO_ES[key] || key)
            .join(", "),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setIsSent(true);
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorDefault"));
    } finally {
      setIsSending(false);
    }
  };

  const f = (key: string) => ({ key, label: t(`food_${key}`) });
  const FOOD_CATEGORIES: { name: string; emoji: string; items: { key: string; label: string }[] }[] = [
    { name: t("foodCatCarnes"), emoji: "🥩", items: ["pollo","pavo","ternera","cerdo","cordero","conejo","jamon","lomo","solomillo","higado"].map(f) },
    { name: t("foodCatPescados"), emoji: "🐟", items: ["salmon","atun","merluza","bacalao","lubina","dorada","sardinas","gambas","langostinos","mejillones","pulpo","calamares"].map(f) },
    { name: t("foodCatVerduras"), emoji: "🥦", items: ["brocoli","espinacas","calabacin","pimiento","tomate","lechuga","cebolla","zanahoria","judias_verdes","berenjena","coliflor","esparragos","champinones","alcachofa","pepino"].map(f) },
    { name: t("foodCatFrutas"), emoji: "🍎", items: ["platano","manzana","fresas","naranja","mandarina","uvas","sandia","melon","pina","kiwi","pera","melocoton","mango","arandanos"].map(f) },
    { name: t("foodCatOtros"), emoji: "🍳", items: ["arroz","pasta","pan","huevos","avena","patata","boniato","legumbres","quinoa","frutos_secos","yogur","queso","leche","aceite_oliva","aguacate","tofu"].map(f) },
  ];

  if (isSent) {
    return (
      <FormPageShell scrollRef={scrollRef}>
      <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }} className="min-h-full flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg text-center px-6 py-10 rounded-[28px] form-glass shadow-[0_24px_60px_rgba(61,44,44,0.18)] border border-white/80">
          <m.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }} className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-rosa-200 to-rosa-500 flex items-center justify-center shadow-[0_10px_24px_rgba(192,113,112,0.28)]">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </m.div>
          <p className="font-[family-name:var(--font-allison)] text-[2.4rem] leading-none text-rosa-400 mb-3">Sandra Lorden</p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-3xl sm:text-4xl font-light italic text-warm-dark mb-4">
            {t("successTitle", { name: form.name })}
          </h1>
          <p className="text-warm-gray-500 leading-relaxed mb-2">
            {t("successDesc1")}
          </p>
          <p className="text-warm-gray-500 leading-relaxed mb-8">
            {t("successDesc2WhatsApp")}
          </p>
          <div className="inline-flex items-center gap-2 px-5 py-3 bg-[#25D366]/10 text-[#1F8A45] rounded-full text-sm font-medium">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            {t("successBadge")}
          </div>
          <p className="mt-6 text-xs text-warm-gray-400">{t("successFooter")}</p>
        </div>
      </m.div>
      </FormPageShell>
    );
  }

  const aboutDone = ["name", "email", "phone", "age", "height", "weight"].every((key) => form[key as keyof typeof form].trim());
  const foodDone = Boolean(form.comidasYHorarios.trim() && form.diaTipo.trim());
  const trainDone = Boolean(form.diasEntrenoActual.trim() && form.diasEntrenoCompromiso.trim());
  const goalsDone = Boolean(form.mejoraRendimiento.trim() && form.mejoraEstetica.trim());
  const requiredComplete = filledRequired === REQUIRED_FIELDS.length;
  const stepComplete = [aboutDone, stepIndex >= 1, foodDone, trainDone, goalsDone, stepIndex >= 5];

  return (
    <FormPageShell
      scrollRef={scrollRef}
      footer={
      <m.div
        id="sec-send"
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35, ease: EASE }}
        className="fixed inset-x-0 bottom-0 z-30 px-3 sm:px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 pointer-events-none"
      >
        <div className="pointer-events-auto max-w-4xl mx-auto rounded-[22px] form-glass border border-white/80 shadow-[0_-8px_32px_rgba(61,44,44,0.16)] p-2 sm:p-3">
          {onIntro ? (
            <m.button
              type="button"
              onClick={goNext}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              className="w-full min-h-11 py-3 px-5 bg-rosa-400 text-white rounded-full font-bold text-sm shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-colors duration-300 hover:bg-rosa-500 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rosa-500 focus-visible:ring-offset-2 cursor-pointer"
            >
              {t("stepNext")}
            </m.button>
          ) : stepIndex < lastStep ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={goBack}
                className="min-h-11 px-5 rounded-full border border-warm-gray-200 bg-white text-sm font-medium text-warm-dark transition-colors duration-200 hover:border-marron-400 cursor-pointer"
              >
                {t("stepBack")}
              </button>
              <m.button
                type="button"
                onClick={goNext}
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                className="flex-1 min-h-11 py-3 px-5 bg-rosa-400 text-white rounded-full font-bold text-sm shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-colors duration-300 hover:bg-rosa-500 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rosa-500 focus-visible:ring-offset-2 cursor-pointer"
              >
                {t("stepNext")}
              </m.button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-center gap-2">
                <button
                  type="button"
                  onClick={goBack}
                  className="col-start-1 row-start-1 min-h-11 px-5 rounded-full border border-warm-gray-200 bg-white text-sm font-medium text-warm-dark transition-colors duration-200 hover:border-marron-400 cursor-pointer"
                >
                  {t("stepBack")}
                </button>
                <label htmlFor="f-privacy" className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 flex items-center gap-2.5 cursor-pointer text-left min-h-11">
                  <input id="f-privacy" form="formulario-inicio" type="checkbox" required className="w-5 h-5 shrink-0 rounded border-marron-400 accent-rosa-500 cursor-pointer" />
                  <span className="text-xs sm:text-sm text-warm-gray-500 leading-snug">
                    {t("privacyCheck")}
                    <Link href="/privacidad" target="_blank" className="text-rosa-500 underline underline-offset-2 hover:text-rosa-400">{t("privacyLink")}</Link>
                  </span>
                </label>
                <m.button
                  type="button"
                  disabled={isSending || !requiredComplete}
                  onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
                  whileHover={reduceMotion || isSending || !requiredComplete ? undefined : { y: -2 }}
                  whileTap={reduceMotion || isSending || !requiredComplete ? undefined : { scale: 0.98 }}
                  className="col-start-2 row-start-1 sm:col-start-3 min-h-11 py-3 px-5 bg-rosa-400 text-white rounded-full font-bold text-sm shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] transition-colors duration-300 hover:bg-rosa-500 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rosa-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-rosa-400 disabled:hover:shadow-[0_12px_28px_-14px_rgba(184,92,122,0.95)] cursor-pointer"
                >
                  {isSending ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                      {t("submitSending")}
                    </span>
                  ) : t("submitButton")}
                </m.button>
              </div>
              <p className="mt-1.5 hidden [@media(min-height:720px)]:block text-center text-[11px] text-warm-gray-400">{t("submitNote")}</p>
            </>
          )}
        </div>
      </m.div>
      }
    >
      <a href="#formulario-inicio" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-warm-dark">
        {t("skipToForm")}
      </a>
      <div className="max-w-4xl mx-auto pb-40 overflow-x-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
        {onIntro ? (
          <m.div
            key="intro"
            custom={direction}
            variants={reduceMotion ? undefined : STEP_MOTION}
            initial={reduceMotion ? false : "enter"}
            animate="center"
            exit={reduceMotion ? undefined : "exit"}
            transition={{ duration: 0.38, ease: EASE }}
          >
            <m.div
              initial={false}
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
              }}
              className="text-center mb-3 rounded-[28px] form-glass px-4 py-3.5 sm:px-7 sm:py-5 shadow-[0_18px_40px_rgba(61,44,44,0.12)] border border-white/80 [@media(max-height:700px)]:mb-2 [@media(max-height:700px)]:py-3"
            >
              <m.p variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }} className="font-[family-name:var(--font-allison)] text-[2.15rem] sm:text-[2.7rem] leading-none text-rosa-400 [@media(max-height:700px)]:text-[1.85rem]">
                Sandra Lorden
              </m.p>
              <m.p variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }} className="mt-1 flex items-center gap-3 sm:gap-4 text-[0.48rem] sm:text-[0.52rem] tracking-[0.16em] uppercase text-rosa-500 font-medium">
                <span className="h-px flex-1 bg-rosa-200" aria-hidden="true" />
                <span className="shrink-0 rounded-full bg-rosa-100 px-2 py-0.5 sm:px-2.5 sm:py-1">{t("brandSubtitle")}</span>
                <span className="h-px flex-1 bg-rosa-200" aria-hidden="true" />
              </m.p>
              <m.h1 variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }} className="mt-4 font-[family-name:var(--font-cormorant)] text-[1.45rem] sm:text-3xl font-light italic text-warm-dark mb-3 leading-tight">
                {t("pageTitle")}
              </m.h1>
              <m.p variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } }} className="text-warm-gray-500 text-sm max-w-lg mx-auto leading-relaxed px-1 max-sm:hidden [@media(max-height:700px)]:hidden">
                {t("pageSubtitle")}
              </m.p>
              <m.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } } }} className="mt-2.5 flex flex-wrap items-center justify-center gap-2 [@media(max-height:700px)]:mt-2">
                <span className="inline-flex items-center rounded-full bg-rosa-100 px-3 py-1 text-[11px] font-medium text-rosa-500">{t("timeEstimate")}</span>
                <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-[11px] text-warm-gray-500 border border-warm-gray-100 max-sm:hidden">{t("requiredHint")}</span>
              </m.div>
            </m.div>
            <div hidden>
              <video
                id="form-intro-video"
                className="w-full rounded-[28px] bg-warm-dark"
                controls
                playsInline
                preload="none"
                aria-hidden="true"
              >
                <source src="/videos/form-intro.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="rounded-[28px] form-glass border border-white/80 shadow-[0_16px_36px_rgba(61,44,44,0.10)] px-5 py-6 sm:px-8 sm:py-8 text-center">
              <p className="font-[family-name:var(--font-cormorant)] text-[1.7rem] sm:text-[2.15rem] font-light italic text-warm-dark leading-tight">
                {t("introHello")}
              </p>
              <p className="mt-3 text-sm sm:text-base text-warm-gray-500 leading-relaxed max-w-2xl mx-auto">
                {t("introBody")}
              </p>
              <ul className="mt-5 space-y-2.5 text-left max-w-xl mx-auto">
                {[t("introPoint1"), t("introPoint2"), t("introPoint3")].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-warm-dark leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rosa-400" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </m.div>
        ) : (
          <m.div
            key="form-progress"
            custom={direction}
            variants={reduceMotion ? undefined : STEP_MOTION}
            initial={reduceMotion ? false : "enter"}
            animate="center"
            exit={reduceMotion ? undefined : "exit"}
            transition={{ duration: 0.38, ease: EASE }}
            onAnimationComplete={() => {
              if (!onIntroRef.current) setShowSteps(true);
            }}
          >
            <h1 className="sr-only">{t("pageTitle")}</h1>
            <div className="sticky top-0 z-20 -mx-3 sm:-mx-4 px-3 sm:px-4 py-1.5 mb-3">
              <div className="rounded-[28px] form-glass border border-white/80 shadow-[0_10px_28px_rgba(61,44,44,0.12)] px-4 py-3.5 sm:px-5 sm:py-4 [@media(max-height:700px)]:px-3.5 [@media(max-height:700px)]:py-3">
                <p className="text-center font-[family-name:var(--font-allison)] text-[1.85rem] sm:text-[2.15rem] leading-none text-rosa-400 [@media(max-height:700px)]:text-[1.65rem]">
                  Sandra Lorden
                </p>
                <p className="mt-1 flex items-center gap-3 sm:gap-4 text-[0.48rem] sm:text-[0.52rem] tracking-[0.16em] uppercase text-rosa-500 font-medium">
                  <span className="h-px flex-1 bg-rosa-200" aria-hidden="true" />
                  <span className="shrink-0 rounded-full bg-rosa-100 px-2 py-0.5 sm:px-2.5 sm:py-1">{t("brandSubtitle")}</span>
                  <span className="h-px flex-1 bg-rosa-200" aria-hidden="true" />
                </p>
                <div className="mt-4 flex items-center gap-3 mb-2.5">
                  <div className="max-sm:hidden [@media(max-height:700px)]:hidden">
                    <ProgressRing pct={progressPct} reduceMotion={Boolean(reduceMotion)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-marron-500">{t("stepOf", { current: stepIndex + 1, total: SECTION_NAV.length })}</p>
                      <p className="text-xs text-warm-gray-500">{t("progressRequired", { done: filledRequired, total: REQUIRED_FIELDS.length })}</p>
                    </div>
                    <div className="h-1.5 rounded-full bg-warm-gray-100 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct} aria-label={t("progressLabel")}>
                      <ProgressFill pct={progressPct} reduceMotion={Boolean(reduceMotion)} />
                    </div>
                  </div>
                </div>
                <nav className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={t("progressLabel")}>
                  {SECTION_NAV.map((item, index) => {
                    const current = activeSection === item.id;
                    const complete = stepComplete[index];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goToSection(item.id)}
                        aria-current={current ? "true" : undefined}
                        className={`relative shrink-0 min-h-9 px-3 rounded-full text-xs font-medium transition-colors duration-200 cursor-pointer ${
                          current
                            ? "text-white"
                            : complete
                              ? "bg-[#E7F4EA] text-[#2F7A45] border border-[#C9E4D0] hover:border-[#9FCFAB]"
                              : "bg-white text-warm-gray-500 border border-warm-gray-200 hover:border-marron-400 hover:text-warm-dark"
                        }`}
                      >
                        {current ? (
                          <m.span
                            layoutId={reduceMotion ? undefined : "form-active-chip"}
                            className="absolute inset-0 rounded-full bg-warm-dark"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          />
                        ) : null}
                        <span className="relative z-10 inline-flex items-center gap-1">
                          {complete ? (
                            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.6} aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                          ) : null}
                          {t(item.navKey)}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </m.div>
        )}
        </AnimatePresence>

        <m.form
          id="formulario-inicio"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
          onSubmit={handleSubmit}
          hidden={!showSteps}
          className="space-y-4 sm:space-y-5"
        >

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          {!onIntro && stepIndex === 0 ? (
          <FormSection key="sec-about" id="sec-about" step="01" title={t("sectionAbout")} hint={t("sectionAboutHint")} complete={aboutDone} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-end">
              <InputField id="f-name" label={t("labelName")} value={form.name} onChange={(v) => update("name", v)} required autoComplete="name" />
              <InputField id="f-email" label={t("labelEmail")} type="email" value={form.email} onChange={(v) => update("email", v)} required autoComplete="email" />
              <InputField id="f-phone" label={t("labelPhone")} type="tel" value={form.phone} onChange={(v) => update("phone", v)} placeholder={t("placeholderPhone")} required autoComplete="tel" inputMode="tel" />
              <SelectField id="f-service" label={t("labelService")} value={form.service} onChange={(v) => update("service", v)} options={[t("servicePresencial"), t("serviceOnline"), t("serviceNutricion"), t("servicePack")]} t={t} />
              <InputField id="f-age" label={t("labelAge")} type="number" value={form.age} onChange={(v) => update("age", v)} placeholder={t("placeholderAge")} required inputMode="numeric" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <InputField id="f-height" label={t("labelHeight")} type="number" value={form.height} onChange={(v) => update("height", v)} placeholder={t("placeholderHeight")} required inputMode="numeric" />
              <InputField id="f-weight" label={t("labelWeight")} type="number" value={form.weight} onChange={(v) => update("weight", v)} placeholder={t("placeholderWeight")} required inputMode="decimal" />
              <InputField id="f-goalWeight" label={t("labelGoalWeight")} type="number" value={form.goalWeight} onChange={(v) => update("goalWeight", v)} placeholder={t("placeholderGoalWeight")} inputMode="decimal" />
            </div>
          </FormSection>
          ) : !onIntro && stepIndex === 1 ? (
          <FormSection key="sec-health" id="sec-health" step="02" title={t("sectionHealth")} hint={t("sectionHealthHint")} optionalLabel={t("optionalLabel")} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <div className="space-y-4">
              <TextareaField id="f-enfermedades" label={t("labelEnfermedades")} value={form.enfermedadesInfancia} onChange={(v) => update("enfermedadesInfancia", v)} placeholder={t("placeholderEnfermedades")} />
              <TextareaField id="f-lesiones" label={t("labelLesiones")} value={form.lesiones} onChange={(v) => update("lesiones", v)} placeholder={t("placeholderLesiones")} />
              <TextareaField id="f-cirugias" label={t("labelCirugias")} value={form.cirugias} onChange={(v) => update("cirugias", v)} placeholder={t("placeholderCirugias")} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-end">
                <SelectField id="f-diabetes" label={t("labelDiabetes")} value={form.diabetes} onChange={(v) => update("diabetes", v)} options={[t("optNo"), t("optDiabetes1"), t("optDiabetes2")]} t={t} />
                <SelectField id="f-hipertension" label={t("labelHipertension")} value={form.hipertension} onChange={(v) => update("hipertension", v)} options={[t("optNo"), t("optSi")]} t={t} />
              </div>
              <TextareaField id="f-corazon" label={t("labelCorazon")} value={form.corazon} onChange={(v) => update("corazon", v)} placeholder={t("placeholderCorazon")} rows={2} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-end">
                <SelectField id="f-hipotiroidismo" label={t("labelHipotiroidismo")} value={form.hipotiroidismo} onChange={(v) => update("hipotiroidismo", v)} options={[t("optNo"), t("optSi")]} t={t} />
                <SelectField id="f-colesterol" label={t("labelColesterol")} value={form.colesterolTrigliceridos} onChange={(v) => update("colesterolTrigliceridos", v)} options={[t("optNo"), t("optColesterol"), t("optTrigliceridos"), t("optAmbos")]} t={t} />
              </div>
              <SelectField id="f-digestivo" label={t("labelDigestivo")} value={form.digestivo} onChange={(v) => update("digestivo", v)} options={[t("optNo"), t("optEstrenimiento"), t("optColon"), t("optDoloresDigestivos"), t("optVarios")]} t={t} />
              <TextareaField id="f-medicamentos" label={t("labelMedicamentos")} value={form.medicamentos} onChange={(v) => update("medicamentos", v)} placeholder={t("placeholderMedicamentos")} rows={2} />
              <TextareaField id="f-fumaOBebe" label={t("labelFumaOBebe")} value={form.fumaOBebe} onChange={(v) => update("fumaOBebe", v)} placeholder={t("placeholderFumaOBebe")} rows={2} />
              <InputField id="f-descanso" label={t("labelDescanso")} value={form.descanso} onChange={(v) => update("descanso", v)} placeholder={t("placeholderDescanso")} />
            </div>
          </FormSection>
          ) : !onIntro && stepIndex === 2 ? (
          <FormSection key="sec-food" id="sec-food" step="03" title={t("sectionNutricion")} hint={t("sectionNutricionHint")} complete={foodDone} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <div className="space-y-4">
              <TextareaField id="f-comidas" label={t("labelComidas")} value={form.comidasYHorarios} onChange={(v) => update("comidasYHorarios", v)} placeholder={t("placeholderComidas")} required />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-end">
                <SelectField id="f-apetito" label={t("labelApetito")} value={form.apetito} onChange={(v) => update("apetito", v)} options={[t("optBueno"), t("optRegular"), t("optMalo")]} t={t} />
                <InputField id="f-momentoApetito" label={t("labelMomentoApetito")} value={form.momentoApetito} onChange={(v) => update("momentoApetito", v)} placeholder={t("placeholderMomentoApetito")} />
              </div>

              <FoodSelector selections={foodSelections} onToggle={toggleFood} foodCategories={FOOD_CATEGORIES} t={t} reduceMotion={Boolean(reduceMotion)} />

              <TextareaField id="f-diaTipo" label={t("labelDiaTipo")} value={form.diaTipo} onChange={(v) => update("diaTipo", v)} placeholder={t("placeholderDiaTipo")} rows={4} required />
              <TextareaField id="f-alergias" label={t("labelAlergias")} value={form.alergiasAlimentarias} onChange={(v) => update("alergiasAlimentarias", v)} placeholder={t("placeholderAlergias")} rows={2} />
              <TextareaField id="f-suplementos" label={t("labelSuplementos")} value={form.suplementacion} onChange={(v) => update("suplementacion", v)} placeholder={t("placeholderSuplementos")} rows={2} />
              <TextareaField id="f-suplementosInteres" label={t("labelSuplementosInteres")} value={form.suplementacionInteres} onChange={(v) => update("suplementacionInteres", v)} placeholder={t("placeholderSuplementosInteres")} rows={2} />

              <div className="bg-crema rounded-2xl p-4 sm:p-5 border border-warm-gray-100">
                <p className="text-sm font-medium text-warm-dark mb-1">{t("dietaTitle")}</p>
                <p className="text-sm text-warm-gray-500 mb-4 leading-relaxed">{t("dietaNote")}</p>
                <div className="space-y-3">
                  <TextareaField id="f-dietaBase" label={t("labelDietaBase")} value={form.dietaAnteriorBase} onChange={(v) => update("dietaAnteriorBase", v)} placeholder={t("placeholderDietaBase")} rows={2} />
                  <InputField id="f-dietaTiempo" label={t("labelDietaTiempo")} value={form.dietaAnteriorTiempo} onChange={(v) => update("dietaAnteriorTiempo", v)} placeholder={t("placeholderDietaTiempo")} />
                  <InputField id="f-dietaDuracion" label={t("labelDietaDuracion")} value={form.dietaAnteriorDuracion} onChange={(v) => update("dietaAnteriorDuracion", v)} placeholder={t("placeholderDietaDuracion")} />
                  <TextareaField id="f-dietaResultado" label={t("labelDietaResultado")} value={form.dietaAnteriorObservaciones} onChange={(v) => update("dietaAnteriorObservaciones", v)} placeholder={t("placeholderDietaResultado")} rows={2} />
                </div>
              </div>
            </div>
          </FormSection>
          ) : !onIntro && stepIndex === 3 ? (
          <FormSection key="sec-train" id="sec-train" step="04" title={t("sectionEntrenamiento")} hint={t("sectionEntrenamientoHint")} complete={trainDone} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <div className="space-y-4">
              <TextareaField id="f-diasActual" label={t("labelDiasActual")} value={form.diasEntrenoActual} onChange={(v) => update("diasEntrenoActual", v)} placeholder={t("placeholderDiasActual")} required />
              <TextareaField id="f-diasCompromiso" label={t("labelDiasCompromiso")} value={form.diasEntrenoCompromiso} onChange={(v) => update("diasEntrenoCompromiso", v)} placeholder={t("placeholderDiasCompromiso")} required />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:items-end">
                <InputField id="f-horaEntreno" label={t("labelHoraEntreno")} value={form.horaEntreno} onChange={(v) => update("horaEntreno", v)} placeholder={t("placeholderHoraEntreno")} />
                <InputField id="f-duracionSesion" label={t("labelDuracionSesion")} value={form.duracionSesion} onChange={(v) => update("duracionSesion", v)} placeholder={t("placeholderDuracionSesion")} />
              </div>
              <SelectField id="f-casaGimnasio" label={t("labelCasaGimnasio")} value={form.casaOGimnasio} onChange={(v) => update("casaOGimnasio", v)} options={[t("optGimnasio"), t("optCasa"), t("optAmbos")]} t={t} />
              <TextareaField id="f-materialCasa" label={t("labelMaterialCasa")} value={form.materialCasa} onChange={(v) => update("materialCasa", v)} placeholder={t("placeholderMaterialCasa")} rows={2} />
            </div>
          </FormSection>
          ) : !onIntro && stepIndex === 4 ? (
          <FormSection key="sec-goals" id="sec-goals" step="05" title={t("sectionObjetivos")} hint={t("sectionObjetivosHint")} complete={goalsDone} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <div className="space-y-4">
              <TextareaField id="f-rendimiento" label={t("labelRendimiento")} value={form.mejoraRendimiento} onChange={(v) => update("mejoraRendimiento", v)} placeholder={t("placeholderRendimiento")} rows={3} required />
              <TextareaField id="f-estetica" label={t("labelEstetica")} value={form.mejoraEstetica} onChange={(v) => update("mejoraEstetica", v)} placeholder={t("placeholderEstetica")} rows={3} required />
            </div>
          </FormSection>
          ) : !onIntro ? (
          <FormSection key="sec-extra" id="sec-extra" step="06" title={t("sectionExtra")} hint={t("sectionExtraHint")} optionalLabel={t("optionalLabel")} direction={direction} reduceMotion={Boolean(reduceMotion)}>
            <TextareaField id="f-extra" label={t("labelExtra")} value={form.extra} onChange={(v) => update("extra", v)} placeholder={t("placeholderExtra")} rows={4} />
          </FormSection>
          ) : null}
        </AnimatePresence>

          <AnimatePresence>
            {error && (
              <m.div role="alert" aria-live="assertive" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                <span>{error}</span>
                <button type="submit" className="shrink-0 text-xs font-medium text-red-700 underline underline-offset-2 hover:text-red-900 cursor-pointer">
                  {t("retryButton")}
                </button>
              </m.div>
            )}
          </AnimatePresence>
        </m.form>
      </div>
    </FormPageShell>
  );
}

export default function FormularioPage() {
  const t = useTranslations("Formulario");
  return (
    <LazyMotion features={domMax}>
      <Suspense fallback={<FormPageShell><div className="min-h-full flex items-center justify-center"><p className="rounded-full form-glass px-4 py-2 text-warm-gray-500 shadow-sm">{t("loadingText")}</p></div></FormPageShell>}>
        <FormularioContent />
      </Suspense>
    </LazyMotion>
  );
}

/* ──────── UI Components ──────── */

function ProgressRing({ pct, reduceMotion }: { pct: number; reduceMotion: boolean }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative h-11 w-11 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
        <circle cx="22" cy="22" r={radius} fill="none" stroke="#F7F3F0" strokeWidth="3.5" />
        <m.circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#C07170"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 20 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-warm-dark">
        {pct}
      </span>
    </div>
  );
}

function ProgressFill({ pct, reduceMotion }: { pct: number; reduceMotion: boolean }) {
  const spring = useSpring(pct, { stiffness: 110, damping: 22 });
  const width = useTransform(spring, (value) => `${value}%`);

  useEffect(() => {
    spring.set(pct);
  }, [pct, spring]);

  if (reduceMotion) {
    return <div className="h-full rounded-full bg-gradient-to-r from-rosa-300 to-rosa-500" style={{ width: `${pct}%` }} />;
  }

  return (
    <m.div
      className="form-progress-shine h-full rounded-full bg-gradient-to-r from-rosa-300 to-rosa-500 shadow-[0_0_16px_rgba(192,113,112,0.35)]"
      style={{ width }}
    />
  );
}

function FormSection({
  id,
  step,
  title,
  hint,
  complete,
  optionalLabel,
  direction,
  reduceMotion,
  children,
}: {
  id: string;
  step: string;
  title: string;
  hint: string;
  complete?: boolean;
  optionalLabel?: string;
  direction: number;
  reduceMotion: boolean;
  children: React.ReactNode;
}) {
  return (
    <m.section
      id={id}
      custom={direction}
      variants={reduceMotion ? undefined : STEP_MOTION}
      initial={reduceMotion ? false : "enter"}
      animate="center"
      exit={reduceMotion ? undefined : "exit"}
      transition={{ duration: 0.38, ease: EASE }}
      className="scroll-mt-32 bg-white/96 rounded-[28px] shadow-[0_16px_36px_rgba(61,44,44,0.10)] border border-white/80 p-5 sm:p-7 md:p-8 [@media(max-height:700px)]:p-4"
    >
      <div className="flex items-start justify-between gap-3 mb-5 pb-4 border-b border-rosa-200 [@media(max-height:700px)]:mb-3 [@media(max-height:700px)]:pb-3">
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-allison)] text-[1.55rem] leading-none text-rosa-400 mb-1 [@media(max-height:700px)]:text-[1.3rem]">{step}</p>
          <h2 className="font-[family-name:var(--font-cormorant)] text-xl sm:text-2xl font-light italic text-warm-dark">{title}</h2>
          <p className="mt-1.5 text-sm text-warm-gray-500 leading-relaxed [@media(max-height:700px)]:hidden">{hint}</p>
        </div>
        <AnimatePresence mode="wait">
          {complete ? (
            <m.span
              key="done"
              initial={reduceMotion ? false : { scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="shrink-0 mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-rosa-100 text-rosa-500"
              aria-hidden="true"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
            </m.span>
          ) : optionalLabel ? (
            <m.span
              key="optional"
              initial={false}
              className="shrink-0 mt-1 rounded-full bg-crema border border-warm-gray-100 px-2.5 py-1 text-[11px] text-warm-gray-400"
            >
              {optionalLabel}
            </m.span>
          ) : null}
        </AnimatePresence>
      </div>
      {children}
    </m.section>
  );
}

function FieldLabel({ id, label, required, optionalLabel }: { id: string; label: string; required?: boolean; optionalLabel?: string }) {
  return (
    <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm font-medium text-warm-dark mb-1.5">
      <span>
        {label} {required && <span className="text-rosa-500">*</span>}
      </span>
      {!required && optionalLabel ? <span className="shrink-0 text-[11px] font-normal text-warm-gray-400">{optionalLabel}</span> : null}
    </label>
  );
}

function InputField({ label, value, onChange, type = "text", placeholder, required, id, autoComplete, inputMode }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; required?: boolean; id: string;
  autoComplete?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div>
      <FieldLabel id={id} label={label} required={required} />
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} autoComplete={autoComplete} inputMode={inputMode} aria-required={required || undefined} className={`${fieldClass} ${value.trim() ? fieldFilledClass : ""}`} />
    </div>
  );
}

function TextareaField({ label, value, onChange, placeholder, required, rows = 3, id }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; rows?: number; id: string;
}) {
  return (
    <div>
      <FieldLabel id={id} label={label} required={required} />
      <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} rows={rows} aria-required={required || undefined} className={`${fieldClass} resize-none leading-relaxed ${value.trim() ? fieldFilledClass : ""}`} />
    </div>
  );
}

function SelectField({ label, value, onChange, options, t, id }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; t: (key: string) => string; id: string;
}) {
  return (
    <div>
      <FieldLabel id={id} label={label} />
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${fieldClass} appearance-none cursor-pointer pr-11 ${value ? fieldFilledClass : ""}`}>
          <option value="">{t("selectDefault")}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-marron-500" aria-hidden="true">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
        </span>
      </div>
    </div>
  );
}

/* ──────── Food Selector ──────── */

function FoodSelector({ selections, onToggle, foodCategories, t, reduceMotion }: { 
  selections: Record<string, "liked" | "disliked">; 
  onToggle: (food: string) => void;
  foodCategories: { name: string; emoji: string; items: { key: string; label: string }[] }[];
  t: (key: string, values?: Record<string, string | number>) => string;
  reduceMotion: boolean;
}) {
  const likedCount = Object.values(selections).filter((value) => value === "liked").length;
  const dislikedCount = Object.values(selections).filter((value) => value === "disliked").length;

  return (
    <fieldset className="bg-crema rounded-2xl p-4 sm:p-5 border border-warm-gray-100">
      <legend className="text-sm font-medium text-warm-dark px-1">{t("foodTitle")}</legend>
      <p className="text-sm text-warm-gray-500 mt-2 mb-3 leading-relaxed">
        {t("foodInstruction1")}
        <span className="text-emerald-700 font-semibold">{t("foodLiked")}</span>
        {t("foodInstruction2")}
        <span className="text-red-600 font-semibold">{t("foodDisliked")}</span>
        {t("foodInstruction3")}
      </p>
      <p className="text-sm text-warm-gray-500 mb-3">{t("foodNeutral")}</p>
      <div className="flex flex-wrap gap-2 mb-4">
        <m.span layout={!reduceMotion} className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 text-xs font-medium">{t("foodLikedCount", { count: likedCount })}</m.span>
        <m.span layout={!reduceMotion} className="inline-flex items-center rounded-full bg-red-50 text-red-600 border border-red-200 px-2.5 py-1 text-xs font-medium">{t("foodDislikedCount", { count: dislikedCount })}</m.span>
      </div>
      <div className="space-y-5">
        {foodCategories.map((cat) => (
          <div key={cat.name}>
            <p className="text-xs font-semibold tracking-wide uppercase text-marron-500 mb-2.5">{cat.emoji} {cat.name}</p>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((food) => {
                const state = selections[food.key];
                return (
                  <m.button
                    key={food.key}
                    type="button"
                    onClick={() => onToggle(food.key)}
                    whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                    aria-label={`${food.label}: ${state === "liked" ? t("foodLikedSR") : state === "disliked" ? t("foodDislikedSR") : t("foodNeutralSR")}`}
                    aria-pressed={state ? true : false}
                    className={`min-h-11 px-3.5 py-2 rounded-full text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-200 cursor-pointer border focus:outline-none focus-visible:ring-2 focus-visible:ring-rosa-500 focus-visible:ring-offset-2 ${
                      state === "liked"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300 shadow-sm"
                        : state === "disliked"
                        ? "bg-red-50 text-red-600 border-red-300 shadow-sm line-through"
                        : "bg-white text-warm-gray-500 border-warm-gray-200 hover:border-marron-400 hover:text-warm-dark"
                    }`}
                  >
                    {state === "liked" && "✓ "}
                    {state === "disliked" && "✗ "}
                    {food.label}
                  </m.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
