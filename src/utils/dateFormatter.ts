/**
 * Centralized date formatting utility
 * Converts ISO date strings from YYYY-MM-DD format to DD-MM-YYYY format
 */

/**
 * Formats a date value for display in tables
 * @param val - The value to format (can be any type)
 * @returns Formatted date string in DD-MM-YYYY format or original value
 */
export const formatDateForDisplay = (val: any): any => {
  if (val == null) return "";

  if (typeof val === "string") {
    const isoRegex = /^\d{4}-\d{2}-\d{2}/;
    if (isoRegex.test(val)) {
      const dateStr = val.substring(0, 10); // Get YYYY-MM-DD part
      const [year, month, day] = dateStr.split('-');
      return `${day}-${month}-${year}`; // Convert to DD-MM-YYYY
    }
  }

  return val;
};


// dayjs