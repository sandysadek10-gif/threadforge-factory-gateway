import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { BrandBackdrop } from "@/components/threadforge/BrandBackdrop";
import { ThreadEmblem } from "@/components/threadforge/ThreadEmblem";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [
    { title: "Create your account — THREADFORGE" },
    { name: "description", content: "Create your THREADFORGE account or sign in to your factory workspace." },
    { property: "og:title", content: "Create your account — THREADFORGE" },
    { property: "og:description", content: "Create your THREADFORGE account or sign in to your factory workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Welcome,
});

function Welcome() {
  return (
    <main className="tf-stage min-h-svh">
      <BrandBackdrop />
      <div className="relative mx-auto grid min-h-svh max-w-6xl items-center gap-8 px-5 py-10 sm:px-10 lg:grid-cols-[1fr_440px] lg:gap-16 lg:py-16">
        <section className="flex min-w-0 flex-col items-center text-center" aria-label="THREADFORGE">
          <ThreadEmblem />
          <h1 className="tf-wordmark mt-5 lg:mt-10">THREADFORGE</h1>
          <div className="tf-rule mt-5 lg:mt-7" aria-hidden="true" />
          <p className="mt-5 text-xs leading-relaxed text-foreground/85 sm:text-sm lg:mt-7">
            Clothing Factory Intelligence<br />&amp; Optimization System
          </p>
          <Link to="/" className="mt-6 inline-flex items-center gap-2 text-xs text-gold hover:underline focus-visible:outline-hidden focus-visible:underline">
            <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to intro
          </Link>
        </section>
        <div className="flex min-w-0 justify-center"><AuthPanel initialMode="signup" /></div>
      </div>
    </main>
  );
}