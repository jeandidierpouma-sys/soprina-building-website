"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ShieldCheck, Timer, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";

const TEXT = {
  fr: {
    // Slogan de marque (identité validée) : "Vos projets en toute sérénité".
    // Statut : PARTIAL — traduction proposée côté EN, pas encore validée par
    // SOPRINA BUILDING comme signature officielle en anglais.
    title: "Vos projets en toute sérénité",
    body:
      "SOPRINA BUILDING accompagne ses clients dans la réalisation de projets de construction performants, de la conception à la livraison — construction, ingénierie, aménagement, installations techniques et maintenance.",
    ctaContact: "Contactez-nous pour votre projet",
    ctaDomains: "Nos domaines d'expertise",
    stats: [
      { icon: ShieldCheck, label: "Qualité & sécurité", value: "À chaque étape" },
      { icon: Wrench, label: "7 domaines", value: "d'expertise intégrés" },
      { icon: Timer, label: "Délais", value: "respectés, engagement tenu" },
    ],
    domainsHref: "/domaines",
    contactHref: "/contact",
  },
  en: {
    title: "Your projects, in complete peace of mind",
    body:
      "SOPRINA BUILDING supports its clients in delivering high-performing construction projects, from design through to handover — construction, engineering, fit-out, technical installations and maintenance.",
    ctaContact: "Contact us about your project",
    ctaDomains: "Our areas of expertise",
    stats: [
      { icon: ShieldCheck, label: "Quality & safety", value: "At every stage" },
      { icon: Wrench, label: "7 areas", value: "of integrated expertise" },
      { icon: Timer, label: "Deadlines", value: "met, as committed" },
    ],
    domainsHref: "/en/domaines",
    contactHref: "/en/contact",
  },
} as const;

// Défilement de photos en fond du hero — ajouté le 2026-12-29 à la demande
// explicite de DESH ("fais défiler plusieurs photos en fond"). Toutes ces
// photos sont déjà réelles et déjà utilisées ailleurs sur le site (aucune
// image inventée ni stock) : la tour vitrée qui servait jusqu'ici de seule
// image de fond, + les photos réelles de chantier déjà associées à chaque
// domaine d'expertise dans DOMAINS (src/lib/content.ts), visibles sur
// /domaines. `alt=""` sur toutes : purement décoratif (le titre et le texte
// du hero portent déjà l'information), et évite qu'un lecteur d'écran
// réannonce un texte différent à chaque changement d'image — cohérent avec
// le fond de PageHero (page-hero.tsx) qui utilise déjà `alt=""`.
// Statut : IMPLEMENTED.
const BACKGROUND_PHOTOS = [
  "/images/p1_hero_top.jpg",
  "/images/p5_photo_clean.jpg",
  "/images/p7_photos.jpg",
  "/images/p8_photos.jpg",
  "/images/p9_hero.jpg",
  "/images/p6_photos.jpg",
  "/images/p10_photo.jpg",
] as const;

const SLIDE_DURATION_MS = 6000;

export function Hero({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const shouldReduceMotion = useReducedMotion();
  const t = TEXT[locale];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Respect de "mouvement réduit" : pas de défilement automatique, une
    // seule image fixe (la première) — même logique que l'ancien effet de
    // zoom, déjà désactivé dans ce cas avant cette modification.
    if (shouldReduceMotion) return;
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % BACKGROUND_PHOTOS.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(id);
  }, [shouldReduceMotion]);

  const container: Variants = {
    hidden: {},
    show: {
      transition: shouldReduceMotion
        ? {}
        : { staggerChildren: 0.16, delayChildren: 0.15 },
    },
  };
  const item: Variants = {
    hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.75, ease: "easeOut" },
    },
  };

  return (
    <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden bg-sb-navy-deep">
      <div className="absolute inset-0">
        {BACKGROUND_PHOTOS.map((src, i) => (
          <motion.div
            key={src}
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: i === activeIndex ? 1 : 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 1.2, ease: "easeInOut" }}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={i === 0}
              className="object-cover object-top opacity-70"
            />
          </motion.div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-sb-navy-deep/40 via-sb-navy-deep/70 to-sb-navy-deep" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(240,178,62,0.15),transparent_45%)]" />

      <div className="container-sb relative z-10 py-32">
        <motion.div
          initial="hidden"
          animate="show"
          variants={container}
          className="max-w-3xl"
        >
          <motion.h1
            variants={item}
            className="text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl"
          >
            {t.title}
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-lg leading-relaxed text-white/70"
          >
            {t.body}
          </motion.p>

          <motion.div
            variants={item}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Button asChild size="lg">
              <Link href={t.contactHref}>{t.ctaContact}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={t.domainsHref}>{t.ctaDomains}</Link>
            </Button>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-20 grid max-w-2xl grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3"
          >
            {t.stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-sb-gold" />
                <div>
                  <p className="text-sm font-semibold text-white">{label}</p>
                  <p className="text-sm text-white/70">{value}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
