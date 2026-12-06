//Write parseRequests.ts: read a JSON file with 10 requests (3 of them broken), parse it, 
// validate every request and print which ones are invalid and why
//Use custom error classes for at least two kinds of problems

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
  
class InvalidRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidRequestError';
  }
}

class InvalidPriorityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidPriorityError';
  }
}

class InvalidStatusError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidStatusError';
  }
}   

class InvalidCategoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCategoryError';
  }
}

type Status = 'Submitted' | 'In Review' | 'Waiting for Info' | 'Resolved' | 'Closed';
type Category = 'Online Banking' | 'Bank Cards' | 'Cash Transfers' | 'Mobile Banking'| 'Account Movements' | 'POS Terminals'
 | 'Other';

type ServiceRequest = {
 readonly id: number;
  title: string;
  category: Category;
  priority:  1| 2 | 3 | 4 | 5;
  status: Status;
  hoursOpen: number;
};

function validateRequest(request: ServiceRequest): void {
  if (typeof request !== 'object' || request === null) {
    throw new InvalidRequestError('Request is not a valid object');
  }

  if (typeof request.id !== 'number' || request.id <= 0 || !Number.isInteger(request.id)) {
    throw new InvalidRequestError('Invalid id: must be a positive number');
  }

  if (typeof request.title !== 'string' || request.title.trim() === '') {
    throw new InvalidRequestError('Invalid title: must be a non-empty string');
  }

  if (request.category !== 'Online Banking' && request.category !== 'Bank Cards' && request.category !== 'Cash Transfers' && request.category !== 'Mobile Banking' && request.category !== 'Account Movements' && request.category !== 'POS Terminals' && request.category !== 'Other') {
    throw new InvalidCategoryError('Invalid category: must be a valid category');
  }

  if (typeof request.priority !== 'number' || request.priority < 1 || request.priority > 5 || !Number.isInteger(request.priority)) {
    throw new InvalidPriorityError('Invalid priority: must be a number between 1 and 5');
  }

  if (request.status !== 'Submitted' && request.status !== 'In Review' && request.status !== 'Waiting for Info' && request.status !== 'Resolved' && request.status !== 'Closed') {
    throw new InvalidStatusError('Invalid status: must be a valid status');
  }

  if (typeof request.hoursOpen !== 'number' || request.hoursOpen < 0 || !Number.isInteger(request.hoursOpen)) {
    throw new InvalidRequestError('Invalid hoursOpen: must be a positive integer');
  }
}


  const requests: ServiceRequest[] = JSON.parse(
    readFileSync(join(__dirname, 'hwRequests.json'), 'utf8') //Used some AI here
  ) ; 


  for (const request of requests) {
    try {
      validateRequest(request);
      console.log(`Request ID: ${request.id} is valid`);
    } catch (error) {

      console.log(`Request ID: ${request.id} is invalid`);
      console.log(error);
    } finally {
      console.log(`Parsing for Request ID: ${request.id} finished`);
    }
  }