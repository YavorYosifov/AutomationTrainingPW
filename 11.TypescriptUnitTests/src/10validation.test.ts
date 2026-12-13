import { describe, test, expect } from 'vitest';
import { toRequest, validateAll, ValidationError } from './10validation';

const makeRequest = (overrides: Record<string, unknown> = {}) => ({
    id: 1,
    title: 'Title',
    category: 'Support',
    priority: 1,
    status: 'Submitted',
    hoursOpen: 0,
    ...overrides,
});

describe('ValidationError', () => {
    test('Stores its field, message, and error name.', () => {
        // Arrange
        const error = new ValidationError('title', 'At least 5 characters');

        // Act

        // Assert
        expect(error).toBeInstanceOf(Error);
        expect(error.name).toBe('ValidationError');
        expect(error.field).toBe('title');
        expect(error.message).toBe('At least 5 characters');
    });
});

describe('toRequest', () => {
    test('Rejects null because it is not an object.', () => {
        // Arrange
        const value = null;

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('item', 'Must be an object'));
    });

    test('Rejects an array because it is not a request object.', () => {
        // Arrange
        const value: unknown[] = [];

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('item', 'Must be an object'));
    });

    test('Rejects a primitive value because it is not a request object.', () => {
        // Arrange
        const value = 'request';

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('item', 'Must be an object'));
    });

    test('Returns a request with valid minimum-boundary values.', () => {
        // Arrange
        const value = makeRequest({ title: '12345', priority: 1, hoursOpen: 0 });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result).toEqual(value);
    });

    test('Rejects an ID that is not a number.', () => {
        // Arrange
        const value = makeRequest({ id: '1' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('id', 'Must be an integer'));
    });

    test('Rejects a fractional ID.', () => {
        // Arrange
        const value = makeRequest({ id: 1.5 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('id', 'Must be an integer'));
    });

    test('Accepts a negative integer ID because the rule requires an integer.', () => {
        // Arrange
        const value = makeRequest({ id: -1 });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.id).toBe(-1);
    });

    test('Rejects a title shorter than five characters.', () => {
        // Arrange
        const value = makeRequest({ title: '1234' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('title', 'At least 5 characters'));
    });

    test('Rejects a title that is not a string.', () => {
        // Arrange
        const value = makeRequest({ title: 12345 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('title', 'At least 5 characters'));
    });

    test('Accepts a title exactly five characters long.', () => {
        // Arrange
        const value = makeRequest({ title: '12345' });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.title).toBe('12345');
    });

    test('Rejects an empty category.', () => {
        // Arrange
        const value = makeRequest({ category: '' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('category', 'Must be a non-empty string'));
    });

    test('Rejects a category containing only whitespace.', () => {
        // Arrange
        const value = makeRequest({ category: '   ' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('category', 'Must be a non-empty string'));
    });

    test('Rejects a category that is not a string.', () => {
        // Arrange
        const value = makeRequest({ category: 123 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('category', 'Must be a non-empty string'));
    });

    test('Rejects priority 0 below the minimum allowed value.', () => {
        // Arrange
        const value = makeRequest({ priority: 0 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('priority', 'Must be an integer from 1 to 5'));
    });

    test('Rejects priority 6 above the maximum allowed value.', () => {
        // Arrange
        const value = makeRequest({ priority: 6 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('priority', 'Must be an integer from 1 to 5'));
    });

    test('Rejects a fractional priority.', () => {
        // Arrange
        const value = makeRequest({ priority: 2.5 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('priority', 'Must be an integer from 1 to 5'));
    });

    test('Rejects a priority that is not a number.', () => {
        // Arrange
        const value = makeRequest({ priority: '1' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(new ValidationError('priority', 'Must be an integer from 1 to 5'));
    });

    test('Accepts the minimum valid priority of 1.', () => {
        // Arrange
        const value = makeRequest({ priority: 1 });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.priority).toBe(1);
    });

    test('Accepts the maximum valid priority of 5.', () => {
        // Arrange
        const value = makeRequest({ priority: 5 });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.priority).toBe(5);
    });

    test('Rejects a status that is not allowed.', () => {
        // Arrange
        const value = makeRequest({ status: 'Closed' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(
            new ValidationError('status', 'Must be Submitted, In Review, or Resolved')
        );
    });

    test('Accepts the In Review status.', () => {
        // Arrange
        const value = makeRequest({ status: 'In Review' });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.status).toBe('In Review');
    });

    test('Accepts the Resolved status.', () => {
        // Arrange
        const value = makeRequest({ status: 'Resolved' });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.status).toBe('Resolved');
    });

    test('Rejects negative hours open.', () => {
        // Arrange
        const value = makeRequest({ hoursOpen: -1 });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(
            new ValidationError('hoursOpen', 'Must be a number greater than or equal to 0')
        );
    });

    test('Rejects hours open that is not a number.', () => {
        // Arrange
        const value = makeRequest({ hoursOpen: '0' });

        // Act
        const result = () => toRequest(value);

        // Assert
        expect(result).toThrowError(
            new ValidationError('hoursOpen', 'Must be a number greater than or equal to 0')
        );
    });

    test('Accepts zero hours open at the minimum boundary.', () => {
        // Arrange
        const value = makeRequest({ hoursOpen: 0 });

        // Act
        const result = toRequest(value);

        // Assert
        expect(result.hoursOpen).toBe(0);
    });
});

describe('validateAll', () => {
    test('Returns empty result arrays when the input is empty.', () => {
        // Arrange
        const data: unknown[] = [];

        // Act
        const result = validateAll(data);

        // Assert
        expect(result).toEqual({ validRequests: [], invalidRequests: [] });
    });

    test('Returns all requests as valid when every item is valid.', () => {
        // Arrange
        const firstRequest = makeRequest({ id: 1 });
        const secondRequest = makeRequest({ id: 2, status: 'Resolved' });

        // Act
        const result = validateAll([firstRequest, secondRequest]);

        // Assert
        expect(result.validRequests).toEqual([firstRequest, secondRequest]);
        expect(result.invalidRequests).toEqual([]);
    });

    test('Records invalid items with their original indexes and continues validating.', () => {
        // Arrange
        const firstRequest = makeRequest({ id: 1 });
        const invalidTitle = makeRequest({ title: 'four' });
        const lastRequest = makeRequest({ id: 3 });
        const invalidPriority = makeRequest({ priority: 6 });
        const data = [firstRequest, invalidTitle, lastRequest, invalidPriority];

        // Act
        const result = validateAll(data);

        // Assert
        expect(result.validRequests).toEqual([firstRequest, lastRequest]);
        expect(result.invalidRequests).toEqual([
            { index: 1, field: 'title', message: 'At least 5 characters' },
            { index: 3, field: 'priority', message: 'Must be an integer from 1 to 5' },
        ]);
    });

    test('Rethrows errors that are not ValidationError instances.', () => {
        // Arrange
        const invalidObject = Object.defineProperty({}, 'id', {
            get() {
                throw new Error('Unexpected getter error');
            },
        });

        // Act
        const result = () => validateAll([invalidObject]);

        // Assert
        expect(result).toThrow('Unexpected getter error');
    });
});