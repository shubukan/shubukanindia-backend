// util/windowDates.js
// Evaluation windows are chosen as calendar days ("yyyy-mm-dd") by an admin in
// India. `new Date("2026-12-20")` would read that as midnight UTC (05:30 IST),
// so a window opened "today" stays shut until 05:30 and loses most of its last
// day. These helpers pin date-only values to whole days in India Standard Time.
// IST has no daylight saving, so a fixed +05:30 offset is exact.

const IST_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

function parseWindowDate(value, boundary) {
  if (typeof value === "string" && DATE_ONLY.test(value)) {
    const time = boundary === "end" ? "23:59:59.999" : "00:00:00.000";
    const date = new Date(`${value}T${time}${IST_OFFSET}`);
    // Reject impossible days such as 2026-02-31 instead of letting them roll over.
    return toIstDateString(date) === value ? date : new Date(NaN);
  }
  return new Date(value);
}

// First moment of the start day, in IST.
const parseWindowStart = (value) => parseWindowDate(value, "start");

// Last moment of the end day, in IST.
const parseWindowEnd = (value) => parseWindowDate(value, "end");

// "yyyy-mm-dd" for the IST calendar day a timestamp falls on.
function toIstDateString(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

// Human date for emails ("20 Dec 2026"), always in IST whatever the server's zone.
function formatIstDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

module.exports = { parseWindowStart, parseWindowEnd, toIstDateString, formatIstDate, IST_TIME_ZONE };
