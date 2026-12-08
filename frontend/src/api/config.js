export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

export const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];
