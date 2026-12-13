import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { FaqBrowser } from "@/components/faq/faq-browser";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";

const popularQuestions = [
  {
    icon: Truck,
    title: "How fast do you deliver?",
    teaser:
      "Same-day across core Dhaka zones, next morning everywhere else.",
    href: "#orders",
  },
  {
    icon: MapPin,
    title: "What if something arrives spoiled?",
    teaser: "Send a photo within 24 hours and we refund or replace it.",
    href: "#returns",
  },
  {
    icon: Clock,
    title: "When are you open?",
    teaser: "Our support center answers every hour of every day.",
    href: "#support",
  },
];

const reachOut = [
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
  {
    icon: MapPin,
    label: "Visit us",
    value: "Dhaka-1204, Bangladesh",
    href: null,
  },
];

export function FaqContent() {
  return (
    <div className="container flex flex-col gap-12 py-10 lg:py-14">
      <Reveal className="max-w-2xl">
        <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
          Help center
        </span>
        <h1 className="mt-3 text-4xl leading-tight text-foreground sm:text-5xl">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Everything about ordering, delivery, returns, and the produce we source
          from local growers. If your question is not here, our support team is a
          message away.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <Clock aria-hidden="true" className="size-4 text-primary" />
            24/7 support center
          </span>
          <span className="flex items-center gap-2">
            <Truck aria-hidden="true" className="size-4 text-primary" />
            Same-day delivery in Dhaka
          </span>
        </div>
      </Reveal>

      <div>
        <h2 className="font-heading text-xl font-bold text-foreground">
          Most asked questions
        </h2>
        <StaggerGroup className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularQuestions.map(({ icon: Icon, title, teaser, href }) => (
            <StaggerItem key={title} className="h-full">
              <div className="flex h-full flex-col gap-2 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <p className="font-heading text-sm font-bold text-foreground">
                {title}
              </p>
              <p className="text-sm text-muted-foreground">{teaser}</p>
              <Link
                href={href}
                className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Read the answer
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground">
          Browse by category
        </h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Search for a keyword, or pick a category to narrow things down.
        </p>
        <FaqBrowser />
      </section>

      <section className="rounded-2xl border border-border bg-muted/40 p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-foreground">
          Still stuck? Here is how to reach us
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A real person from our team picks up every message.
        </p>
        <StaggerGroup className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {reachOut.map(({ icon: Icon, label, value, href }) => (
            <StaggerItem key={label} className="h-full">
              <div className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <div>
                <p className="font-heading text-sm font-bold text-foreground">
                  {label}
                </p>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {value}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">{value}</p>
                )}
              </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      <section>
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/10 px-6 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl leading-tight text-foreground sm:text-3xl">
                Could not find what you were looking for?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Our support team answers within a few hours, every day of the
                week.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <Link href="/contact-us">
                  Contact support
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/shop">Browse the market</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
