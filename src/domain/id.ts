/** Random id. crypto.randomUUID is missing on plain-http pages, such as the dev server opened from a phone. */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
