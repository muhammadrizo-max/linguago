export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultilineText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export const INPUT_LIMITS = {
  WORD_MAX: 60,
  TRANSLATION_MAX: 200,
  EXAMPLE_MAX: 300,
  MENTOR_MESSAGE_MAX: 1000,
  WORD_SET_NAME_MAX: 100,
  WORD_SET_DESC_MAX: 300,
  TEST_TITLE_MAX: 120,
  OPTION_MAX: 200,
  BIO_MAX: 400,
} as const;
