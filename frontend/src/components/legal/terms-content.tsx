import { Scale } from "lucide-react";

import {
  LegalLayout,
  type LegalPageConfig,
} from "@/components/legal/legal-layout";

const termsConfig: LegalPageConfig = {
  eyebrow: "Legal",
  title: "Terms & Conditions",
  intro:
    "These terms govern your use of the Tanimshut website and our online shopping and delivery service. By placing an order or creating an account, you agree to the rules below.",
  icon: Scale,
  lastUpdated: "November 30, 2026",
  readTime: "8 min read",
  sections: [
    {
      id: "acceptance",
      title: "Acceptance of terms",
      body: (
        <>
          <p>
            By accessing or using the Tanimshut platform, including our website,
            mobile experience, and delivery services (together, the
            &ldquo;Service&rdquo;), you agree to be bound by these Terms &amp;
            Conditions and our related policies. If you do not agree with any
            part of the terms, please do not use the Service.
          </p>
          <p>
            You confirm that you are at least 18 years of age and legally
            capable of entering into a binding contract. If you are using the
            Service on behalf of someone else, you represent that you have
            authority to do so and that the purchaser agrees to these terms.
          </p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "Accounts and registration",
      body: (
        <>
          <p>
            To place an order you need an account. You agree to provide
            accurate, current, and complete information and to keep it updated.
            You are solely responsible for the confidentiality of your password
            and for all activity that happens under your account.
          </p>
          <p>
            We may suspend, limit, or terminate access if we reasonably believe
            that account details are false, that the account is being used
            fraudulently, or that you have breached these terms. Tell us
            promptly at{" "}
            <a
              href="mailto:support@tanimshut.com"
              className="font-semibold text-primary hover:underline"
            >
              support@tanimshut.com
            </a>{" "}
            if you suspect any unauthorised access to your account.
          </p>
        </>
      ),
    },
    {
      id: "orders",
      title: "Orders and acceptance",
      body: (
        <>
          <p>
            Placing an order is an offer to buy the items listed. Our order
            confirmation acknowledges receipt of your order, but a contract is
            formed only when we confirm dispatch. We may decline or cancel any
            order, in whole or in part, if an item is out of stock, pricing was
            listed in error, or we cannot deliver to the given address.
          </p>
          <p>
            Because popular items can sell out, we may occasionally offer a
            comparable alternative of equal or greater value. We will only
            substitute after confirming with you, and if the alternative is not
            suitable the difference is credited back to your account
            automatically.
          </p>
        </>
      ),
    },
    {
      id: "pricing",
      title: "Pricing and payment",
      body: (
        <>
          <p>
            All prices are shown in Bangladeshi Taka (BDT) and include applicable
            taxes unless stated otherwise. Prices and promotions may change to
            reflect supplier and market conditions, and the price shown at
            checkout is the price charged.
          </p>
          <p>
            Delivery and service charges are calculated at checkout and shown
            before you confirm payment. We accept the payment methods listed on
            the checkout page. Payments are processed through our payment
            partners; we only receive and store limited payment credentials.
          </p>
          <p>
            If a payment is declined, your order will not be dispatched. If we
            are unable to charge an order that has already shipped, we may
            cancel it and refund you in full.
          </p>
        </>
      ),
    },
    {
      id: "delivery",
      title: "Delivery and availability",
      body: (
        <>
          <p>
            We deliver to serviceable areas within Dhaka, including selected
            suburbs. Delivery is same-day for orders confirmed before 2:00 PM
            and next-morning for later orders, subject to weather and
            availability. Estimated windows are provided at checkout and
            tracked in your account.
          </p>
          <p>
            Please ensure someone is available to receive the delivery, and
            that the delivery address and contact number are accurate. Failed
            delivery attempts caused by incorrect details may be charged at the
            full delivery fee.
          </p>
        </>
      ),
    },
    {
      id: "returns",
      title: "Returns, refunds, and cancellations",
      body: (
        <>
          <p>
            Opened, used, or worn items cannot be returned once delivered,
            except where they are damaged, defective, or not as described. For
            unused items in their original packaging, you may request a return
            within 7 days of delivery. Our{" "}
            <a
              href="/returns"
              className="font-semibold text-primary hover:underline"
            >
              Return Policy
            </a>{" "}
            explains the full process, timelines, and eligibility rules.
          </p>
          <p>
            Refunds are issued to the original payment method. Depending on
            your bank, it may take 5 to 10 business days for the amount to
            appear on your statement.
          </p>
        </>
      ),
    },
    {
      id: "acceptable-use",
      title: "Acceptable use",
      body: (
        <>
          <p>
            You agree not to use the Service to harass or abuse our sellers,
            couriers, or staff; to place fraudulent orders; to attempt to
            access other customers&rsquo; accounts or data; to scrape,
            overload, or disrupt our systems; or to resell our products for
            commercial distribution without a written agreement.
          </p>
          <p>
            We may monitor activity to protect our platform and our community.
            Repeated abuse may result in order refusal and account closure.
          </p>
        </>
      ),
    },
    {
      id: "intellectual-property",
      title: "Intellectual property",
      body: (
        <>
          <p>
            The Tanimshut name, logo, brand identity, website design, product
            photography, and software are owned by Tanimshut or our licensors.
            All rights not expressly granted are reserved. You may not copy,
            reproduce, or republish our content commercially without written
            permission.
          </p>
          <p>
            Product and seller photography on our platform remains the property
            of the photographers and brand owners who created it, licensed to us
            for use on the Service.
          </p>
        </>
      ),
    },
    {
      id: "liability",
      title: "Limitation of liability",
      body: (
        <>
          <p>
            The Service is provided on an &ldquo;as is&rdquo; and &ldquo;as
            available&rdquo; basis. To the fullest extent permitted by law, we
            exclude implied warranties of merchantability, fitness for a
            particular purpose, and non-infringement.
          </p>
          <p>
            We are not liable for indirect, incidental, special, or consequential
            damages, including lost profits, arising from your use of the
            Service. Our total liability for any claim relating to an order
            will not exceed the amount you paid for that order.
          </p>
          <p>
            Nothing in these terms excludes liability that cannot lawfully be
            excluded, including liability for death or personal injury caused
            by negligence, or for fraud.
          </p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes to these terms",
      body: (
        <>
          <p>
            We may update these terms from time to time. When we make a
            material change, we will post the revised version here and update
            the &ldquo;Last updated&rdquo; date at the top of the page. Continuing
            to use the Service after the change takes effect means you accept
            the revised terms.
          </p>
        </>
      ),
    },
    {
      id: "governing-law",
      title: "Governing law and disputes",
      body: (
        <>
          <p>
            These terms are governed by the laws of Bangladesh. Any dispute
            arising out of or relating to the Service that cannot be resolved
            through our support team will be referred to the competent courts
            of Dhaka, subject to mandatory jurisdiction.
          </p>
          <p>
            We would much rather sort it out directly. Please reach out to our
            support team first — most issues are resolved within a few hours.
          </p>
        </>
      ),
    },
  ],
  related: [
    {
      label: "Privacy Policy",
      href: "/privacy",
      description: "How we collect, use, and protect your personal data.",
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

export function TermsContent() {
  return <LegalLayout {...termsConfig} />;
}
