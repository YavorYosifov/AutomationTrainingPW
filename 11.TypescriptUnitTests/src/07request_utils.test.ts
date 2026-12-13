import { describe, test, expect, vi } from 'vitest';
import { idFormating, checkCategory, titleValidator, slaHours, isOverdue, generateSummary } from './07request_utils';


describe('idFormating', () => {

test.each([
   {id: 1, expected: 'REQ-0001'},
   {id: 40, expected: 'REQ-0040'},
   {id: 555, expected: 'REQ-0555'},
   {id: 4000, expected: 'REQ-4000'},
])('id $id has been transformed to specific REQ-id: $expected', ({id, expected})=> {
    expect(idFormating(id)).toBe(expected);
})

test.each([
   {id: null, expected: 'No Id provided'},
   {id: 'number', expected: 'Invalid id. A valid integer should be provided as Id'},
   {id: 20.5, expected: 'Id must be a positive integer'},
   {id: -1, expected: 'Id must be a positive integer'},
])('Invalid $id throws the expected error message: $expected', ({id, expected})=> {
    expect(()=> idFormating(id as unknown as number)).toThrow(expected);
})

} );


describe('checkCategory', () => {

test.each([
   {category: 'Technical Support', expected: true},
   {category: 'Customer Support', expected: true},
   {category: 'Online Banking', expected: true},
   {category: 'Bank Cards', expected: true},
    {category: 'Payment issues', expected: true},
])('Return true for valid $category', ({category, expected})=> {
    expect(checkCategory(category)).toBe(expected);
})


test.each([
   {category: null, expected: 'No category provided'},
   {category: 5, expected: 'The category should be a valid string'},
   {category: 'Banana', expected: 'Invalid category. The category should be one of the following: Technical Support, Customer Support, Online Banking, Bank Cards, Payment issues'},
   {category: 'Technical Suppord', expected: 'Invalid category. The category should be one of the following: Technical Support, Customer Support, Online Banking, Bank Cards, Payment issues'},
])('Invalid $category throws the expected error message: $expected', ({category, expected})=> {
    expect(()=> checkCategory(category as unknown as string)).toThrow(expected);
})

} );

describe('titleValidator', () => {

test.each([
   {title: 'Title', expected: 'Title'},
   {title: 'Titles', expected: 'Titles'},
   {title: 'a'.repeat(99), expected: 'a'.repeat(99)},
   {title: 'a'.repeat(100), expected: 'a'.repeat(100)},
])('Returns the written title for valid titles', ({title, expected})=> {
    expect(titleValidator(title)).toBe(expected);
})

test('Throws an error when No Title is provided', () => {
    // Arrange
    const title:string | null = null;

    // Act

    // Assert
    expect(() => titleValidator(title as unknown as string)).toThrow('No Title provid ed');
  });


test('Throws an error when the title is not a string', () => {
    // Arrange
    const title  = 5;

    // Act

    // Assert
     expect(() =>  titleValidator(title as unknown as string)).toThrow('The title should be a valid string with lenght at least 1 symbol');
  });
  
test('Throws an error when the title is an empty string', () => {
    // Arrange
    const title:string  = ' ';

    // Act

    // Assert
     expect(() =>  titleValidator(title)).toThrow('The title should be a valid string with lenght at least 1 symbol');
  });

  test.each([
   {title: 'Titl', expected: 'The Title should be between 5 and 100 characters'},
   {title: 'a'.repeat(101), expected: 'The Title should be between 5 and 100 characters'},
])('Throws an error for title: $title with invalid legth 4 or 101 characters', ({title, expected})=> {
    expect(()=> titleValidator(title)).toThrow(expected);
})

} );

describe('isOverdue', () => {
    test.each([
        { offset: -1, expected: 'Request In SLA hours' },
        { offset: 0, expected: 'Request In SLA hours'},
        { offset: 1, expected: 'The request is overdued' },
    ])('Returns "$expected" when elapsed time is $offset ms from the SLA boundary', ({ offset, expected }) => {
        // Arrange
        const requestDate = new Date('2024-01-01T00:00:00.000Z');
        const slaMilliseconds = 4 * 60 * 60 * 1000;
        const currentDate = new Date(requestDate.getTime() + slaMilliseconds + offset);

        // Act
        const result = isOverdue(requestDate, 1, currentDate);

        // Assert
        expect(result).toBe(expected);
    });
});

describe('slaHours', () => {
    test.each([
        { priority: 1, hours: 4 },
        { priority: 2, hours: 24 },
        { priority: 3, hours: 24 },
        { priority: 4, hours: 72 },
        { priority: 5, hours: 72 },
    ])('Returns the expected Sla hours: $hours at priority $priority', ({ priority, hours }) => {
        // Arrange

        // Act
        const result = () => slaHours(priority);

        // Assert
         expect(result()).toBe(hours);
    });

  test.each([
        { priority: 6, error: 'Priority must be a positive integer between 1 and 5' },
        { priority: -1, error: 'Priority must be a positive integer between 1 and 5' },
        { priority: 2.5, expected: 'Priority must be a positive integer between 1 and 5' },
    ])('Throws an error when priority is $priority', ({ priority, expected }) => {
        // Arrange

        // Act
        const result = () => slaHours(priority);

        // Assert
     expect(() =>  slaHours(priority)).toThrow(expected);
    });

    test('Throws an error when there is No priority provided', () => {
    // Arrange
    const priority:number | null  = null;

    // Act

    // Assert
     expect(() =>  slaHours(priority as unknown as number)).toThrow('No Priority provided.');
  });


    test('Throws an error when priority provided is not a number', () => {
    // Arrange
    const priority:string = 'Number';

    // Act

    // Assert
     expect(() =>  slaHours(priority as unknown as number)).toThrow('Invalid Priority. A valid integer should be provided as a Priority.');
  });

});

  describe('generateSummary', () => {
      test('Returns the summary for the minimum valid ID and non-empty fields.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('2024-01-02T03:04:05.000Z');

          // Act
          const result = generateSummary(1, 'a', 'Technical Support', 'a', date);

          // Assert
          expect(result).toEqual([
              'ID: REQ-0001',
              'Title: a',
              'Category: Technical Support',
              'Summary: a',
              'Date: 2024-01-02',
          ]);
      });

      test('Rejects an ID at the lower invalid boundary.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('2024-01-02T03:04:05.000Z');

          // Act
          const result = () => generateSummary(0, 'a', 'Technical Support', 'a', date);

          // Assert
          expect(result).toThrow('Invalid id');
      });

      test('Rejects an empty title at the lower invalid boundary.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('2024-01-02T03:04:05.000Z');

          // Act
          const result = () => generateSummary(1, '', 'Technical Support', 'a', date);

          // Assert
          expect(result).toThrow('Invalid title');
      });

      test('Rejects a category outside the allowed values.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('2024-01-02T03:04:05.000Z');

          // Act
          const result = () => generateSummary(1, 'a', 'Invalid category', 'a', date);

          // Assert
          expect(result).toThrow('Invalid category');
      });

      test('Rejects an empty summary at the lower invalid boundary.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('2024-01-02T03:04:05.000Z');

          // Act
          const result = () => generateSummary(1, 'a', 'Technical Support', '', date);

          // Assert
          expect(result).toThrow('Invalid summary');
      });

      test('Rejects an invalid date.', async () => {
          // Arrange
          vi.resetModules();
          const { generateSummary } = await import('./07request_utils.js');
          const date = new Date('invalid');

          // Act
          const result = () => generateSummary(1, 'a', 'Technical Support', 'a', date);

          // Assert
          expect(result).toThrow('Invalid date');
      });
});


