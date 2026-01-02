


# TimelineProject

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.4.

## To Start

run the following command to install dependencies:

```bash
npm install
```

## Development server

To start a local development server, run:

```bash
ng serve
```

or

```bash
npm start
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Project Overview

This project implements a manufacturing timeline visualization system using FullCalendar with Angular. The goal was to create a simpler, scalable, and well-organized project that displays work orders across different work centers with proper date management and status tracking.

### Libraries

#### **Core Libraries:**
- **FullCalendar** - Primary calendar component for timeline visualization
  - *Why*: Provides robust timeline/resource scheduling with built-in event management
  - *Features*: Resource timeline view, event rendering, date navigation, drag-drop support

- **Angular Forms (Reactive)** - Form handling for work order creation/editing
  - *Why*: Type-safe form validation and dynamic form controls
  - *Features*: FormBuilder, validators, form groups

#### **UI Libraries:**
- **NG Bootstrap** - UI component library
  - *Why*: Consistent design system with pre-built components
  - *Features*: Grid system, modals, form controls, responsive design

- **NG Select** - Advanced dropdown component
  - *Why*: Better UX than native select with search and styling
  - *Features*: Custom templates, multi-select, async options, keyboard navigation

#### **Styling:**
- **SCSS with CSS Variables** - Maintainable styling approach
  - *Why*: Centralized design tokens and theme consistency
  - *Features*: Color variables, spacing scales, component-specific styles

### Key Features Implemented

1. **Timeline Views**: Day, Week, and Month perspectives with proper date calculations
2. **Work Order Management**: Create, edit, and delete work orders with form validation
3. **Status Tracking**: Visual status badges (Open, In Progress, Complete, Blocked)
4. **Resource Management**: Work centers with capacity planning
5. **Non-overlapping Validation**: Ensures no conflicting work orders per work center
6. **Responsive Design**: Mobile-friendly interface with proper breakpoints
7. **Accessibility**: ARIA labels and keyboard navigation support

### Architecture Decisions

- **Component-based structure**: Modular, reusable components
- **Static configuration**: Centralized settings in `static.ts`
- **Type safety**: Full TypeScript implementation with strict typing
- **Performance**: Lazy loading and optimized rendering

The project evolved from what initially appeared to be a simple timeline into a sophisticated manufacturing scheduling system. The key insight was choosing the right dependencies from the start - FullCalendar provided the complex calendar foundation needed, while NG Bootstrap and NG Select offered the UI components that could handle the manufacturing workflow requirements. What seemed straightforward became complex when handling date calculations across different timeline views and ensuring business rules like non-overlapping work orders were properly enforced.