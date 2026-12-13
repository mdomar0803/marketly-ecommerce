import { RotateCcw } from "lucide-react";

import {
  LegalLayout,
  type LegalPageConfig,
} from "@/components/legal/legal-layout";

const returnsConfig: LegalPageConfig = {
  eyebrow: "Legal",
  title: "Return Policy",
  intro:
    "We want your order to be right. If something arrives damaged, defective, or not as described, we will make it right — usually within 24 hours.",
  icon: RotateCcw,
  lastUpdated: "November 30, 2026",
  readTime: "7 min read",
  sections: [
    {
      id: "our-promise",
      title: "Our promise",
      body: (
        <>
          <p>
            We want you to love what you order. If an item arrives damaged,
            defective, or materially different from its description, that is on
            us — not you.
          </p>
          <p>
            For those cases we offer a full refund, a replacement, or a credit
            to your Tanimshut account, whichever you prefer. We will not ask you
            to send damaged items back unless the return is a change of mind.
          </p>
        </>
      ),
    },
    {
      id: "eligibility",
      title: "What can be returned",
      body: (
        <>
          <p>
            Eligibility depends on the product. Unused items in their original
            packaging are returnable within 7 days of delivery. Some categories
            follow a different rule.
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong className="font-semibold text-foreground">
                Worn clothing, underwear, and personal-care items.
              </strong>{" "}
              Not returnable for change of mind once opened or worn, but always
              covered for quality issues reported within 24 hours of delivery.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Packaged and sealed goods.
              </strong>{" "}
              Returnable within 7 days of delivery if unopened, with the
              original packaging intact.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Damaged in transit.
              </strong>{" "}
              Covered regardless of category. We arrange a replacement at no
              cost.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Wrong or missing items.
              </strong>{" "}
              Reported within 48 hours of delivery, and we will send what was
              missing or refund it in full.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "timeline",
      title: "Return timelines",
      body: (
        <>
          <p>Use the timeline below to know how quickly to act.</p>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="border-b border-border px-4 py-3 font-heading font-bold text-foreground">
                    Situation
                  </th>
                  <th className="border-b border-border px-4 py-3 font-heading font-bold text-foreground">
                    Report within
                  </th>
                  <th className="border-b border-border px-4 py-3 font-heading font-bold text-foreground">
                    What you get
                  </th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr>
                  <td className="border-b border-border px-4 py-3 font-medium text-foreground">
                    Damaged in transit
                  </td>
                  <td className="border-b border-border px-4 py-3">24 hours</td>
                  <td className="border-b border-border px-4 py-3">
                    Free replacement or full refund
                  </td>
                </tr>
                <tr>
                  <td className="border-b border-border px-4 py-3 font-medium text-foreground">
                    Defective or faulty
                  </td>
                  <td className="border-b border-border px-4 py-3">24 hours</td>
                  <td className="border-b border-border px-4 py-3">
                    Full refund, no return required
                  </td>
                </tr>
                <tr>
                  <td className="border-b border-border px-4 py-3 font-medium text-foreground">
                    Not as described
                  </td>
                  <td className="border-b border-border px-4 py-3">48 hours</td>
                  <td className="border-b border-border px-4 py-3">
                    Replacement or full refund
                  </td>
                </tr>
                <tr>
                  <td className="border-b border-border px-4 py-3 font-medium text-foreground">
                    Wrong or missing item
                  </td>
                  <td className="border-b border-border px-4 py-3">48 hours</td>
                  <td className="border-b border-border px-4 py-3">
                    Correct item sent or refunded
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-foreground">
                    Sealed packaged item
                  </td>
                  <td className="px-4 py-3">7 days</td>
                  <td className="px-4 py-3">Refund once returned</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "how-to-return",
      title: "How to start a return",
      body: (
        <>
          <p>Returning something is simple. You do not need to visit a store.</p>
          <ol className="flex list-decimal flex-col gap-2 pl-5 marker:font-semibold marker:text-primary">
            <li>
              Open your order in{" "}
              <a
                href="/account/orders"
                className="font-semibold text-primary hover:underline"
              >
                My Orders
              </a>{" "}
              and select the order in question.
            </li>
            <li>
              Choose the item and the reason for the return from the order
              detail view.
            </li>
            <li>
              For quality issues, upload a photo of the item. A clear photo is
              usually all we need — no courier pickup required.
            </li>
            <li>
              Tell us what you would prefer: a replacement item, a refund to the
              original payment method, or account credit.
            </li>
            <li>
              For packaged goods that must be physically returned, our courier
              will collect them from your address at no cost.
            </li>
          </ol>
          <p>
            If you would rather talk to a person, our support team can open the
            request for you at{" "}
            <a
              href="mailto:support@tanimshut.com"
              className="font-semibold text-primary hover:underline"
            >
              support@tanimshut.com
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "refunds",
      title: "Refund process and timing",
      body: (
        <>
          <p>
            Once we approve a refund, it is issued to your original payment
            method. The order status in your account updates to
            &ldquo;Refunded&rdquo; as soon as the refund is initiated.
          </p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              <strong className="font-semibold text-foreground">
                Account credit
              </strong>{" "}
              Applied instantly and available to spend on your next order.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Card or mobile banking
              </strong>{" "}
              Typically 5 to 10 business days, depending on your bank.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                Cash on delivery
              </strong>{" "}
              Refunded to your account balance and available for your next
              order.
            </li>
          </ul>
          <p>
            Please note that we can only refund the amount actually charged for
            the affected item. Delivery charges are refunded only where the
            whole order is cancelled or the fault is ours.
          </p>
        </>
      ),
    },
    {
      id: "cancellations",
      title: "Order cancellations",
      body: (
        <>
          <p>
            You can cancel an order from your account any time before it is
            dispatched. Because orders are packed quickly, orders placed within
            60 minutes of dispatch may already be packed and cannot be
            cancelled — but you can still return the items under the rules
            above.
          </p>
          <p>
            If we cancel an order for any reason, including stock problems or
            an inability to deliver to your address, you are refunded in full,
            including the delivery fee.
          </p>
        </>
      ),
    },
    {
      id: "exclusions",
      title: "What we cannot accept",
      body: (
        <>
          <p>To keep returns fair for our sellers and other customers, we
            cannot accept:</p>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-primary">
            <li>
              Change-of-mind returns on worn clothing or opened electronics
              once delivered.
            </li>
            <li>
              Items used, worn, installed, or damaged after delivery.
            </li>
            <li>
              Items returned without their original packaging, or with seals
              broken.
            </li>
            <li>Items returned outside the applicable time window.</li>
            <li>
              Orders placed by resellers where the condition cannot be verified.
            </li>
          </ul>
          <p>
            We assess every case fairly. If something feels wrong, contact us
            before discarding the item — we would rather help.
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
            Our support center answers every hour of every day, and quality
            claims are prioritised.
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
              <strong className="font-semibold text-foreground">Phone: </strong>
              <a
                href="tel:+1800900122"
                className="font-semibold text-primary hover:underline"
              >
                +1 800 900 122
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
      label: "Privacy Policy",
      href: "/privacy",
      description: "How we collect, use, and protect your personal data.",
    },
    {
      label: "FAQ",
      href: "/faq",
      description: "Quick answers about delivery, payments, and accounts.",
    },
  ],
};

export function ReturnsContent() {
  return <LegalLayout {...returnsConfig} />;
}
