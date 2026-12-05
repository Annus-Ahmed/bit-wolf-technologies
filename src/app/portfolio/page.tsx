import type { Metadata } from "next";
import { PageIntro } from "@/components/sections";
import { Portfolio } from "@/components/portfolio";
export const metadata: Metadata = { title: "Our Work" };
export default function Work() {
  return (
    <>
      <PageIntro
        background="portfolio"
        eyebrow="OUR WORK"
        title="Ideas become possibilities."
        description="Explore our websites, applications and working demos — built to turn business challenges into useful digital experiences."
      />
      <section className="container content-section">
        <Portfolio />
      </section>
    </>
  );
}
