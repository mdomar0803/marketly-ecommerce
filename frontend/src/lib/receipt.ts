import { formatCurrency, formatDateTime } from "@/lib/format";
import { orderItemCount, orderNumber, orderStatusMeta } from "@/lib/order-status";
import {
  paymentGatewayLabel,
  paymentReference,
  paymentStatusMeta,
} from "@/lib/payment";
import type { AccountOrder, Payment } from "@/lib/types/account";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

/**
 * Opens a self-contained, print-ready receipt in a new window. Keeping it
 * separate from the app layout avoids having to print the surrounding chrome.
 * Returns false when the popup was blocked.
 */
export function printOrderReceipt(
  order: AccountOrder,
  payment?: Payment | null,
): boolean {
  const win = window.open("", "_blank", "width=840,height=1000");

  if (!win) return false;

  const meta = orderStatusMeta(order);
  const address = order.shipping_address;
  const paymentLine = payment
    ? `${paymentGatewayLabel(payment.payment_gateway)} · ${paymentStatusMeta(payment.status).label}`
    : "Not recorded";
  const reference = payment ? paymentReference(payment) : null;
  const itemCount = orderItemCount(order);

  const addressHtml = [
    address.name,
    `${address.address_line1}${address.address_line2 ? `, ${address.address_line2}` : ""}`,
    `${address.city}, ${address.state} ${address.pin_code}`,
    address.country,
  ]
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");

  const rows = order.orderitems
    .map((item) => {
      const title = item.product?.title ?? "Product no longer available";
      return `<tr>
        <td>${escapeHtml(title)}</td>
        <td class="right">${item.quantity}</td>
        <td class="right">${formatCurrency(item.price)}</td>
        <td class="right">${formatCurrency(item.price * item.quantity)}</td>
      </tr>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Receipt ${escapeHtml(orderNumber(order.id))}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 40px; color: #1f2937; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  .wrap { max-width: 720px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #3bb77e; padding-bottom: 16px; }
  h1 { margin: 0; font-size: 24px; color: #3bb77e; }
  .right { text-align: right; }
  .muted { color: #6b7280; font-size: 12px; margin: 4px 0 0; }
  .meta { display: flex; gap: 40px; margin-top: 24px; font-size: 13px; }
  .meta h3 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; }
  .meta p { margin: 0 0 3px; }
  table { width: 100%; border-collapse: collapse; margin-top: 28px; }
  th, td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: left; }
  th { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; }
  .totals { width: 260px; margin: 16px 0 0 auto; }
  .totals div { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
  .totals .grand { border-top: 2px solid #111827; margin-top: 6px; padding-top: 10px; font-size: 16px; font-weight: 700; }
  footer { margin-top: 36px; border-top: 1px solid #e5e7eb; padding-top: 12px; text-align: center; font-size: 11px; color: #9ca3af; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>Tanimshut</h1>
        <p class="muted">Order receipt</p>
      </div>
      <div class="right">
        <p style="margin:0;font-weight:700;">${escapeHtml(orderNumber(order.id))}</p>
        <p class="muted">${escapeHtml(formatDateTime(order.created_at))}</p>
        <p class="muted">Status: ${escapeHtml(meta.label)}</p>
      </div>
    </header>

    <div class="meta">
      <div>
        <h3>Ship to</h3>
        ${addressHtml}
      </div>
      <div>
        <h3>Payment</h3>
        <p>${escapeHtml(paymentLine)}</p>
        ${reference ? `<p class="muted">Ref ${escapeHtml(reference)}</p>` : ""}
      </div>
    </div>

    <table>
      <thead>
        <tr><th>Item</th><th class="right">Qty</th><th class="right">Unit</th><th class="right">Total</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totals">
      <div><span>Items (${itemCount})</span><span>${formatCurrency(order.total_price)}</span></div>
      <div class="grand"><span>Total paid</span><span>${formatCurrency(order.total_price)}</span></div>
    </div>

    <footer>Thank you for shopping with Tanimshut. Generated on ${escapeHtml(formatDateTime(new Date().toISOString()))}.</footer>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 300);

  return true;
}