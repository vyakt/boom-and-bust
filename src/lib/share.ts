export function shareLinks(text: string, canonical: string) {
  const page = encodeURIComponent(canonical);
  const title = encodeURIComponent(text);
  return [
    ['WhatsApp', 'whatsapp', `https://wa.me/?text=${title}%20${page}`],
    ['X', 'twitter-x', `https://twitter.com/intent/tweet?text=${title}&url=${page}`],
    ['LinkedIn', 'linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${page}`],
  ];
}
