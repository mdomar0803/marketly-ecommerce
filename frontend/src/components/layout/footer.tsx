import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { SlSocialFacebook, SlSocialYoutube } from "react-icons/sl";
import { VscTwitter } from "react-icons/vsc";
import { RxInstagramLogo } from "react-icons/rx";

import { mainNavLinks } from "@/lib/types/nav-links";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import Logo from "../../../public/assets/images/header/marketly-logo.webp";
import { Suspense } from "react";
import FooterCategories from "./footer-categories";
import { FooterCategoriesSkeleton } from "./footer-categories-skeleton";

const accountLinks = [
  { label: "My Account", href: "/account" },
  { label: "Shopping Cart", href: "/cart" },
];

const helpLinks = [
  { label: "Contact Us", href: "/contact-us" },
  { label: "FAQ", href: "/faq" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Return Policy", href: "/returns" },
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

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-card/50">
      <div
        id="newsletter"
        className="scroll-mt-44 border-b border-border/70 bg-gradient-to-br from-accent via-background to-primary/10"
      >
        <div className="container flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
          <div>
            <h3 className="font-heading text-xl font-bold text-foreground">
              Subscribe to our newsletter
            </h3>
            <p className="text-sm text-muted-foreground">
              Get the latest deals and grocery tips, straight to your inbox.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="container grid grid-cols-2 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <Link
            href="/"
            aria-label="Marketly home"
            className="w-42 h-13 flex shrink-0 items-center"
          >
            <Image
              src={Logo}
              alt="Marketly Logo"
              className="transition-[filter] duration-300 dark:invert dark:hue-rotate-180"
            />
          </Link>
          <p className="text-sm text-muted-foreground">
            Fresh groceries and everyday essentials, delivered from local
            vendors to your door.
          </p>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" /> Dhaka- 1204, Bangladesh
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-primary" /> +1 800 900 122
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-primary" /> support@marketly.com
            </p>
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-sm font-bold text-foreground">
            Explore
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {mainNavLinks.slice(0, 5).map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-sm font-bold text-foreground">
            Account
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {accountLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Suspense fallback={<FooterCategoriesSkeleton />}>
            <FooterCategories />
          </Suspense>
        </div>

        <div>
          <h4 className="mb-4 font-heading text-sm font-bold text-foreground">
            Help
          </h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {helpLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Separator />

      <div className="container flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Marketly. All rights reserved.
        </p>

        <div className="flex items-center gap-3">
          {socialLinks.map(({ icon: Icon, href, label }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              target="_blank"
              rel="noreferrer"
              className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-md hover:shadow-primary/25"
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
