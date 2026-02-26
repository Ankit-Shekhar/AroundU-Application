export function formatTypingCopy(names = []) {
  if (!names.length) return "";
  if (names.length === 1) return `${names[0]} is typing…`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`;
  return `${names[0]} and ${names.length - 1} others are typing…`;
}

export function buildOtherChatsLabel(count) {
  if (!count) return "";
  return `New messages in ${count} other chat${count === 1 ? "" : "s"}`;
}
