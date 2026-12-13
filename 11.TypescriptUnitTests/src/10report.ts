import type { CategorySummary, InvalidEntry, Report, ReportLine, ServiceRequest } from './10types';
import { slaHours, isOverdue, overdueHours } from './sla';
import { STATUSES } from './10types';

// Group the valid requests by status. Inside each group, overdue requests come first.
// Do not mutate the input array.
export function buildReport(validRequests: readonly ServiceRequest[]): Report { 
    
    const report: Report = {
    'Submitted': [],
    'In Review': [],
    'Resolved': [],
    };

  
  for (let i = 0; i < validRequests.length; i++) {
      
    const request = validRequests[i];

      if (request === undefined) {
    throw new Error(`Missing request at index ${i}`);
      }
          let slaHrs: number = 0;
          slaHrs = slaHours(request.priority);

          let isOverdueValue: boolean = false;
          isOverdueValue = isOverdue(request);

          let overdueHrs: number = 0;
          overdueHrs = overdueHours(request);
      
          const reportLine : ReportLine = {

            request: request,
            slaHours: slaHrs,
            overdueHours: overdueHrs,
            isOverdue: isOverdueValue,
          };

           report[request.status].push(reportLine);
     }
        
         for (const status of STATUSES) {
      const overdueRequests: ReportLine[] = [];
      const otherRequests: ReportLine[] = [];
    
          for (const line of report[status]) {
            if (line.isOverdue) {
               overdueRequests.push(line);
              } else {
              otherRequests.push(line);
            }
          }
    
       report[status] = overdueRequests.concat(otherRequests);
    }

  return report;
}

// Print every status group with its requests, then the invalid items with index, field and message.
export function printReport(report: Report, invalidRequests: readonly InvalidEntry[]): void {
  for (const status of STATUSES) {
    console.log('\n' + status + ':');

    for (const line of report[status]) {
      console.log(
        '  ' + line.request.title +
        ' | SLA: ' + line.slaHours + ' hours' +
        ' | Overdue: ' + line.isOverdue +
        ' (' + line.overdueHours + ' hours)'
      );
    }
  }

  if (invalidRequests.length > 0) {
    console.log('\nInvalid requests:');

    for (const invalid of invalidRequests) {
      console.log(
        '  Index ' + invalid.index +
        ', field ' + invalid.field +
        ': ' + invalid.message
      );
    }
  }
}

export function buildCategorySummary(
  validRequests: readonly ServiceRequest[]
): CategorySummary[] {
  const categories: string[] = [];

  for (const request of validRequests) {
    if (!categories.includes(request.category)) {
      categories.push(request.category);
    }
  }

  const summaries: CategorySummary[] = [];

  for (const category of categories) {
    let requestCount = 0;
    let totalHoursOpen = 0;

    for (const request of validRequests) {
      if (request.category === category) {
        requestCount++;
        totalHoursOpen += request.hoursOpen;
      }
    }

    summaries.push({
      category: category,
      requestCount: requestCount,
      averageHoursOpen: totalHoursOpen / requestCount,
    });
  }

  return summaries;
}

export function printCategorySummary(summaries: readonly CategorySummary[]): void {
  console.log('\nRequests by category:');

  if (summaries.length === 0) {
    console.log('  No requests');
  }

  for (const summary of summaries) {
    console.log(
      '  ' + summary.category +
      ' | Requests: ' + summary.requestCount +
      ' | Average hours open: ' + summary.averageHoursOpen
    );
  }
}
