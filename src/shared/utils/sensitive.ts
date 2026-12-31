const SENSITIVE =
  /authori[sz]|sponsor|visa|citizen|gender|\bsex\b|race|ethnic|hispanic|latino|veteran|disab|orientation|transgender|pronoun|date of birth|criminal|convict|felony|salary|compensation/i

/** Questions that are filled only when the person clicks Fill. */
export const isSensitive = (fieldName?: string): boolean =>
  !fieldName || SENSITIVE.test(fieldName)
