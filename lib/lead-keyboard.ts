/**
 * Кнопка под заявкой в Telegram: Claude пишет письмо по сути заявки.
 * Нажатие обрабатывает app/api/telegram/route.ts, действие «answer».
 */
export const LEAD_KEYBOARD = {
  inline_keyboard: [[{ text: "\u2728 Написать ответ", callback_data: "answer" }]],
};

/** Без почты письмо отправить некуда, поэтому и кнопки нет. */
export function leadKeyboard(contact: string | null) {
  return contact && /[\w.+-]+@[\w-]+\.[\w.-]+/.test(contact)
    ? LEAD_KEYBOARD
    : undefined;
}
