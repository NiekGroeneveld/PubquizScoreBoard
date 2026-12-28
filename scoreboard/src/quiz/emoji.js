// One or more emoji and nothing else.
export const isEmoji = (t) => /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|[\u200d\ufe0f\u20e30-9#*\s])+$/u.test(t || '') && /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(t)
