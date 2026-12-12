"use server";

import { sendTelegramMessage, escapeHtml } from "@/lib/telegram";
import { formatPrice, getFactory } from "@/lib/doors/data";
import { getAllProducts } from "@/lib/doors/catalog-data";
import type { CartItem, CartTotals } from "@/lib/doors/types";

type ActionResult = { ok: boolean; error?: string };

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function phoneIsValid(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10;
}

/** Оформление заказа из корзины → сообщение в Telegram */
export async function submitOrder(
  formData: FormData,
  items: CartItem[],
  totals: CartTotals
): Promise<ActionResult> {
  const name = readField(formData, "name");
  const phone = readField(formData, "phone");
  const address = readField(formData, "address");
  const comment = readField(formData, "comment");

  if (!name) return { ok: false, error: "Укажите имя" };
  if (!phoneIsValid(phone))
    return { ok: false, error: "Укажите корректный телефон" };

  const lines: string[] = [];
  lines.push("<b>🚪 Новый заказ</b>");
  lines.push("");
  lines.push(`<b>Клиент:</b> ${escapeHtml(name)}`);
  lines.push(`<b>Телефон:</b> ${escapeHtml(phone)}`);
  if (address) lines.push(`<b>Адрес:</b> ${escapeHtml(address)}`);
  if (comment) lines.push(`<b>Комментарий:</b> ${escapeHtml(comment)}`);
  lines.push("");
  lines.push("<b>Позиции:</b>");

  const allProducts = await getAllProducts();

  items.forEach((item, i) => {
    const product = allProducts.find((p) => p.id === item.productId);
    const factory = product ? getFactory(product.factory) : undefined;
    const label = product?.name ?? item.productId;
    const accNames = item.accessories
      .map((a) => a.name)
      .join(", ");
    const srvNames = item.services.map((s) => s.name).join(", ");
    const itemSum =
      item.basePrice +
      item.accessories.reduce((s, a) => s + a.price, 0) +
      item.services.reduce((s, sr) => s + sr.price, 0);

    lines.push(
      `${i + 1}. ${escapeHtml(label)} (${escapeHtml(factory?.name ?? "")}) — ` +
        `${item.color}, ${item.size.width}×${item.size.height} мм, ` +
        `откр. ${item.opening.toLowerCase()} — <b>${formatPrice(itemSum)}</b>`
    );
    if (accNames) lines.push(`   • Комплектующие: ${escapeHtml(accNames)}`);
    if (srvNames) lines.push(`   • Услуги: ${escapeHtml(srvNames)}`);
  });

  lines.push("");
  lines.push(`<b>Двери:</b> ${formatPrice(totals.doors)}`);
  lines.push(`<b>Комплектующие:</b> ${formatPrice(totals.accessories)}`);
  lines.push(`<b>Услуги:</b> ${formatPrice(totals.services)}`);
  if (totals.delivery > 0)
    lines.push(`<b>Доставка:</b> ${formatPrice(totals.delivery)}`);
  lines.push(`<b>ИТОГО:</b> ${formatPrice(totals.total)}`);

  const result = await sendTelegramMessage(lines.join("\n"));
  if (!result.ok) {
    return {
      ok: false,
      error:
        "Не удалось отправить заказ автоматически. Позвоните нам: 8 (800) 000-00-00.",
    };
  }
  return { ok: true };
}

/** Заявка на замер → сообщение в Telegram */
export async function submitMeasureRequest(
  formData: FormData
): Promise<ActionResult> {
  const name = readField(formData, "name");
  const phone = readField(formData, "phone");
  const address = readField(formData, "address");
  const openings = readField(formData, "openings");
  const date = readField(formData, "date");
  const comment = readField(formData, "comment");

  if (!name) return { ok: false, error: "Укажите имя" };
  if (!phoneIsValid(phone))
    return { ok: false, error: "Укажите корректный телефон" };

  const lines: string[] = [];
  lines.push("<b>📏 Заявка на замер</b>");
  lines.push("");
  lines.push(`<b>Клиент:</b> ${escapeHtml(name)}`);
  lines.push(`<b>Телефон:</b> ${escapeHtml(phone)}`);
  if (address) lines.push(`<b>Адрес:</b> ${escapeHtml(address)}`);
  if (openings) lines.push(`<b>Количество проёмов:</b> ${escapeHtml(openings)}`);
  if (date) lines.push(`<b>Удобная дата:</b> ${escapeHtml(date)}`);
  if (comment) lines.push(`<b>Комментарий:</b> ${escapeHtml(comment)}`);

  const result = await sendTelegramMessage(lines.join("\n"));
  if (!result.ok) {
    return {
      ok: false,
      error:
        "Не удалось отправить заявку автоматически. Позвоните нам: 8 (800) 000-00-00.",
    };
  }
  return { ok: true };
}
