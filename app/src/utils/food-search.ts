export function matchesFoodName(name: string, query: string): boolean {
  return name.toLowerCase().includes(query.trim().toLowerCase());
}
