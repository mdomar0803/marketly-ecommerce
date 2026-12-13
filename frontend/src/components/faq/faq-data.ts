import type { LucideIcon } from "lucide-react";
import { BadgeCheck, Headset, Truck, Undo2, User, Wallet } from "lucide-react";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  slug: string;
  title: string;
  icon: LucideIcon;
  description: string;
  items: FaqItem[];
};

export const faqCategories: FaqCategory[] = [
  {
    slug: "orders",
    title: "Orders & Delivery",
    icon: Truck,
    description: "How your order reaches your door.",
    items: [
      {
        id: "delivery-speed",
        question: "How fast do you deliver in Dhaka?",
        answer:
          "Orders confirmed before 4:00 PM arrive the same day across Dhanmondi, Gulshan, Banani, Mirpur, and Uttara. Outside those zones we deliver the next morning, and your order summary shows the exact slot before you pay.",
      },
      {
        id: "delivery-charges",
        question: "What are the delivery charges?",
        answer:
          "Delivery is ৳60 inside our primary Dhaka zones and ৳120 in extended areas, and it is free on orders over ৳2,500. There is no minimum order value, though orders under ৳300 carry a ৳20 small-order handling fee.",
      },
      {
        id: "delivery-slots",
        question: "Can I choose a delivery time slot?",
        answer:
          "Yes. At checkout you pick a two-hour window between 9:00 AM and 8:00 PM. Each slot is capped at 25 orders per rider, so when your preferred window is full we suggest the closest one that still works.",
      },
      {
        id: "add-items-after-order",
        question: "Can I add items to an order after it is placed?",
        answer:
          "You can add items until the order status is Picking. After that the order is sealed so our warehouse team can pack it without delays. Open My Orders and use Add items on any order that is still being picked.",
      },
      {
        id: "track-order",
        question: "How do I track my order?",
        answer:
          "Open My Orders and select the order to see its live status: Confirmed, Picking, Out for delivery, Delivered. You also get a WhatsApp message when the courier leaves our fulfilment hub with your parcel.",
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns & Refunds",
    icon: Undo2,
    description: "When something is not right.",
    items: [
      {
        id: "damaged-item",
        question: "My item arrived damaged. What do I do?",
        answer:
          "Send a photo within 24 hours of delivery through the contact form and we will refund the affected items or replace them on your next order, whichever you prefer. Keep the original packaging until the claim is settled.",
      },
      {
        id: "return-window",
        question: "What is the return window for other items?",
        answer:
          "You have 7 days from delivery to request a refund or exchange for anything damaged, defective, or not what you ordered. Faulty electronics and unworn clothing are covered for the full 7 days; opened or used items are only covered if they are faulty.",
      },
      {
        id: "change-of-mind",
        question: "Can I return something I simply changed my mind about?",
        answer:
          "For unused items in their original packaging, yes. Return them within 7 days for a full refund or store credit. We do not collect from your home — drop them at the Tanimshut pickup point on Road 11, Dhanmondi.",
      },
      {
        id: "refund-timeline",
        question: "How long does a refund take?",
        answer:
          "We approve refunds within 24 hours of receiving your request. The money goes back to your original payment method, and most banks post it within 3 to 5 working days.",
      },
      {
        id: "missing-items",
        question: "My order was missing an item. Is that a refund or a replacement?",
        answer:
          "Tell us about the missing item within 24 hours and we will either add it to your next order at no cost or credit the amount to your account. Every short pick is logged so our fulfilment team gets the feedback.",
      },
    ],
  },
  {
    slug: "payments",
    title: "Payments & Pricing",
    icon: Wallet,
    description: "How you pay, and what you pay.",
    items: [
      {
        id: "payment-methods",
        question: "What payment methods do you accept?",
        answer:
          "Cash on delivery, bKash, Nagad, Rocket, and major credit and debit cards. You pick the method on the checkout screen, and it can be changed until the order is confirmed.",
      },
      {
        id: "no-hidden-fees",
        question: "Is there a delivery fee on top of the product price?",
        answer:
          "The total you see at checkout is the total you pay. Product prices already cover supplier and handling costs, and we never add a service fee at the last step.",
      },
      {
        id: "price-comparison",
        question: "How do your prices compare to high-street and online stores?",
        answer:
          "Tanimshut prices stay close to the recommended retail price and often come in below it during seasonal sales. Brands and sellers set their own prices, and every listing shows exactly what you get — the model, size, or pack — so comparisons stay honest.",
      },
      {
        id: "fresh-pass",
        question: "Do you have a membership or subscription?",
        answer:
          "Tanimshut Plus gives you 5% off every order, free delivery over ৳1,500, and early access to seasonal sales. It costs ৳990 a month and you can cancel any time from Account, then Security.",
      },
      {
        id: "double-charge",
        question: "Can I get a refund if I was double charged?",
        answer:
          "Yes, and we are sorry for the trouble. Send the order number and the last four digits of your card. Duplicate charges are reversed within 3 working days without you having to chase the seller.",
      },
    ],
  },
  {
    slug: "account",
    title: "Your Account",
    icon: User,
    description: "Your Tanimshut profile.",
    items: [
      {
        id: "account-required",
        question: "Do I need an account to order?",
        answer:
          "You can browse and fill your cart as a guest, but you need an account to check out. It is how we attach your address, delivery slot, and order history to the delivery.",
      },
      {
        id: "change-address",
        question: "How do I change my delivery address?",
        answer:
          "Go to Account, then Addresses to add or edit a saved address. The address you pick at checkout is the one the rider uses, so please include a landmark — a nearby pharmacy, or your floor — for apartment deliveries.",
      },
      {
        id: "reset-password",
        question: "How do I reset my password?",
        answer:
          "Use Forgot password on the login screen and we will email a reset link that is valid for 60 minutes. If it does not arrive, check your spam folder or contact support and we will verify your account manually.",
      },
      {
        id: "delete-account",
        question: "Can I delete my account?",
        answer:
          "Yes, from Account, then Security. Deletion removes your profile, saved addresses, and saved payment methods. Past order records are kept for 6 months for accounting, but your name and contact details are anonymised.",
      },
      {
        id: "order-for-others",
        question: "Can I order on behalf of someone else?",
        answer:
          "Yes. Add a recipient name and phone number at checkout and the rider will call that number on arrival. The order still shows up in your own account history.",
      },
    ],
  },
  {
    slug: "products",
    title: "Products & Brands",
    icon: BadgeCheck,
    description: "What we stock, and how we guarantee it.",
    items: [
      {
        id: "sourcing",
        question: "Where do your products come from?",
        answer:
          "From brand partners, authorised distributors, and independent sellers in and around Dhaka. Every product page lists the brand and the seller, so you always know who stands behind what you buy.",
      },
      {
        id: "freshness-standard",
        question: "How do you decide what is good enough to list?",
        answer:
          "Our quality team checks every new seller and every batch against our quality and authenticity standards. Anything counterfeit, damaged, or not as described is rejected and never listed. If a seller fails twice in a row, they are paused.",
      },
      {
        id: "organic-claims",
        question: "Are your products authentic?",
        answer:
          "Yes. We buy from authorised distributors and sellers who can prove their supply chain. Electronics carry valid warranties and serial numbers, and fashion items match the brand's official specification. Parallel imports are never sold as official stock.",
      },
      {
        id: "out-of-stock",
        question: "What happens when a product is out of stock?",
        answer:
          "Out-of-stock items show a Notify me button that emails you when the seller restocks. Popular electronics and seasonal fashion usually come back within 3 to 7 days.",
      },
      {
        id: "local-goods",
        question: "Do you sell locally made goods too?",
        answer:
          "Yes. Alongside international brands we stock clothing, accessories, and home goods from local designers and makers — all vetted by our team before they go live.",
      },
    ],
  },
  {
    slug: "support",
    title: "Support & Policies",
    icon: Headset,
    description: "Getting a real person to help.",
    items: [
      {
        id: "support-hours",
        question: "When is the support center open?",
        answer:
          "Our support center answers messages and calls 24 hours a day, every day, including public holidays. Live order issues are prioritised between 8:00 AM and 10:00 PM.",
      },
      {
        id: "reach-a-person",
        question: "How do I reach a person fastest?",
        answer:
          "Use the WhatsApp line on the order card in My Orders if the issue is about a delivery in progress — it routes straight to the rider's supervisor. For anything else, the contact form is answered within a few hours.",
      },
      {
        id: "cancel-order",
        question: "Can I cancel an order?",
        answer:
          "Yes, from My Orders, as long as the status is still Confirmed or Picking. Once it is Out for delivery, message the rider or call us and we will try to redirect it, but we cannot guarantee a cancellation at that point.",
      },
      {
        id: "late-delivery",
        question: "What if my delivery is late?",
        answer:
          "If the rider is more than 90 minutes past your slot, tell us and we will credit ৳100 to your next order automatically. If the order never arrived, we refund it in full the same day.",
      },
      {
        id: "gift-sets",
        question: "Do you accept returns on gift sets and bundles?",
        answer:
          "Sealed gift sets and bundles can be returned unopened within 7 days. Anything faulty or damaged inside is covered by the same quality promise — we replace it on your next order, and electronics keep their full manufacturer warranty.",
      },
    ],
  },
];

export const allFaqItems: FaqItem[] = faqCategories.flatMap(
  (category) => category.items,
);

export const faqCategoryBySlug = (slug: string) =>
  faqCategories.find((category) => category.slug === slug);
