import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BrandBackdrop } from "@/components/threadforge/BrandBackdrop";
import { ThreadEmblem } from "@/components/threadforge/ThreadEmblem";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "THREADFORGE — Clothing Factory Intelligence & Optimization System" },
      { name: "description", content: "THREADFORGE is the intelligence and optimization platform for modern clothing factories." },
      { property: "og:title", content: "THREADFORGE — Clothing Factory Intelligence & Optimization System" },
      { property: "og:description", content: "THREADFORGE is the intelligence and optimization platform for modern clothing factories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="tf-stage tf-intro flex min-h-svh items-center justify-center px-5 py-24">
      <BrandBackdrop />
        <section className="flex min-w-0 flex-col items-center text-center" aria-label="THREADFORGE">
          <ThreadEmblem animated />
          <h1 className="tf-wordmark tf-intro-wordmark mt-10">THREADFORGE</h1>
          <div className="tf-rule mt-7" aria-hidden="true" />
          <p className="mt-7 text-xs uppercase tracking-[0.18em] leading-loose text-foreground/85 sm:text-sm sm:tracking-[0.3em]">
            Clothing Factory Intelligence<br />&amp; Optimization System
          </p>
          <Link to="/welcome" className="mt-12 inline-flex items-center gap-3 rounded-full border border-gold/50 bg-card/60 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold backdrop-blur-md transition-colors hover:border-gold hover:bg-card focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-gold/40">
            Get Started <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
    </main>
  );
}
