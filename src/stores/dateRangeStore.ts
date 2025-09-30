// store/dateRangeStore.ts
import { create } from 'zustand';

// Type definition (optional for TS)
interface DateRangeState {
    startDate: string;
    endDate: string;
    setDates: (start: string, end: string) => void;
}

// Persist to localStorage (optional)
import { persist } from 'zustand/middleware';

export const useDateRangeStore = create(
    persist<DateRangeState>(
        (set, _) => ({
            startDate: '',
            endDate: '',
            setDates: (start: string, end: string) => {
                set({ startDate: start, endDate: end });
                // Optional: sync manually, but persist middleware handles this!
                // localStorage.setItem('startDate', start);
                // localStorage.setItem('endDate', end);
            },
        }),
        { name: 'date-range' } // the key for localStorage
    )
);
