import { error } from 'node:console';
import type { ServiceRequest } from './10types';

// SLA rules: priority 1 → 4 hours, priority 2-3 → 24 hours, priority 4-5 → 72 hours.
// Resolved requests are never overdue.
// Tip: no magic numbers. Give every number a name.

export function slaHours(priority: number): number {
  if(priority < 1 || priority> 5) {
    throw new Error (`Bad priority: ${priority}`)
    }
    return priority === 1 ? 4 : priority <= 3 ? 24 :72;
}

export const isOverdue = (r: ServiceRequest): boolean =>
  r.status !== 'Resolved' && r.hoursOpen > slaHours(r.priority);

// How many hours past its SLA the request is (0 whenon time or resolved)
export function overdueHours(r: ServiceRequest): number {
  if (r.status === 'Resolved'){
    return 0;
  }
  const slaHrs = slaHours(r.priority);
  const overdue = Math.ceil(r.hoursOpen - slaHrs);

  if (overdue > 0) {
    return overdue;
  }

  return 0;
}
