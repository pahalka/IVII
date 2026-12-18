import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Форматирует дату и время события из хранилища ("YYYY-MM-DD", "HH:MM")
 * в читаемый русский вид: "29.12.2026, 14:00".
 * Не зависит от часового пояса — разбирает строку напрямую, без Date.
 * @param {Object} event - событие с полями date и time
 * @returns {string} Отформатированная строка
 */
export function formatEventDateTime(event) {
    if (!event || !event.date) return "";
    const [year, month, day] = event.date.split("-");
    const time = event.time || "00:00";
    return `${day}.${month}.${year}, ${time}`;
}
