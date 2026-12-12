/**
 * Отправка сообщений в Telegram-бот для заявок (замер, заказ, доставка).
 * Токен и chat id задаются переменными окружения TELEGRAM_BOT_TOKEN и
 * TELEGRAM_CHAT_ID. Пока они не настроены, функция честно возвращает ошибку —
 * интерфейс показывает пользователю телефон вместо ложного «отправлено».
 */
export async function sendTelegramMessage(
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return { ok: false, error: "telegram-not-configured" };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false, error: `telegram-http-${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "telegram-request-failed" };
  }
}

/** Экранирование пользовательского текста для Telegram parse_mode=HTML */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
