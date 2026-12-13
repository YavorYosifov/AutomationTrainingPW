import type { InvalidEntry, ServiceRequest } from './10types';


export class ValidationError extends Error {
  constructor(public readonly field: string, message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}


// Turn one unknown value from the file into a ServiceRequest, or throw a ValidationError.
// Rules: id is an integer, title has at least 5 characters, category is a non-empty string,
// priority is an integer 1-5, status is one of the Status values, hoursOpen is a number >= 0.
export function toRequest(value: unknown): ServiceRequest {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ValidationError('item', 'Must be an object');
  }
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'number' || !Number.isInteger(v.id)) {
    throw new ValidationError('id', 'Must be an integer');
  }

  if (typeof v.title !== 'string' || v.title.length < 5) {
    throw new ValidationError('title', 'At least 5 characters');
  }

  if (typeof v.category !== 'string' || v.category.trim().length === 0) {
    throw new ValidationError('category', 'Must be a non-empty string');
  }

  if (typeof v.priority !== 'number' || !Number.isInteger(v.priority) || v.priority < 1 || v.priority > 5) {
    throw new ValidationError('priority', 'Must be an integer from 1 to 5');
  }

  if (v.status != 'Submitted' && v.status != 'In Review' && v.status !=  'Resolved') {
    throw new ValidationError('status', 'Must be Submitted, In Review, or Resolved');
  }

  if (typeof v.hoursOpen !== 'number' || v.hoursOpen < 0) {
    throw new ValidationError('hoursOpen', 'Must be a number greater than or equal to 0');
  }

  return v as ServiceRequest;
}

// Validate every item. Valid ones go to `valid`, the rest to `invalid` with their index.
// Only catch ValidationError: anything else is a bug and must not be swallowed.
export function validateAll(data: readonly unknown[]): { validRequests: ServiceRequest[]; invalidRequests: InvalidEntry[] } {
  const validRequests: ServiceRequest[] = [];
  const invalidRequests: InvalidEntry[] = [];

  for(let i = 0; i < data.length; i ++) {
    try {
      validRequests.push(toRequest(data[i]));
    } catch(e) {
        if (e instanceof ValidationError) {
    invalidRequests.push({ index: i, field: e.field, message: e.message });
  } else {
    throw e;
  }
    }
  }
  return {validRequests, invalidRequests}
}
