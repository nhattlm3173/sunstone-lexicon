const parts = new Map([
  ['noun', 'Danh từ'],
  ['verb', 'Động từ'],
  ['adjective', 'Tính từ'],
  ['adverb', 'Trạng từ'],
  ['pronoun', 'Đại từ'],
  ['preposition', 'Giới từ'],
  ['conjunction', 'Liên từ'],
  ['interjection', 'Thán từ'],
  ['determiner', 'Từ hạn định'],
  ['phrasal verb', 'Cụm động từ'],
  ['phrase', 'Cụm từ'],
  ['idiom', 'Thành ngữ'],
]);

export function partLabel(value: string) {
  const part = value.trim().toLowerCase();
  return parts.get(part) ?? part.charAt(0).toUpperCase() + part.slice(1);
}
