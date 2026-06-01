/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Format a number as Indonesian Rupiah currency
 * @param value Nominal value
 * @param compact If true, formats as compact string (e.g., 12.5 Jt or 500 Rb)
 */
export const formatRupiah = (value: number, compact = false): string => {
  if (isNaN(value)) value = 0;
  
  if (compact) {
    const isNegative = value < 0;
    const absValue = Math.abs(value);
    
    let formatted = '';
    if (absValue >= 1000000000) {
      formatted = `${(absValue / 1000000000).toFixed(1).replace('.', ',')} M`;
    } else if (absValue >= 1000000) {
      formatted = `${(absValue / 1000000).toFixed(1).replace('.', ',')} Jt`;
    } else if (absValue >= 1000) {
      formatted = `${(absValue / 1000).toFixed(0)} Rb`;
    } else {
      formatted = `${absValue}`;
    }
    
    // Remove trailing ,0 if present
    formatted = formatted.replace(',0', '');
    return `${isNegative ? '-' : ''}\u200BRp\u00A0${formatted}`;
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

/**
 * Format string datetime into human-friendly Indonesian string
 */
export const formatTanggal = (isoString: string): string => {
  try {
    const date = new Date(isoString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    // Reset times to compare dates only
    const dDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const dYesterday = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

    if (dDate.getTime() === dToday.getTime()) {
      return 'Hari ini';
    } else if (dDate.getTime() === dYesterday.getTime()) {
      return 'Kemarin';
    }

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return isoString;
  }
};

/**
 * Format date to full format (e.g. Monday, 01 June 2026)
 */
export const formatTanggalLengkap = (isoString: string): string => {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch (e) {
    return isoString;
  }
};

/**
 * Calculate the date range for the current billing cycle month based on startDay.
 */
export const getBillingCycleRange = (startDay: number, dateRef: Date = new Date()): { start: Date; end: Date } => {
  const year = dateRef.getFullYear();
  const month = dateRef.getMonth();
  const todayDate = dateRef.getDate();

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

  if (startDay <= 1) {
    // Standard calendar month
    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }

  // Custom cycle (e.g., starts on 25th)
  // If today is June 1st (which is < 25), start of period is May 25, end is June 24.
  // If today is June 26th (which is >= 25), start of period is June 25, end is July 24.
  if (todayDate < startDay) {
    // Current period started in the previous month
    const startMonth = month - 1;
    const startMonthYear = startMonth < 0 ? year - 1 : year;
    const startMonthIndex = startMonth < 0 ? 11 : startMonth;
    const maxDaysStart = getDaysInMonth(startMonthYear, startMonthIndex);
    const actualStartDay = Math.min(startDay, maxDaysStart);

    const start = new Date(startMonthYear, startMonthIndex, actualStartDay, 0, 0, 0, 0);

    const maxDaysEnd = getDaysInMonth(year, month);
    const actualEndDay = Math.min(startDay - 1, maxDaysEnd);
    const end = new Date(year, month, actualEndDay, 23, 59, 59, 999);

    return { start, end };
  } else {
    // Current period started in the current month
    const maxDaysStart = getDaysInMonth(year, month);
    const actualStartDay = Math.min(startDay, maxDaysStart);

    const start = new Date(year, month, actualStartDay, 0, 0, 0, 0);

    const endMonth = month + 1;
    const endMonthYear = endMonth > 11 ? year + 1 : year;
    const endMonthIndex = endMonth > 11 ? 0 : endMonth;
    const maxDaysEnd = getDaysInMonth(endMonthYear, endMonthIndex);
    const actualEndDay = Math.min(startDay - 1, maxDaysEnd);
    const end = new Date(endMonthYear, endMonthIndex, actualEndDay, 23, 59, 59, 999);

    return { start, end };
  }
};

/**
 * Check if a transaction date falls in the current billing cycle range
 */
export const isInBillingCycle = (trxDateIso: string, startDay: number, dateRef: Date = new Date()): boolean => {
  const trxDate = new Date(trxDateIso);
  const { start, end } = getBillingCycleRange(startDay, dateRef);
  return trxDate >= start && trxDate <= end;
};

/**
 * Generates a unique transfer group ID to pair 2-baris transfers
 */
export const generateGroupId = (): string => {
  return `trf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
