import { ShieldCheck } from "lucide-react";

import {
  LegalLayout,
  type LegalPageConfig,
} from "@/components/legal/legal-layout";

const privacyConfig: LegalPageConfig = {
  eyebrow: "Legal",
  title: "Privacy Policy",
  intro:
    "We collect only what we need to deliver your orders and run a safe marketplace. This policy explains what we collect, why we collect it, and the choices you have.",
  icon: ShieldCheck,
  lastUpdated: "November 30, 2026",
  readTime: "9 min read",
  sections: [
    {
      id: "overview",
      title: "Overview",
      body: (
        <>
          <p>
            Tanimshut connects trusted brands, authorised sellers, and
            independent makers with households across Dhaka. To do that, we hold
            some information about you. This policy explains what we hold, the
            reasons we hold it, who we share it with, and the rights you have
            over it.
          </p>
          <p>
            We keep our data handling deliberately minimal. We do not sell your
            personal information, and we do not share it with third parties for
            their own advertising.
          </p>
        </>
      ),
    },
    {
      id: "information-we-collect",
      title: "Information we collect",
      body: (
        <>
          <p>We gather three broad kinds of information:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong className="font-semibold text-foreground">
                Information you give us.
              </strong>{" "}
              Your name, email address, phone number, delivery addresses, and
              any message you send to our support team.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Information from your orders.
              </strong>{" "}
              What you buy, when you buy it, the payment method used, and any
              delivery notes you add.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Information collected automatically.
              </strong>{" "}
              Your device and browser type, approximate location derived from
              your IP address, pages viewed, and your marketing preferences.
            </li>
          </ul>
          <p>
            We may also collect a photo you send us when reporting a damaged or
            faulty item, so we can review and refund it.
          </p>
        </>
      ),
    },
    {
      id: "how-we-use",
      title: "How we use your information",
      body: (
        <>
          <p>We use your information to:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>Process orders, take payment, and arrange delivery.</li>
            <li>Send order confirmations, delivery updates, and receipts.</li>
            <li>
              Provide support, handle returns, and resolve complaints fairly.
            </li>
            <li>
              Improve our website, product range, and delivery experience.
            </li>
            <li>
              Send you offers and news, where you have asked us to or where
              permitted by law. You can opt out at any time.
            </li>
            <li>
              Detect fraud, protect our platform, and comply with legal
              obligations.
            </li>
          </ul>
          <p>
            We do not use your data for automated decisions that have a legal or
            similarly significant effect on you.
          </p>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies and local storage",
      body: (
        <>
          <p>
            We use cookies and similar browser storage to keep you signed in,
            remember your cart, remember your theme preference, and understand
            how the site is used.
          </p>
          <p>
            You can clear or block cookies in your browser settings. Some
            features, such as staying logged in and saving a cart between
            visits, will not work if you block them, but the rest of the site
            remains usable.
          </p>
        </>
      ),
    },
    {
      id: "sharing",
      title: "How we share information",
      body: (
        <>
          <p>
            We share your information only where it is necessary to serve your
            order or to meet a legal requirement:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong className="font-semibold text-foreground">
                Delivery partners.
              </strong>{" "}
              Your name, phone number, and delivery address are shared with the
              courier assigned to your order so they can reach you.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Payment providers.
              </strong>{" "}
              Your payment details go straight to our payment partners. We
              receive only limited references, such as the last four digits of
              a card and the transaction status.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Sellers and brand partners.
              </strong>{" "}
              Basic information about what you ordered so the seller or brand
              can fulfil it.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Authorities.
              </strong>{" "}
              Where we are legally required to disclose information.
            </li>
          </ul>
          <p>
            We do not rent, sell, or trade your personal information to third
            parties.
          </p>
        </>
      ),
    },
    {
      id: "retention",
      title: "How long we keep information",
      body: (
        <>
          <p>
            We keep order records for as long as needed to provide support,
            handle returns, meet accounting and tax obligations, and resolve
            disputes. Typically this means:
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong className="font-semibold text-foreground">
                Account data
              </strong>{" "}
              for as long as your account is active, and for a reasonable period
              afterwards so we can handle late support requests.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Order and transaction records
              </strong>{" "}
              for the period required by Bangladeshi accounting and tax law.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Marketing preferences
              </strong>{" "}
              until you unsubscribe, after which we keep only the record needed
              to honour that choice.
            </li>
          </ul>
          <p>
            When information is no longer needed, we delete it or anonymise it so
            it can no longer identify you.
          </p>
        </>
      ),
    },
    {
      id: "security",
      title: "How we protect your information",
      body: (
        <>
          <p>
            We use HTTPS to encrypt data in transit, store customer credentials as
            salted hashes, and restrict access to personal data to the team
            members who need it for support, fulfilment, and engineering.
          </p>
          <p>
            No system is perfectly secure, but we review our safeguards
            regularly and patch vulnerabilities promptly. If a breach affects
            your data in a way that is likely to harm you, we will notify you and
            the relevant authority as required by law.
          </p>
        </>
      ),
    },
    {
      id: "your-rights",
      title: "Your rights and choices",
      body: (
        <>
          <p>
            You have the right to ask us to confirm what personal data we hold
            about you, give you a copy of it, correct anything inaccurate,
            delete data we no longer need, and object to certain uses of it.
          </p>
          <p>
            You can update most of your details yourself from your account
            settings. For anything else, email{" "}
            <a
              href="mailto:support@tanimshut.com"
              className="font-semibold text-primary hover:underline"
            >
              support@tanimshut.com
            </a>{" "}
            and we will respond within 30 days.
          </p>
          <p>
            You can unsubscribe from marketing email at any time using the link
            in the message, and manage cookie preferences through your browser.
          </p>
        </>
      ),
    },
    {
      id: "children",
      title: "Children&rsquo;s privacy",
      body: (
        <>
          <p>
            The Service is not directed at children under 18, and we do not
            knowingly collect personal information from them. If you believe a
            child has provided us with information, contact us and we will
            delete it promptly.
          </p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to this policy",
      body: (
        <>
          <p>
            We update this policy from time to time and will revise the
            &ldquo;Last updated&rdquo; date at the top of the page. If a change
            materially affects how we use your data, we will let you know by
            email or a notice in the app before the change takes effect.
          </p>
        </>
      ),
    },
    {
      id: "contact",
      title: "Contact us",
      body: (
        <>
          <p>
            Questions about your data, or a request to exercise one of your
            rights, are always welcome:
          </p>
          <ul className="flex flex-col gap-2">
            <li>
              <strong className="font-semibold text-foreground">Email: </strong>
              <a
                href="mailto:support@tanimshut.com"
                className="font-semibold text-primary hover:underline"
              >
                support@tanimshut.com
              </a>
            </li>
            <li>
              <strong className="font-semibold text-foreground">Post: </strong>
              Tanimshut, Dhaka-1204, Bangladesh
            </li>
          </ul>
        </>
      ),
    },
  ],
  related: [
    {
      label: "Terms & Conditions",
      href: "/terms",
      description: "The rules that govern orders and use of the platform.",
    },
    {
      label: "Return Policy",
      href: "/returns",
      description: "Eligibility windows, refunds, and how to start a return.",
    },
    {
      label: "FAQ",
      href: "/faq",
      description: "Quick answers about delivery, payments, and accounts.",
    },
  ],
};

export function PrivacyContent() {
  return <LegalLayout {...privacyConfig} />;
}
