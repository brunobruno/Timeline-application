import { Component, ViewChild, TemplateRef, ChangeDetectorRef, Renderer2, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { CalendarOptions } from '@fullcalendar/core';
import { FullCalendarComponent } from '@fullcalendar/angular';
import interactionPlugin from '@fullcalendar/interaction';
import { FullCalendarModule } from '@fullcalendar/angular';
import resourceTimelinePlugin from '@fullcalendar/resource-timeline';

import { NgbDropdownModule, NgbDatepickerModule, NgbDateStruct, NgbOffcanvas, NgbOffcanvasConfig, NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { WorkOrderDocument, WorkOrderStatus, CalendarEventMapper, WorkOrderFactory, WorkOrderFormData, DateClickArg, TemplateRefType, TimelineView } from './types';
import { workCenters, workOrders, timeScaleOptions, statusOptions, offcanvasConfig, calendarViewsConfig, timelineViewDateCalculations, calendarBaseConfig } from './static';

@Component({
  selector: 'app-timeline',
  imports: [
    CommonModule,
    FullCalendarModule, 
    NgbDatepickerModule,
    NgbDropdownModule,
    NgbPopoverModule,
    NgSelectModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  providers: [NgbOffcanvasConfig, NgbOffcanvas],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
})
export class Timeline implements OnDestroy {

  // 1. Class Properties
  @ViewChild('content') content!: TemplateRef<TemplateRefType>;
  @ViewChild('calendar') calendar!: FullCalendarComponent;
  
  // Static data
  readonly timeScaleOptions = timeScaleOptions;
  readonly statusOptions = statusOptions;
  readonly workCenters = workCenters;
  
  // Mutable data
  workOrders = workOrders;
  
  // Form and state
  selectedDate: string = '';
  model: NgbDateStruct | undefined;
  workOrderForm!: FormGroup;
  selectedEvent: WorkOrderDocument | null = null;
  isEditMode = false;
  overlapError = false;
  endDateError = false;
  timeScaleControl: FormControl;
  
  // Computed property for selected status label
  get selectedStatusLabel(): string {
    const statusValue = this.workOrderForm.get('status')?.value;
    const status = this.statusOptions.find(s => s.value === statusValue);
    return status?.label || '';
  }
  
  get selectedStatusValue(): string {
    return this.workOrderForm.get('status')?.value || '';
  }
  
  // Store dropdown reference for cleanup
  private dropdownElement: HTMLElement | null = null;
  private outsideClickHandler: (() => void) | null = null;
  private dropdownButtonHandler: (() => void) | null = null;
  
  calendarOptions: CalendarOptions = {
    ...calendarBaseConfig,
    plugins: [interactionPlugin, resourceTimelinePlugin],
    dateClick: (arg) => this.handleDateClick(arg),
    eventDidMount: (info) => {
      const { status, docId } = info.event.extendedProps || {};
      
      // Create status badge
      const statusbadge = this.renderer.createElement('span');
      this.renderer.addClass(statusbadge, 'badge');
      status && this.renderer.addClass(statusbadge, status);
      this.renderer.setProperty(statusbadge, 'textContent', status || '');
      
      // Create action buttons container
      const buttonsContainer = this.renderer.createElement('div');
      this.renderer.addClass(buttonsContainer, 'event-actions');
      this.renderer.addClass(buttonsContainer, 'd-flex');
      this.renderer.addClass(buttonsContainer, 'gap-1');

      // Create dropdown button
      const iconBtn = this.renderer.createElement('button');
      this.renderer.addClass(iconBtn, 'dropdown-btn');
      this.renderer.addClass(iconBtn, 'btn');
      this.renderer.addClass(iconBtn, 'px-1');
      this.renderer.addClass(iconBtn, 'py-0');
      this.renderer.setAttribute(iconBtn, 'data-doc-id', docId || '');
      
      // Assemble elements
      this.renderer.appendChild(buttonsContainer, statusbadge);
      this.renderer.appendChild(buttonsContainer, iconBtn);
      this.renderer.appendChild(info.el, buttonsContainer);
    },
    views: calendarViewsConfig,
    events: CalendarEventMapper.mapWorkOrdersToEvents(workOrders),
    resources: CalendarEventMapper.mapWorkCentersToResources(workCenters),
  };

  // 2. Constructor
  constructor(
    config: NgbOffcanvasConfig,
    private offcanvasService: NgbOffcanvas,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private renderer: Renderer2,
  ) {
    // Apply static offcanvas configuration
    Object.assign(config, offcanvasConfig);
    
    // Initialize time scale control
    this.timeScaleControl = new FormControl(TimelineView.Day);
    
    // Subscribe to time scale changes
    this.timeScaleControl.valueChanges.subscribe(view => {
      if (view && this.calendar?.getApi()) {
        // Get initial date from static calculations
        const offset = timelineViewDateCalculations[view as TimelineView] || 0;
        const initialDate = new Date(Date.now() + offset);
        
        this.calendar.getApi().changeView(view);
        this.calendar.getApi().gotoDate(initialDate);
      }
    });
  }

  // 3. Lifecycle Methods
  ngOnInit() {
    this.createForm();
    
    // Add event delegation for dropdown buttons using Renderer2
    this.dropdownButtonHandler = this.renderer.listen('document', 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('dropdown-btn')) {
        e.stopPropagation();
        const docId = target.getAttribute('data-doc-id');
        this.openDropdownMenu(e, docId);
      }
    });
  }

  ngOnDestroy() {
    // Clean up event listeners
    if (this.dropdownButtonHandler) {
      this.dropdownButtonHandler();
      this.dropdownButtonHandler = null;
    }
    
    // Clean up any existing dropdown
    this.removeExistingDropdown();
  }

  // 4. Public Methods
  createForm() {
    this.workOrderForm = this.fb.group({
      workOrderName: ['', Validators.required],
      status: ['open', Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      workCenterId: ['a', Validators.required]
    });
  }

  deleteEvent() {
    // Remove from work orders array immediately
    this.workOrders = this.workOrders.filter(order => 
      order.docId !== this.selectedEvent!.docId
    );
    // Update calendar events
    this.calendarOptions.events = CalendarEventMapper.mapWorkOrdersToEvents(this.workOrders);
    // Clear selected event
    this.selectedEvent = null;    
    // Force Angular change detection to update UI
    this.cdr.detectChanges();
  }

  editEvent() {
    if (this.selectedEvent) {
      this.isEditMode = true;
      this.workOrderForm.patchValue({
        workOrderName: this.selectedEvent.data.name,
        status: this.selectedEvent.data.status,
        workCenterId: this.selectedEvent.data.workCenterId,
        startDate: this.dateToNgbDateStruct(new Date(this.selectedEvent.data.startDate)),
        endDate: this.dateToNgbDateStruct(new Date(this.selectedEvent.data.endDate))
      });
      const offcanvasRef = this.offcanvasService.open(this.content);
      offcanvasRef.dismissed.subscribe(() => {
        this.resetEditMode();
      });
    }
  }

  formatDate(date: NgbDateStruct | null): string {
    if (!date) return '';
    return `${date.year}-${date.month.toString().padStart(2, '0')}-${date.day.toString().padStart(2, '0')}`;
  }

  handleDateClick(arg: DateClickArg) {
    // Reset edit mode when creating new event
    this.isEditMode = false;
    this.selectedEvent = null;
    
    // Set work center based on where was clicked
    if (arg.resource) {
      this.workOrderForm.patchValue({
        workCenterId: arg.resource.id || arg.resource._resource?.id
      });
    }
    
    // Handle different argument formats
    let startDate: Date;
    let endDate: Date;
    
    if (arg.dateStr) {
      // From dateClick event (month view)
      startDate = new Date(arg.dateStr);
      endDate = new Date(arg.dateStr);
      endDate.setDate(endDate.getDate() + 7); // Add 7 days
    } else if (arg.start && arg.end) {
      // From select event (timeline views)
      startDate = arg.start;
      endDate = arg.end;
    } else {
      // Fallback to today
      startDate = new Date();
      endDate = new Date();
      endDate.setDate(endDate.getDate() + 7);
    }
    
    // Convert to NgbDateStruct format
    this.workOrderForm.patchValue({
      startDate: this.dateToNgbDateStruct(startDate),
      endDate: this.dateToNgbDateStruct(endDate)
    });
    
    const offcanvasRef = this.offcanvasService.open(this.content);
    offcanvasRef.dismissed.subscribe(() => {
      this.resetEditMode();
    });
  }

  openDropdownMenu(event: Event, docId: string | null) {
    if (!docId) return;

    const mouseEvent = event as MouseEvent;

    // Remove any existing dropdowns
    this.removeExistingDropdown();

    // Create dropdown menu using Renderer2
    this.dropdownElement = this.renderer.createElement('div');
    this.renderer.addClass(this.dropdownElement, 'custom-dropdown');
    
    const dropdownMenu = this.renderer.createElement('div');
    this.renderer.addClass(dropdownMenu, 'dropdown-menu');
    this.renderer.addClass(dropdownMenu, 'show');
    this.renderer.setStyle(dropdownMenu, 'left', `${mouseEvent.clientX}px`);
    this.renderer.setStyle(dropdownMenu, 'top', `${mouseEvent.clientY}px`);

    // Create edit button
    const editButton = this.renderer.createElement('button');
    this.renderer.addClass(editButton, 'dropdown-item');
    this.renderer.setAttribute(editButton, 'data-action', 'edit');
    this.renderer.setProperty(editButton, 'textContent', 'Edit');

    // Create delete button
    const deleteButton = this.renderer.createElement('button');
    this.renderer.addClass(deleteButton, 'dropdown-item');
    this.renderer.addClass(deleteButton, 'primary');
    this.renderer.setAttribute(deleteButton, 'data-action', 'delete');
    this.renderer.setProperty(deleteButton, 'textContent', 'Delete');

    // Append buttons to dropdown menu
    this.renderer.appendChild(dropdownMenu, editButton);
    this.renderer.appendChild(dropdownMenu, deleteButton);
    this.renderer.appendChild(this.dropdownElement, dropdownMenu);

    // Add click handlers for dropdown items
    this.renderer.listen(this.dropdownElement, 'click', (e: Event) => {
      const target = e.target as HTMLElement;
      const action = target.getAttribute('data-action');
      if (!action) return;

      const event = this.workOrders.find(order => order.docId === docId);
      if (!event) return;

      this.selectedEvent = event;
      
      switch (action) {
        case 'edit':
          this.editEvent();
          break;
        case 'delete':
          this.deleteEvent();
          break;
      }
      
      this.removeExistingDropdown();
    });

    // Add to document body
    this.renderer.appendChild(document.body, this.dropdownElement);
    
    // Close dropdown when clicking outside
    this.outsideClickHandler = this.renderer.listen('document', 'click', (e: Event) => {
      if (this.dropdownElement && !this.dropdownElement.contains(e.target as Node)) {
        this.removeExistingDropdown();
      }
    });
  }

  resetDatesError() {
    this.endDateError = false;
    this.overlapError = false;
  }

  resetEditMode() {
    this.isEditMode = false;
    this.selectedEvent = null;
    
    // Completely recreate the form to ensure clean state
    this.createForm();
    
    // Reset error flags
    this.endDateError = false;
    this.overlapError = false;
    
    // Force UI update
    this.cdr.detectChanges();
  }

  submitForm() {
    // Reset error flags
    this.overlapError = false;
    this.endDateError = false;
    
    if (!this.workOrderForm.valid) return;
    
    const formValues = this.workOrderForm.value;
    const startDateStr = this.formatDate(formValues.startDate);
    const endDateStr = this.formatDate(formValues.endDate);

    // Validate end date is after start date
    if (new Date(endDateStr) < new Date(startDateStr)) {
      this.endDateError = true;
      return;
    }

    // Check for overlap with existing orders
    const hasOverlap = this.checkForOverlap(
      formValues.workCenterId,
      startDateStr,
      endDateStr,
      this.isEditMode && this.selectedEvent ? this.selectedEvent.docId : undefined
    );

    if (hasOverlap) {
      this.overlapError = true;
      return;
    }
    
    // Create form data
    const formData: WorkOrderFormData = {
      workOrderName: formValues.workOrderName,
      workCenterId: formValues.workCenterId,
      status: formValues.status as WorkOrderStatus,
      startDate: startDateStr,
      endDate: endDateStr
    };
    
    // Handle edit vs create
    if (this.isEditMode && this.selectedEvent) {
      this.updateExistingWorkOrder(formData);
    } else {
      this.createNewWorkOrder(formData);
    }
    
    // Update calendar and close form
    this.updateCalendarEvents();
    this.resetAndCloseForm();
  }

  private updateExistingWorkOrder(formData: WorkOrderFormData) {
    const index = this.workOrders.findIndex(order => 
      order.docId === this.selectedEvent!.docId
    );
    
    if (index !== -1) {
      this.workOrders[index] = WorkOrderFactory.updateWorkOrder(this.selectedEvent!, formData);
    }
    
    this.cdr.detectChanges();
    this.isEditMode = false;
    this.selectedEvent = null;
  }

  private createNewWorkOrder(formData: WorkOrderFormData) {
    const newWorkOrder = WorkOrderFactory.createWorkOrder(formData);
    this.workOrders = [...this.workOrders, newWorkOrder];
  }

  private updateCalendarEvents() {
    this.calendarOptions.events = CalendarEventMapper.mapWorkOrdersToEvents(this.workOrders);
    this.cdr.detectChanges();
  }

  private resetAndCloseForm() {
    this.workOrderForm.reset({
      workOrderName: '',
      status: 'open',
      startDate: null,
      endDate: null,
      workCenterId: 'a'
    });
    this.offcanvasService.dismiss();
  }

  // 5. Private Methods
  private checkForOverlap(workCenterId: string, startDateStr: string, endDateStr: string, excludeDocId?: string): boolean {
    const newStartDate = new Date(startDateStr);
    const newEndDate = new Date(endDateStr);

    return this.workOrders.some(order => {
      // Skip the current order if editing
      if (excludeDocId && order.docId === excludeDocId) {
        return false;
      }
      // Only check orders for the same work center
      if (order.data.workCenterId !== workCenterId) {
        return false;
      }
      const existingStartDate = new Date(order.data.startDate);
      const existingEndDate = new Date(order.data.endDate);
      // Check for overlap: 
      // Overlap occurs if new start date is before existing end date 
      // AND new end date is after existing start date
      return (
        newStartDate < existingEndDate && 
        newEndDate > existingStartDate
      );
    });
  }

  private dateToNgbDateStruct(date: Date): { year: number; month: number; day: number } {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1, // NgbDateStruct uses 1-based months
      day: date.getDate()
    };
  }

  private removeExistingDropdown(): void {
    // Remove existing dropdown if it exists
    if (this.dropdownElement && this.dropdownElement.parentNode) {
      this.renderer.removeChild(this.dropdownElement.parentNode, this.dropdownElement);
      this.dropdownElement = null;
    }
    
    // Clean up outside click listener
    if (this.outsideClickHandler) {
      this.outsideClickHandler();
      this.outsideClickHandler = null;
    }
  }

}
