import { WorkCenterDocument, WorkOrderDocument, TimeScaleOption, SlotLabelContentArg, WorkOrderStatus, TimelineView } from './types';

export const timeScaleOptions: TimeScaleOption[] = [
  { value: TimelineView.Day, label: 'Day' },
  { value: TimelineView.Week, label: 'Week' },
  { value: TimelineView.Month, label: 'Month' }
];

// Status options for dropdown
export const statusOptions: { value: WorkOrderStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'complete', label: 'Complete' },
  { value: 'blocked', label: 'Blocked' }
];

// Timeline view date calculations
export const timelineViewDateCalculations = {
  [TimelineView.Day]: -10 * 24 * 60 * 60 * 1000,  // 10 days ago
  [TimelineView.Week]: -16 * 7 * 24 * 60 * 60 * 1000,  // 16 weeks ago
  [TimelineView.Month]: -62 * 24 * 60 * 60 * 1000   // 2 months ago
};

// Calendar base configuration
export const calendarBaseConfig = {
  headerToolbar: {
    left: '',
    right: '' // ex. prev,next
  },
  initialView: TimelineView.Day,
  resourceAreaHeaderContent: 'Work Centers',
  nowIndicator: true,
  height: '800px',
  slotMinWidth: 150,
  selectable: true,
  initialDate: new Date(Date.now() + timelineViewDateCalculations[TimelineView.Day]) // Start 10 days ago for day view (will be updated dynamically)
};

// Offcanvas configuration
export const offcanvasConfig = {
  position: 'end' as const,
  backdropClass: 'bg-white',
  panelClass: 'off-canvas-menu',
  keyboard: false
};

// Calendar view configurations
export const calendarViewsConfig = {
  [TimelineView.Day]: {
    duration: { days: 200 },
    slotDuration: { hours: 24 },
    slotLabelFormat: {
      day: 'numeric' as const,
      weekday: 'short' as const,
      month: 'short' as const,
      year: 'numeric' as const,
    },
  },
  [TimelineView.Week]: {
    duration: { weeks: 52 },
    slotDuration: { weeks: 1 },
    slotLabelInterval: { weeks: 1 },
    slotLabelFormat: {
      month: 'short' as const,
      week: 'short' as const
    },
    slotLabelContent: (arg: SlotLabelContentArg) => {
      //fix this is not showing the line purple today
      const date = new Date(arg.date);
      // Calculate week number (1-4) within the month
      const dayOfMonth = date.getDate();
      const weekNum = Math.min(Math.ceil(dayOfMonth / 7), 4);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      return { html: `<span>Week ${weekNum} ${monthName} ${date.getFullYear()}</span>` };
    },
  },
  [TimelineView.Month]: {
    duration: { months: 300 },
    slotDuration: { months: 1 },
    fixedWeekCount: false,
    slotLabelFormat: {
      month: 'short' as const,
      year: 'numeric' as const,
    },
  }
};

// Sample data
export const workCenters: WorkCenterDocument[] = [
  { docId: 'a', docType: 'workCenter', data: { name: 'Extrusion Line A' } },
  { docId: 'b', docType: 'workCenter', data: { name: 'CNC Machine 1' } },
  { docId: 'c', docType: 'workCenter', data: { name: 'Assembly Station' } },
  { docId: 'd', docType: 'workCenter', data: { name: 'Quality Control' } },
  { docId: 'e', docType: 'workCenter', data: { name: 'Packaging Line' } }
  ];

export const workOrders: WorkOrderDocument[] = [
    {
      docId: 'wo1',
      docType: 'workOrder',
      data: {
        name: 'Production Run 1',
        workCenterId: 'a',
        status: 'complete',
        startDate: '2025-12-28T12:00:00+00:00',
        endDate: '2026-01-05T12:00:00+00:00',
      }
    },
    {
      docId: 'wo1a',
      docType: 'workOrder',
      data: {
        name: 'Production Run 2',
        workCenterId: 'a',
        status: 'in-progress',
        startDate: '2026-02-01T12:00:00+00:00',
        endDate: '2026-04-01T12:00:00+00:00',
      }
    },
    {
      docId: 'wo2',
      docType: 'workOrder',
      data: {
        name: 'Quality Check Batch',
        workCenterId: 'c',
        status: 'in-progress',
        startDate: '2025-12-28T12:00:00+00:00',
        endDate: '2026-07-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo2b',
      docType: 'workOrder',
      data: {
        name: 'Quality Check Batch 2',
        workCenterId: 'c',
        status: 'complete',
        startDate: '2026-09-01T12:00:00+00:00',
        endDate: '2026-10-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo3',
      docType: 'workOrder',
      data: {
        name: 'QC Inspection',
        workCenterId: 'd',
        status: 'open',
        startDate: '2025-11-28T07:30:00+00:00',
        endDate: '2026-03-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo3b',
      docType: 'workOrder',
      data: {
        name: 'QC Inspection 2',
        workCenterId: 'd',
        status: 'blocked',
        startDate: '2026-04-28T07:30:00+00:00',
        endDate: '2026-09-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo4',
      docType: 'workOrder',
      data: {
        name: 'CNC Processing',
        workCenterId: 'e',
        status: 'in-progress',
        startDate: '2025-12-28T10:00:00+00:00',
        endDate: '2026-04-29T06:00:00+00:00'
      }
    },
        {
      docId: 'wo4b',
      docType: 'workOrder',
      data: {
        name: 'CNC Processing 2',
        workCenterId: 'e',
        status: 'blocked',
        startDate: '2026-05-30T10:00:00+00:00',
        endDate: '2026-07-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo5',
      docType: 'workOrder',
      data: {
        name: 'Assembly Task',
        workCenterId: 'b',
        status: 'blocked',
        startDate: '2025-12-25T12:00:00+00:00',
        endDate: '2026-03-29T06:00:00+00:00'
      }
    },
    {
      docId: 'wo5b',
      docType: 'workOrder',
      data: {
        name: 'Assembly Task 2',
        workCenterId: 'b',
        status: 'blocked',
        startDate: '2026-04-25T12:00:00+00:00',
        endDate: '2026-06-29T06:00:00+00:00'
      }
    }
    
  ];
