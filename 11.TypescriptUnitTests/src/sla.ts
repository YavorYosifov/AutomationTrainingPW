export function slaHours(priority: number): number {
  return priority === 1 ? 4 : priority <= 3 ? 24 : 72;
}
