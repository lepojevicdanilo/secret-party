export function menuTone(category = "") {
  const colors = ["reserved", "preparing", "waiting", "free", "hot"];
  const hash = Array.from(String(category)).reduce((sum, char) => sum + char.codePointAt(0), 0);
  return colors[hash % colors.length];
}
