import { Hero } from "@/components/sections/hero";
import { AboutPreview } from "@/components/sections/about-preview";
import { MethodPreview } from "@/components/sections/method-preview";
import { RealisationsPreview } from "@/components/sections/realisations-preview";
import { SectorsStrip } from "@/components/sections/sectors-strip";
import { WhyUs } from "@/components/sections/why-us";
import { DomainsPreview } from "@/components/sections/domains-preview";
import { Cta } from "@/components/sections/cta";

export default function Home() {
  return (
    <>
      <Hero />
      <AboutPreview />
      <MethodPreview />
      <RealisationsPreview />
      <SectorsStrip />
      <WhyUs />
      <DomainsPreview />
      <Cta />
    </>
  );
}
