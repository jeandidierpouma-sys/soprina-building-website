import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ABOUT_INTRO } from "@/lib/content";
import { ABOUT_INTRO_EN } from "@/lib/content.en";
import { Reveal } from "@/components/motion/reveal";

// Aperçu "Qui sommes-nous" sur la page d'accueil — ajouté le 2026-12-29 à la
// demande explicite de DESH : les visiteurs doivent voir l'équipe réelle de
// l'entreprise dès l'ouverture du site, sans attendre la page /a-propos.
// Réutilise le contenu déjà validé de /a-propos (ABOUT_INTRO, photo
// p14_photo.jpg) — aucun texte ni visuel inventé, juste les 2 premiers
// paragraphes (version condensée) + lien "En savoir plus" vers la page
// complète pour le reste (badges, ambition, engagements). Statut : IMPLEMENTED.
const TEXT = {
  fr: {
    eyebrow: "Qui sommes-nous",
    link: "En savoir plus sur SOPRINA BUILDING",
    href: "/a-propos",
    photoAlt: "L'équipe SOPRINA BUILDING sur un chantier en cours",
  },
  en: {
    eyebrow: "Who we are",
    link: "Learn more about SOPRINA BUILDING",
    href: "/en/a-propos",
    photoAlt: "The SOPRINA BUILDING team on an active site",
  },
} as const;

export function AboutPreview({ locale = "fr" }: { locale?: "fr" | "en" }) {
  const about = locale === "en" ? ABOUT_INTRO_EN : ABOUT_INTRO;
  const t = TEXT[locale];

  return (
    <section className="bg-white py-24">
      <div className="container-sb grid gap-14 lg:grid-cols-2 lg:items-center">
        <Reveal direction="left">
          <span className="mb-4 inline-block rounded-full bg-sb-gold/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-sb-navy">
            {t.eyebrow}
          </span>
          <div className="flex flex-col gap-5 text-sb-body">
            {about.paragraphs.slice(0, 2).map((p) => (
              <p key={p} className="leading-relaxed">
                {p}
              </p>
            ))}
          </div>
          <Link
            href={t.href}
            className="focus-ring group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sb-navy hover:text-sb-gold"
          >
            {t.link}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </Reveal>

        <Reveal direction="right" delay={0.1}>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-xl">
            <Image
              src="/images/p14_photo.jpg"
              alt={t.photoAlt}
              fill
              className="object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
