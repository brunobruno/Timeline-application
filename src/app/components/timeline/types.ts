import { EventInput, ViewApi } from '@fullcalendar/core';

export type WorkOrderStatus = 'open' | 'in-progress' | 'complete' | 'blocked';

// FullCalendar view types enum
export enum TimelineView {
  Day = 'resourceTimelineDay',
  Week = 'resourceTimelineWeek',
  Month = 'resourceTimelineMonth'
}

export type WorkCenterDocument = {
  docId: string;
  docType: 'workCenter';
  data: {
    name: string;
  };
};

export type WorkOrderDocument = {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string;
    status: WorkOrderStatus;
    startDate: string;
    endDate: string;
  };
};

export interface WorkOrderFormData {
  workOrderName: string;
  workCenterId: string;
  status: WorkOrderStatus;
  startDate: string;
  endDate: string;
}

export interface TimeScaleOption {
  value: string;
  label: string;
}

// FullCalendar types for slotLabelContent
export interface SlotLabelContentArg {
  date: Date;
  text: string;
  level: number;
  view: ViewApi;
}

// FullCalendar resource interface
export interface FullCalendarResource {
  id: string;
  _resource?: {
    id: string;
  };
}

// FullCalendar date click argument interface
export interface DateClickArg {
  dateStr?: string;
  start?: Date;
  end?: Date;
  resource?: FullCalendarResource;
}

// Template reference interface
export interface TemplateRefType {
  // Add any template-specific properties if needed
  [key: string]: unknown;
}

export class WorkOrderFactory {
  static createWorkOrder(formData: WorkOrderFormData): WorkOrderDocument {
    return {
      docId: 'wo' + Date.now(),
      docType: 'workOrder',
      data: {
        name: formData.workOrderName,
        workCenterId: formData.workCenterId,
        status: formData.status,
        startDate: formData.startDate,
        endDate: formData.endDate
      }
    };
  }

  static updateWorkOrder(existingOrder: WorkOrderDocument, formData: WorkOrderFormData): WorkOrderDocument {
    return {
      ...existingOrder,
      data: {
        name: formData.workOrderName,
        workCenterId: formData.workCenterId,
        status: formData.status,
        startDate: formData.startDate,
        endDate: formData.endDate
      }
    };
  }
}

export class CalendarEventMapper {
  static mapWorkOrdersToEvents(workOrders: WorkOrderDocument[]): EventInput[] {
    return workOrders.map(order => ({
      resourceId: order.data.workCenterId,
      title: order.data.name,
      start: order.data.startDate,
      end: order.data.endDate,
      className: order.data.status,
      extendedProps: {
        docId: order.docId,
        docType: order.docType,
        status: order.data.status
      }
    }));
  }

  static mapWorkCentersToResources(workCenters: WorkCenterDocument[]) {
    return workCenters.map(center => ({
      id: center.docId,
      title: center.data.name,
    }));
  }
}
