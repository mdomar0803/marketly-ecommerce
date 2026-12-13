import Link from "next/link";
import {
  ArrowRight,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { SlSocialFacebook, SlSocialYoutube } from "react-icons/sl";
import { VscTwitter } from "react-icons/vsc";
import { RxInstagramLogo } from "react-icons/rx";

import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/contact/contact-form";

const contactDetails = [
  {
    icon: MapPin,
    label: "Visit us",
    value: "Dhaka-1204, Bangladesh",
    href: null,
  },
  {
    icon: Phone,
    label: "Call us",
    value: "+1 800 900 122",
    href: "tel:+1800900122",
  },
  {
    icon: Mail,
    label: "Email us",
    value: "support@tanimshut.com",
    href: "mailto:support@tanimshut.com",
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat–Thu, 9:00 AM – 9:00 PM",
    href: null,
  },
];

const socialLinks = [
  { icon: SlSocialFacebook, href: "https://facebook.com", label: "Facebook" },
  { icon: VscTwitter, href: "https://twitter.com", label: "Twitter" },
  {
    icon: RxInstagramLogo,
    href: "https://instagram.com",
    label: "Instagram",
  },
  { icon: SlSocialYoutube, href: "https://youtube.com", label: "Youtube" },
];

export function ContactContent() {
  return (
    <div className="container flex flex-col gap-12 py-10 lg:py-14">
      <div className="max-w-2xl">
        <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
          Contact us
        </span>
        <h1 className="mt-3 text-4xl leading-tight text-foreground sm:text-5xl">
          We would love to hear from you
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          Questions about an order, a product, or a partnership? Send us a note
          and a real person from our team will get back to you.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {contactDetails.map(({ icon: Icon, label, value, href }) => (
              <div
                key={label}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <p className="font-heading text-sm font-bold text-foreground">
                    {label}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm text-muted-foreground">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-5">
            <h2 className="font-heading text-base font-bold text-foreground">
              Follow along
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              New arrivals, brand stories, and weekly offers.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noreferrer"
                  className="flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <HelpCircle className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="font-heading text-sm font-bold text-foreground">
                  Looking for a quick answer?
                </p>
                <p className="text-sm text-muted-foreground">
                  Browse our FAQ for delivery, payment, and return help.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/faq">
                Visit FAQ
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Send us a message
          </h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Fill in the form and we will take it from there.
          </p>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
