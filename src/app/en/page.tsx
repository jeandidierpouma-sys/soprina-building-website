import { Hero } from "@/components/sections/hero";
import { AboutPreview } from "@/components/sections/about-preview";
import { MethodPreview } from "@/components/sections/method-preview";
import { RealisationsPreview } from "@/components/sections/realisations-preview";
import { SectorsStrip } from "@/components/sections/sectors-strip";
import { WhyUs } from "@/components/sections/why-us";
import { DomainsPreview } from "@/components/sections/domains-preview";
import { Cta } from "@/components/sections/cta";

export default function HomeEn() {
  return (
    <>
      <Hero locale="en" />
      <AboutPreview locale="en" />
      <MethodPreview locale="en" />
      <RealisationsPreview locale="en" />
      <SectorsStrip locale="en" />
      <WhyUs locale="en" />
      <DomainsPreview locale="en" />
      <Cta locale="en" />
    </>
  );
}
