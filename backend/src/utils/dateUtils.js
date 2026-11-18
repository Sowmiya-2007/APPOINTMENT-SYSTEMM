/**
 * Parse time string "HH:MM" or "HH:MM:SS" into minutes since 00:00:00
 * @param {string} timeStr - e.g. "09:30" or "09:30:00"
 * @returns {number} minutes
 */
function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const parts = timeStr.split(':').map(Number);
  const hours = parts[0] || 0;
  const minutes = parts[1] || 0;
  return hours * 60 + minutes;
}

/**
 * Convert minutes since midnight into "HH:MM:SS" format
 * @param {number} minutes
 * @returns {string} e.g. "10:30:00"
 */
function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
}

/**
 * Format time to user-friendly "HH:MM AM/PM"
 * @param {string} timeStr
 * @returns {string} e.g. "10:30 AM"
 */
function formatTime12Hour(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

/**
 * Calculate end time by adding duration minutes to start time
 * @param {string} startTimeStr - "09:00:00"
 * @param {number} durationMinutes - e.g. 45
 * @returns {string} "09:45:00"
 */
function addMinutesToTime(startTimeStr, durationMinutes) {
  const startMin = timeToMinutes(startTimeStr);
  const endMin = startMin + parseInt(durationMinutes, 10);
  return minutesToTime(endMin);
}

/**
 * Get day of week (0 = Sunday, 1 = Monday, ... 6 = Saturday) for a "YYYY-MM-DD" date string
 * Using UTC / date parts to avoid timezone shifting
 * @param {string} dateStr
 * @returns {number} 0-6
 */
function getDayOfWeek(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  // Note: Date months are 0-indexed in JS
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCDay();
}

/**
 * Check if a date string "YYYY-MM-DD" is strictly before today
 * @param {string} dateStr
 * @returns {boolean}
 */
function isDateInPast(dateStr) {
  const today = new Date();
  const todayStr = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');

  return dateStr < todayStr;
}

/**
 * Check if date and time are in the past relative to current local time
 * @param {string} dateStr - "YYYY-MM-DD"
 * @param {string} timeStr - "HH:MM:SS" or "HH:MM"
 * @returns {boolean}
 */
function isDateTimeInPast(dateStr, timeStr) {
  const now = new Date();
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hour, min] = timeStr.split(':').map(Number);
  const appointmentDate = new Date(y, m - 1, d, hour, min, 0, 0);
  return appointmentDate.getTime() <= now.getTime();
}

/**
 * Normalize date to YYYY-MM-DD string
 * @param {Date|string} dateInput
 * @returns {string}
 */
function normalizeDate(dateInput) {
  if (typeof dateInput === 'string') {
    return dateInput.substring(0, 10);
  }
  const y = dateInput.getFullYear();
  const m = String(dateInput.getMonth() + 1).padStart(2, '0');
  const d = String(dateInput.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

module.exports = {
  timeToMinutes,
  minutesToTime,
  formatTime12Hour,
  addMinutesToTime,
  getDayOfWeek,
  isDateInPast,
  isDateTimeInPast,
  normalizeDate,
};
