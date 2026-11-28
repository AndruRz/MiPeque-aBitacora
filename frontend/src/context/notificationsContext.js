import { createContext } from 'react';

export const NotificationsContext = createContext(null);

export const DEFAULT_PREFS = { comments: true, announcements: true, daily: true, reminders: true, pending: true, hour: 9 };
