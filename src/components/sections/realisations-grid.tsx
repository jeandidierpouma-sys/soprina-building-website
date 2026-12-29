"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";

import { REALISATIONS } from "@/lib/content";
import { REALISATIONS_EN } from "@/lib/content.en";
import { Reveal } from "@/components/motion/reveal";
import { RealisationMedia } from "@/components/sections/realisation-media";

const NAV_LABELS = {
  fr: { prev: "Projet précédent", next: "Projet suivant" },
  en: { prev: "Previous project", next: "Next project" },
} as const;

const AUTOPLAY_INTERVAL_MS = 4000;

// Grille de projets réutilisée par la page /realisations et par l'aperçu
// sur la page d'accueil (via la prop `limit`). `locale` sélectionne le jeu
// de libellés (titre/catégorie) ; les images et slugs sont partagés.
//
// `variant` choisit la mise en page :
// - "grid" (défaut, page /realisations) : grille classique 2 colonnes,
//   pensée pour parcourir l'ensemble de la galerie sans interaction.
// - "carousel" (aperçu page d'accueil) : bande défilante horizontalement
//   avec scroll-snap (swipe tactile + flèches), chaque carte étant un
//   élément de largeur fixe. Composant client (useRef pour piloter le
//   défilement) — nécessaire uniquement pour cette variante, mais le
//   composant reste client dans son ensemble pour partager le même code.
//
// Auto-défilement + carte centrale agrandie — ajouté le 2026-12-29 à la
// demande de DESH ("défiler de la droite vers la gauche", "la photo au
// centre... plus grande que les autres", "défilent automatiquement").
// Uniquement sur variant="carousel" (seul endroit du site où ce composant
// est utilisé en carrousel — l'aperçu accueil). Deux mécanismes
// indépendants :
// 1. `centerIndex` recalculé à CHAQUE scroll (manuel ou automatique) en
//    comparant le centre géométrique de chaque carte à celui du conteneur
//    visible — fonctionne quelle que soit l'origine du scroll (swipe,
//    flèches, ou auto-avance), et quel que soit le nombre de cartes
//    visibles selon la largeur d'écran.
// 2. Auto-avance toutes les 4s (même sens que la flèche "suivant" — le
//    contenu se déplace donc visuellement de la droite vers la gauche),
//    boucle au début une fois la fin atteinte (carrousel infini avec
//    seulement 4 projets). Pause au survol/focus (les flèches restent
//    utilisables manuellement) et désactivée si "mouvement réduit" est
//    demandé (cohérent avec le hero et le reste du site) — reste alors un
//    simple carrousel manuel, comportement identique à avant cette
//    modification.
// Statut : IMPLEMENTED.
export function RealisationsGrid({
  limit,
  locale = "fr",
  variant = "grid",
}: {
  limit?: number;
  locale?: "fr" | "en";
  variant?: "grid" | "carousel";
}) {
  const all = locale === "en" ? REALISATIONS_EN : REALISATIONS;
  const items = limit ? all.slice(0, limit) : all;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const labels = NAV_LABELS[locale];
  const shouldReduceMotion = useReducedMotion();

  const [centerIndex, setCenterIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const recomputeCenter = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const cards = Array.from(el.querySelectorAll<HTMLElement>("[data-card]"));
    if (cards.length === 0) return;
    const containerCenter = el.getBoundingClientRect().left + el.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;
    cards.forEach((cardEl, i) => {
      const rect = cardEl.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(cardCenter - containerCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    });
    setCenterIndex(closestIndex);
  }, []);

  const scrollByCard = useCallback(
    (direction: 1 | -1) => {
      const el = scrollerRef.current;
      if (!el) return;
      const card = el.querySelector<HTMLElement>("[data-card]");
      const step = card ? card.offsetWidth + 24 : el.clientWidth; // 24px = gap-6
      const behavior = shouldReduceMotion ? "auto" : "smooth";
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      const atStart = el.scrollLeft <= 4;
      if (direction === 1 && atEnd) {
        el.scrollTo({ left: 0, behavior });
      } else if (direction === -1 && atStart) {
        el.scrollTo({ left: el.scrollWidth, behavior });
      } else {
        el.scrollBy({ left: direction * step, behavior });
      }
    },
    [shouldReduceMotion]
  );

  useEffect(() => {
    if (variant !== "carousel") return;
    const el = scrollerRef.current;
    if (!el || items.length === 0) return;
    recomputeCenter();
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        recomputeCenter();
        ticking = false;
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [variant, recomputeCenter, items.length]);

  useEffect(() => {
    if (variant !== "carousel") return;
    if (shouldReduceMotion || isPaused || items.length <= 1) return;
    const id = setInterval(() => scrollByCard(1), AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(id);
  }, [variant, shouldReduceMotion, isPaused, items.length, scrollByCard]);

  const card = (p: (typeof items)[number], i: number) => {
    const isCenter = variant === "carousel" && i === centerIndex;
    return (
      <div
        data-card
        className={`group h-full overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-sb-gold/40 hover:shadow-xl ${
          isCenter
            ? "scale-105 border-sb-gold/40 shadow-xl"
            : "scale-100 border-sb-grayline"
        }`}
      >
        {/* object-contain + fond neutre : média(s) affiché(s) en entier,
            sans recadrage, quel que soit le ratio d'origine (bien plus
            large que haut sur ces 4 photos HD). RealisationMedia assemble
            photo principale + galerie + vidéo en une bande défilante
            horizontalement dès qu'il y a plus d'un média (voir
            content.ts) — avec un seul média, rendu identique à avant. */}
        <div className="relative aspect-[12/5] w-full overflow-hidden bg-muted">
          <RealisationMedia
            img={p.img}
            alt={p.title}
            gallery={p.gallery}
            beforeImg={p.beforeImg}
            afterImg={p.afterImg}
            video={p.video}
            videoUrl={p.videoUrl}
          />
        </div>
        <div className="p-5">
          {/* Contraste : texte doré direct sur fond blanc = 1,89:1 (échec
              WCAG AA 1.4.3, seuil 4,5:1 pour du texte normal — audit
              accessibilité du 2026-10-12). bg-sb-gold/15 + text-sb-navy
              conserve l'accent doré en fond tout en donnant un contraste
              texte/fond réel de navy (#0d2148) sur quasi-blanc ≈ 14,8:1. */}
          <span className="rounded-full bg-sb-gold/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-sb-navy">
            {p.category}
          </span>
          <p className="mt-1.5 font-semibold text-sb-navy">{p.title}</p>
        </div>
      </div>
    );
  };

  if (variant === "carousel") {
    return (
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        {items.length > 1 && (
          <div className="mb-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label={labels.prev}
              className="focus-ring flex size-10 items-center justify-center rounded-full border border-sb-grayline text-sb-navy transition-colors hover:border-sb-gold hover:text-sb-gold"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label={labels.next}
              className="focus-ring flex size-10 items-center justify-center rounded-full border border-sb-grayline text-sb-navy transition-colors hover:border-sb-gold hover:text-sb-gold"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((p, i) => (
            <Reveal
              key={p.slug}
              delay={Math.min(i * 0.08, 0.3)}
              amount={0.2}
              className="w-[85%] shrink-0 snap-start sm:w-[65%] md:w-[420px]"
            >
              {card(p, i)}
            </Reveal>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {items.map((p, i) => (
        <Reveal key={p.slug} delay={Math.min(i * 0.08, 0.3)} amount={0.2}>
          {card(p, i)}
        </Reveal>
      ))}
    </div>
  );
}
