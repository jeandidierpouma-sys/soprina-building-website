"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { METHOD_STEPS } from "@/lib/content";
import { METHOD_STEPS_EN } from "@/lib/content.en";
import { Reveal } from "@/components/motion/reveal";

// "Notre méthode" retiré du menu de navigation le 2026-12-29 (même demande
// que pour "Qui sommes-nous" : contenu déjà visible sur l'accueil). Mais
// contrairement à AboutPreview, cet aperçu montre déjà les 5 étapes en
// entier — seule la page /methode complète (ENGAGEMENTS + WHY_US + photo
// équipe) restait sans accès une fois le lien de menu retiré. Lien
// "En savoir plus" ajouté ici pour la garder joignable, même logique que
// about-preview.tsx -> /a-propos.
const TEXT = {
  fr: {
    eyebrow: "Notre méthode de travail",
    title: "Une approche claire, du premier échange à la livraison",
    link: "En savoir plus sur notre méthode",
    href: "/methode",
  },
  en: {
    eyebrow: "Our working method",
    title: "A clear approach, from the first conversation to handover",
    link: "Learn more about our method",
    href: "/en/methode",
  },
} as const;

export function MethodPreview({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const shouldReduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const steps = locale === "en" ? METHOD_STEPS_EN : METHOD_STEPS;
  const t = TEXT[locale];

  // Les 5 étapes forment une vraie séquence (Écouter → ... → Contrôler) :
  // la ligne se remplit au rythme du scroll de la section plutôt que de
  // jouer une animation déconnectée du geste de l'utilisateur.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 0.8", "end 0.3"],
  });
  const rawScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const scaleX = shouldReduceMotion ? 1 : rawScaleX;
  // Point lumineux qui voyage le long de la barre — rend la progression
  // beaucoup plus visible qu'un simple remplissage.
  const dotLeft = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section className="bg-muted py-24">
      <div className="container-sb">
        <Reveal className="mb-14 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            {/* Eyebrow ajouté le 2026-12-29 (demande DESH) — même style que
                celui de AboutPreview ("Qui sommes-nous"), pour que la
                section soit clairement identifiable comme "Notre méthode
                de travail" sur l'accueil, pas seulement via le titre
                descriptif. */}
            <span className="mb-4 inline-block rounded-full bg-sb-gold/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sb-navy">
              {t.eyebrow}
            </span>
            <h2 className="max-w-xl text-3xl font-bold text-sb-navy sm:text-4xl">
              {t.title}
            </h2>
          </div>
          <Link
            href={t.href}
            className="focus-ring group flex shrink-0 items-center gap-1.5 text-sm font-semibold text-sb-navy hover:text-sb-gold"
          >
            {t.link}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </Reveal>

        <div ref={trackRef}>
          <div className="relative mb-12 hidden h-1.5 lg:block">
            <div className="absolute inset-0 overflow-hidden rounded-full bg-sb-grayline">
              <motion.div
                style={{ scaleX }}
                className="h-full w-full origin-left rounded-full bg-sb-gold"
              />
            </div>
            {!shouldReduceMotion && (
              <motion.div
                style={{ left: dotLeft }}
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sb-gold shadow-[0_0_14px_3px_rgba(240,178,62,0.75)]"
              />
            )}
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, i) => (
              <Reveal key={step.n} delay={i * 0.08} amount={0.3}>
                <div className="relative h-full rounded-2xl border border-transparent bg-white p-6 shadow-sm transition-all hover:-translate-y-1.5 hover:scale-[1.02] hover:border-sb-gold/30 hover:shadow-md">
                  <span className="text-4xl font-extrabold text-sb-gold/25">
                    {step.n}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-sb-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-sb-body">
                    {step.desc}
                  </p>
                  {i < steps.length - 1 && (
                    <div className="absolute top-1/2 right-[-1.1rem] hidden h-px w-6 bg-sb-grayline lg:block" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
