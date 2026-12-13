import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Clock, Mail, MessageCircle, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/motion/reveal";

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

export interface LegalPageConfig {
  eyebrow: string;
  title: string;
  intro: string;
  icon: LucideIcon;
  lastUpdated: string;
  readTime: string;
  sections: LegalSection[];
  related: { label: string; href: string; description: string }[];
}

const supportChannels = [
  {
    icon: Phone,
    label: "Call us",
    value: "+1 800 900 122",
    href: "tel:+1800900122",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+1 800 900 122",
    href: "https://wa.me/1800900122",
  },
  {
    icon: Mail,
    label: "Email us",
    value: "support@marketly.com",
    href: "mailto:support@marketly.com",
  },
];

export function LegalLayout({
  eyebrow,
  title,
  intro,
  icon: Icon,
  lastUpdated,
  readTime,
  sections,
  related,
}: LegalPageConfig) {
  return (
    <div className="container flex flex-col gap-12 py-10 lg:py-14">
      {/* Hero */}
      <Reveal className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest text-primary">
          <Icon aria-hidden="true" className="size-3.5" />
          {eyebrow}
        </span>

        <h1 className="mt-4 text-4xl leading-tight text-foreground sm:text-5xl">
          {title}
        </h1>

        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {intro}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Clock aria-hidden="true" className="size-4 text-primary" />
            Last updated {lastUpdated}
          </span>
          <span className="flex items-center gap-2">
            <Icon aria-hidden="true" className="size-4 text-primary" />
            {readTime}
          </span>
        </div>
      </Reveal>

      {/* Body + table of contents */}
      <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-14">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-heading text-xs font-bold uppercase tracking-widest text-muted-foreground">
            On this page
          </p>
          <nav aria-label="Table of contents">
            <ol className="mt-3 flex flex-col gap-1">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex items-start gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <span className="font-heading text-xs font-bold text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <Separator className="my-6" />

          <div className="rounded-xl border border-border bg-card p-5">
            <p className="font-heading text-sm font-bold text-foreground">
              Questions about this policy?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Our support team answers every hour of every day.
            </p>
            <Button size="sm" variant="outline" className="mt-4" asChild>
              <Link href="/contact-us">
                Contact support
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
            </Button>
          </div>
        </aside>

        <div className="flex flex-col gap-10">
          {sections.map((section, index) => (
            <Reveal key={section.id}>
              <section id={section.id} className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Separator className="flex-1" />
              </div>

              <h2 className="mt-3 text-2xl leading-tight text-foreground sm:text-3xl">
                {section.title}
              </h2>

              <div className="mt-4 flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {section.body}
              </div>
              </section>
            </Reveal>
          ))}

          {/* Related policies */}
          <section className="rounded-2xl border border-border bg-muted/40 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Related policies
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The policies below work alongside this one.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col gap-1 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <span className="font-heading text-sm font-bold text-foreground">
                    {item.label}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.description}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    Read policy
                    <ArrowRight
                      aria-hidden="true"
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Support channels */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Still need help?
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Reach a real person from our team, any day of the week.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {supportChannels.map(({ icon: ChannelIcon, label, value, href }) => (
                <div
                  key={label}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <ChannelIcon aria-hidden="true" className="size-4.5" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-foreground">
                      {label}
                    </p>
                    <a
                      href={href}
                      target={href.startsWith("http") ? "_blank" : undefined}
                      rel={href.startsWith("http") ? "noreferrer" : undefined}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {value}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section>
            <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/15 via-accent to-primary/5 px-6 py-10 sm:px-10 sm:py-12">
              <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/20 blur-3xl" />
              <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <h2 className="text-2xl leading-tight text-foreground sm:text-3xl">
                    Ready to shop with confidence?
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                    Browse the market and order fresh essentials delivered to your
                    door.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <Link href="/shop">
                      Browse the market
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/faq">Read the FAQ</Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
