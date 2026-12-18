/**
 * DENTFLOW – Appointment handler (Google Apps Script)
 * ---------------------------------------------------------------
 * The website is frontend-only. When a patient submits the booking form,
 * the browser POSTs to this script (deployed as a Web App). The script:
 *   1. validates the request and blocks double-booking (with a lock),
 *   2. writes a row to the "DENTFLOW – APPOINTMENT MANAGEMENT" sheet,
 *   3. emails the clinic, and the patient if they gave an email.
 *
 * Staff manage appointments directly in the sheet. Changing the
 * "Appointment Status" cell to Confirmed / Rescheduled / Cancelled
 * automatically emails the patient (installable trigger, see setup()).
 *
 * Email is sent with Resend (https://resend.com) when RESEND_API_KEY is set in
 * Project Settings → Script properties; otherwise (or if Resend fails) it falls back
 * to the clinic's Google account (MailApp). No API keys live in the website: the key
 * stays inside this script's properties, which only the clinic's account can read.
 *
 * Setup: see google-apps-script/README.md
 */

// ─── Configuration ─────────────────────────────────────────────
var CONFIG = {
  clinicName: "Dr. C. Marudhamani Dental Clinic",
  clinicEmail: "care@drmarudhamanidental.com", // receives every new request
  clinicPhone: "+91 95979 93355",
  clinicPhoneE164: "+919597993355",
  clinicAddress: "28 B, Periyar Mandram Building, Erode, Tamil Nadu 638001",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Dr.+C.+Marudhamani+Dental+Clinic+Erode",
  siteUrl: "https://drmarudhamani.in",
  hoursLabel: "Open all days, 10:00 AM – 9:30 PM · Closed 2nd & 4th Sundays",
  timezone: "Asia/Kolkata",
  open: "10:00",
  close: "21:30",
  slotMinutes: 30,
  maxDaysAhead: 60,
  minNoticeMinutes: 60,
  closedSundays: [2, 4],
  doctors: {
    "dr-c-marudhamani": "Dr. C. Marudhamani",
    "dr-m-sri-arun-karthik": "Dr. M. Sri Arun Karthik",
  },
  sheetName: "Appointments",
  maxPerMobilePerDay: 3,
};

// Columns 1–14 are the agreed sheet layout; 15–16 are working columns.
var HEADERS = [
  "Appointment ID", "Submission Date", "Patient Name", "Mobile Number", "Email", "Age",
  "Treatment Category", "Preferred Doctor", "Requested Date", "Requested Time",
  "Appointment Status", "Additional Message", "Confirmation Date", "Last Updated",
  "Assigned Doctor", "Email Log",
];
var COL = {}; HEADERS.forEach(function (h, i) { COL[h] = i + 1; });
var STATUSES = ["Pending", "Approved", "Confirmed", "Rescheduled", "Completed", "Cancelled", "No Show"];
var ACTIVE = ["Pending", "Approved", "Confirmed", "Rescheduled"];

// ─── Web App entry points ──────────────────────────────────────

/** GET ?action=slots&date=YYYY-MM-DD&doctor=any|id → booked times (no personal data). */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== "slots") return json_({ ok: true, service: "dentflow-appointments" });
  if (!validDate_(p.date)) return json_({ ok: false, error: "Invalid date." });
  var doctorIds = p.doctor && CONFIG.doctors[p.doctor] ? [p.doctor] : Object.keys(CONFIG.doctors);
  var booked = bookedByDoctor_(p.date);
  // A time is unavailable only when every candidate doctor is taken.
  var unavailable = allSlots_().filter(function (t) {
    return doctorIds.every(function (d) { return booked[d] && booked[d][t]; });
  });
  return json_({ ok: true, date: p.date, unavailable: unavailable });
}

/** POST (Content-Type text/plain, JSON body) → create an appointment request. */
function doPost(e) {
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "Invalid request." }); }

  // Honeypot: pretend success to bots.
  if (data.website) return json_({ ok: true, id: "DF-RECEIVED" });

  var v = validate_(data);
  if (v.errors) return json_({ ok: false, error: "Please correct the highlighted fields.", fieldErrors: v.errors });
  var a = v.value;

  var dateErr = checkDate_(a.date, a.time);
  if (dateErr) return json_({ ok: false, error: dateErr, fieldErrors: { date: dateErr } });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: "We are busy right now. Please try again in a moment." });
  try {
    var sheet = sheet_();
    var rows = activeRows_(sheet);

    var sameMobile = rows.filter(function (r) { return r.mobile === a.mobile && r.date === a.date; });
    if (sameMobile.length >= 1) {
      return json_({ ok: false, conflict: true, error: "You already have a request for this date. Please call us to change it." });
    }
    var todayCount = rows.filter(function (r) { return r.mobile === a.mobile && r.submitted.indexOf(todayIst_()) === 0; }).length;
    if (todayCount >= CONFIG.maxPerMobilePerDay) {
      return json_({ ok: false, error: "Too many requests from this number today. Please call the clinic." });
    }

    var candidates = a.doctor === "any" ? Object.keys(CONFIG.doctors) : [a.doctor];
    var assigned = null;
    for (var i = 0; i < candidates.length && !assigned; i++) {
      var taken = rows.some(function (r) { return r.doctorId === candidates[i] && r.date === a.date && r.time === a.time; });
      if (!taken) assigned = candidates[i];
    }
    if (!assigned) {
      return json_({ ok: false, conflict: true, error: "Sorry, that time was just taken. Please choose another slot.", fieldErrors: { time: "This slot was just taken." } });
    }

    var id = newId_(sheet);
    var now = nowIst_();
    var row = [];
    row[COL["Appointment ID"] - 1] = id;
    row[COL["Submission Date"] - 1] = now;
    row[COL["Patient Name"] - 1] = a.name;
    row[COL["Mobile Number"] - 1] = a.mobile;
    row[COL["Email"] - 1] = a.email;
    row[COL["Age"] - 1] = a.age;
    row[COL["Treatment Category"] - 1] = a.category;
    row[COL["Preferred Doctor"] - 1] = a.doctor === "any" ? "No preference" : CONFIG.doctors[a.doctor];
    row[COL["Requested Date"] - 1] = a.date;
    row[COL["Requested Time"] - 1] = time12_(a.time);
    row[COL["Appointment Status"] - 1] = "Pending";
    row[COL["Additional Message"] - 1] = a.message;
    row[COL["Confirmation Date"] - 1] = "";
    row[COL["Last Updated"] - 1] = now;
    row[COL["Assigned Doctor"] - 1] = CONFIG.doctors[assigned];
    row[COL["Email Log"] - 1] = "";
    sheet.appendRow(row);
    SpreadsheetApp.flush();
    var rowIndex = sheet.getLastRow();
    lock.releaseLock();

    var appt = rowToAppt_(sheet, rowIndex);
    sendAndLog_(sheet, rowIndex, "clinic_new_request", appt, CONFIG.clinicEmail);
    if (appt.email) sendAndLog_(sheet, rowIndex, "request_received", appt, appt.email);

    return json_({ ok: true, id: id, name: a.name, date: a.date, time: a.time, category: a.category, doctor: CONFIG.doctors[assigned] });
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

// ─── Status changes in the sheet → patient emails ──────────────

/** Installable "On edit" trigger (created by setup()). */
function onStatusEdit(e) {
  var range = e.range;
  var sheet = range.getSheet();
  if (sheet.getName() !== CONFIG.sheetName || range.getRow() < 2) return;
  if (range.getColumn() > COL["Appointment Status"] || range.getLastColumn() < COL["Appointment Status"]) {
    // Not a status edit: still stamp Last Updated for edits to data columns.
    if (range.getColumn() <= COL["Last Updated"]) stamp_(sheet, range.getRow(), range.getNumRows());
    return;
  }
  for (var r = range.getRow(); r < range.getRow() + range.getNumRows(); r++) {
    var status = String(sheet.getRange(r, COL["Appointment Status"]).getValue()).trim();
    stamp_(sheet, r, 1);
    if (status === "Confirmed") sheet.getRange(r, COL["Confirmation Date"]).setValue(nowIst_());
    var kind = { Confirmed: "confirmed", Rescheduled: "rescheduled", Cancelled: "cancelled" }[status];
    if (!kind) continue;
    var appt = rowToAppt_(sheet, r);
    if (appt.email) sendAndLog_(sheet, r, kind, appt, appt.email);
  }
}

/** Adds a "DENTFLOW" menu to the sheet (simple trigger, runs when the sheet opens). */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("DENTFLOW")
    .addItem("Resend patient email for selected row", "resendForSelectedRow")
    .addItem("Resend clinic alert for selected row", "resendClinicAlertForSelectedRow")
    .addSeparator()
    .addItem("Send test email to clinic", "sendTestEmail")
    .addToUi();
}

/** Re-sends the patient email that matches the selected row's current status. */
function resendForSelectedRow() {
  var sheet = sheet_();
  var r = sheet.getActiveRange().getRow();
  if (r < 2) return notify_("Select an appointment row first.");
  var appt = rowToAppt_(sheet, r);
  var kind = { Pending: "request_received", Approved: "request_received", Confirmed: "confirmed", Rescheduled: "rescheduled", Cancelled: "cancelled" }[appt.status];
  if (!appt.email) return notify_("This patient did not give an email address.");
  if (!kind) return notify_("There is no patient email for the status \"" + appt.status + "\".");
  notify_("Patient email (" + kind + "): " + sendAndLog_(sheet, r, kind, appt, appt.email));
}

/** Re-sends the "new request" alert for the selected row to the clinic inbox. */
function resendClinicAlertForSelectedRow() {
  var sheet = sheet_();
  var r = sheet.getActiveRange().getRow();
  if (r < 2) return notify_("Select an appointment row first.");
  notify_("Clinic alert: " + sendAndLog_(sheet, r, "clinic_new_request", rowToAppt_(sheet, r), CONFIG.clinicEmail));
}

/** Sends a sample email to the clinic address to check the Resend / Gmail setup. */
function sendTestEmail() {
  var sample = { id: "DF-TEST-0000", name: "Test Patient", mobile: "+919800000000", email: "", age: "", category: "General Dentistry",
    preferred: "No preference", doctor: "To be assigned", date: todayIst_(), time: "10:00 AM", status: "Pending", message: "Test email — please ignore.", submitted: nowIst_() };
  var mail = renderEmail_("clinic_new_request", sample);
  mail.subject = "[TEST] " + mail.subject;
  notify_("Test email to " + CONFIG.clinicEmail + ": " + deliver_(CONFIG.clinicEmail, mail, ""));
}

/** Shows a message in the sheet when run from the menu; logs it when run from the editor. */
function notify_(msg) {
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
}

// ─── One-time setup ────────────────────────────────────────────

/** Run once from the Apps Script editor: formats the sheet and installs the edit trigger. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(CONFIG.timezone);
  if (!/DENTFLOW/.test(ss.getName())) ss.rename("DENTFLOW – APPOINTMENT MANAGEMENT");
  var sheet = ss.getSheetByName(CONFIG.sheetName) || ss.insertSheet(CONFIG.sheetName);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight("bold").setBackground("#183448").setFontColor("#F7F5F0").setWrap(true);
  sheet.setFrozenRows(1);
  // Keep IDs, phones, dates and times as plain text so Sheets never reformats them.
  ["Appointment ID", "Submission Date", "Mobile Number", "Requested Date", "Requested Time", "Confirmation Date", "Last Updated"].forEach(function (h) {
    sheet.getRange(2, COL[h], sheet.getMaxRows() - 1, 1).setNumberFormat("@");
  });
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sheet.getRange(2, COL["Appointment Status"], sheet.getMaxRows() - 1, 1).setDataValidation(rule);
  var colours = { Pending: "#FFF4D6", Approved: "#E3F0FF", Confirmed: "#DDF2E6", Rescheduled: "#EDE4FA", Completed: "#ECEFF1", Cancelled: "#FBE3DE", "No Show": "#F2E6D8" };
  var statusRange = sheet.getRange(2, COL["Appointment Status"], sheet.getMaxRows() - 1, 1);
  sheet.setConditionalFormatRules(Object.keys(colours).map(function (s) {
    return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colours[s]).setRanges([statusRange]).build();
  }));
  sheet.setColumnWidths(1, HEADERS.length, 140);
  sheet.setColumnWidth(COL["Additional Message"], 260);
  sheet.setColumnWidth(COL["Email Log"], 280);
  if (!sheet.getFilter()) sheet.getRange(1, 1, sheet.getMaxRows(), HEADERS.length).createFilter();

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "onStatusEdit") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("onStatusEdit").forSpreadsheet(ss).onEdit().create();
  onOpen();
  Logger.log("Setup complete. Now deploy as a Web App (Execute as: Me, Who has access: Anyone).");
}

// ─── Validation & helpers ──────────────────────────────────────

function validate_(d) {
  var e = {};
  var str = function (x) { return typeof x === "string" ? x.trim() : ""; };
  var name = str(d.name);
  if (name.length < 2 || name.length > 80 || /[<>{}=]/.test(name)) e.name = "Please enter the patient's full name.";
  var digits = str(d.mobile).replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 12 && digits.indexOf("91") === 0) digits = digits.slice(2);
  if (!/^[6-9]\d{9}$/.test(digits)) e.mobile = "Enter a valid 10-digit Indian mobile number.";
  var email = str(d.email);
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120)) e.email = "Enter a valid email address.";
  var age = str(String(d.age == null ? "" : d.age));
  if (age && (!/^\d{1,3}$/.test(age) || Number(age) > 120)) e.age = "Enter a valid age.";
  var category = str(d.category);
  if (category.length < 2 || category.length > 80) e.category = "Choose a treatment or consultation.";
  var doctor = str(d.doctor) || "any";
  if (doctor !== "any" && !CONFIG.doctors[doctor]) e.doctor = "Choose a doctor.";
  if (!validDate_(str(d.date))) e.date = "Choose a date.";
  if (allSlots_().indexOf(str(d.time)) < 0) e.time = "Choose a time slot.";
  var message = str(d.message);
  if (message.length > 500) e.message = "Keep the message under 500 characters.";
  if (d.consent !== true) e.consent = "Please accept the privacy notice to continue.";
  if (Object.keys(e).length) return { errors: e };
  return { value: {
    name: noFormula_(name), mobile: "+91" + digits, email: email, age: age ? Number(age) : "", category: noFormula_(category),
    doctor: doctor, date: str(d.date), time: str(d.time), message: noFormula_(message),
  } };
}

/** Stop spreadsheet formula injection from free-text fields. */
function noFormula_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function validDate_(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return false;
  var d = new Date(s + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function checkDate_(date, time) {
  var today = todayIst_();
  if (date < today) return "That date has passed.";
  var max = new Date(today + "T00:00:00Z"); max.setUTCDate(max.getUTCDate() + CONFIG.maxDaysAhead);
  if (date > max.toISOString().slice(0, 10)) return "Appointments can be requested up to " + CONFIG.maxDaysAhead + " days ahead.";
  var d = new Date(date + "T00:00:00Z");
  if (d.getUTCDay() === 0 && CONFIG.closedSundays.indexOf(Math.ceil(d.getUTCDate() / 7)) >= 0) return "The clinic is closed on this day (2nd and 4th Sundays).";
  if (date === today) {
    var nowMin = Number(Utilities.formatDate(new Date(), CONFIG.timezone, "H")) * 60 + Number(Utilities.formatDate(new Date(), CONFIG.timezone, "m"));
    if (toMin_(time) < nowMin + CONFIG.minNoticeMinutes) return "Please choose a later time today, or another day.";
  }
  return null;
}

function toMin_(t) { var p = t.split(":"); return Number(p[0]) * 60 + Number(p[1]); }
function pad_(n) { return (n < 10 ? "0" : "") + n; }
function allSlots_() {
  var out = [];
  for (var m = toMin_(CONFIG.open); m + CONFIG.slotMinutes <= toMin_(CONFIG.close); m += CONFIG.slotMinutes) out.push(pad_(Math.floor(m / 60)) + ":" + pad_(m % 60));
  return out;
}
function time12_(t) { var h = Number(t.split(":")[0]); return ((h + 11) % 12 + 1) + ":" + t.split(":")[1] + " " + (h >= 12 ? "PM" : "AM"); }
function time24_(t) {
  var m = String(t).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return String(t);
  var h = Number(m[1]) % 12 + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return pad_(h) + ":" + m[2];
}
function nowIst_() { return Utilities.formatDate(new Date(), CONFIG.timezone, "yyyy-MM-dd HH:mm"); }
function todayIst_() { return Utilities.formatDate(new Date(), CONFIG.timezone, "yyyy-MM-dd"); }
function dateLong_(s) { return Utilities.formatDate(new Date(s + "T12:00:00Z"), "UTC", "EEEE, d MMMM yyyy"); }
function cellText_(v) { return v instanceof Date ? Utilities.formatDate(v, CONFIG.timezone, "yyyy-MM-dd") : String(v == null ? "" : v).trim(); }

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CONFIG.sheetName);
  if (!sheet) throw new Error("Run setup() first.");
  return sheet;
}

function doctorIdByName_(name) {
  for (var id in CONFIG.doctors) if (CONFIG.doctors[id] === name) return id;
  return null;
}

function activeRows_(sheet) {
  var n = sheet.getLastRow() - 1;
  if (n < 1) return [];
  return sheet.getRange(2, 1, n, HEADERS.length).getValues().map(function (r) {
    return {
      status: cellText_(r[COL["Appointment Status"] - 1]),
      mobile: cellText_(r[COL["Mobile Number"] - 1]).replace(/^'/, ""),
      date: cellText_(r[COL["Requested Date"] - 1]),
      time: time24_(cellText_(r[COL["Requested Time"] - 1])),
      submitted: cellText_(r[COL["Submission Date"] - 1]),
      doctorId: doctorIdByName_(cellText_(r[COL["Assigned Doctor"] - 1])),
    };
  }).filter(function (r) { return ACTIVE.indexOf(r.status) >= 0; });
}

function bookedByDoctor_(date) {
  var out = {};
  activeRows_(sheet_()).forEach(function (r) {
    if (r.date !== date || !r.doctorId) return;
    out[r.doctorId] = out[r.doctorId] || {};
    out[r.doctorId][r.time] = true;
  });
  return out;
}

function newId_(sheet) {
  var existing = {};
  var n = sheet.getLastRow() - 1;
  if (n > 0) sheet.getRange(2, 1, n, 1).getValues().forEach(function (r) { existing[r[0]] = true; });
  var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var prefix = "DF-" + Utilities.formatDate(new Date(), CONFIG.timezone, "yyMMdd") + "-";
  for (var tries = 0; tries < 20; tries++) {
    var s = "";
    for (var i = 0; i < 4; i++) s += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    if (!existing[prefix + s]) return prefix + s;
  }
  throw new Error("Could not allocate an appointment ID.");
}

function stamp_(sheet, row, count) {
  sheet.getRange(row, COL["Last Updated"], count, 1).setValue(nowIst_());
}

function rowToAppt_(sheet, r) {
  var v = sheet.getRange(r, 1, 1, HEADERS.length).getValues()[0];
  var get = function (h) { return cellText_(v[COL[h] - 1]); };
  return {
    id: get("Appointment ID"), name: get("Patient Name"), mobile: get("Mobile Number").replace(/^'/, ""),
    email: get("Email"), age: get("Age"), category: get("Treatment Category"), preferred: get("Preferred Doctor"),
    doctor: get("Assigned Doctor") || "To be assigned", date: get("Requested Date"), time: get("Requested Time"),
    status: get("Appointment Status"), message: get("Additional Message").replace(/^'/, ""), submitted: get("Submission Date"),
  };
}

// ─── Email ─────────────────────────────────────────────────────

function sendAndLog_(sheet, row, kind, appt, to) {
  var result;
  try {
    var mail = renderEmail_(kind, appt);
    var replyTo = kind === "clinic_new_request" ? (appt.email || "") : CONFIG.clinicEmail;
    result = deliver_(to, mail, replyTo);
  } catch (err) {
    result = "FAILED (" + String(err && err.message || err).slice(0, 120) + ")";
  }
  var cell = sheet.getRange(row, COL["Email Log"]);
  var prev = String(cell.getValue() || "");
  cell.setValue((prev ? prev + "\n" : "") + nowIst_() + " " + kind + " → " + (kind === "clinic_new_request" ? "clinic" : "patient") + ": " + result);
  return result;
}

/** Sends one email: Resend first (if configured), Gmail/MailApp as the fallback. Returns a log line. */
function deliver_(to, mail, replyTo) {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty("RESEND_API_KEY");
  var from = props.getProperty("RESEND_FROM"); // e.g. "Dr. C. Marudhamani Dental Clinic <appointments@drmarudhamani.in>"
  var resendError = "";
  if (key && from) {
    var payload = { from: from, to: [to], subject: mail.subject, html: mail.html, text: mail.text };
    if (replyTo) payload.reply_to = replyTo;
    var res = UrlFetchApp.fetch("https://api.resend.com/emails", {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + key },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });
    var code = res.getResponseCode();
    if (code >= 200 && code < 300) {
      var id = "";
      try { id = JSON.parse(res.getContentText()).id || ""; } catch (e) {}
      return "sent via Resend" + (id ? " (" + id + ")" : "");
    }
    resendError = "Resend " + code + ": " + res.getContentText().slice(0, 100);
    if (props.getProperty("RESEND_NO_FALLBACK") === "true") throw new Error(resendError);
  }
  var opts = { to: to, subject: mail.subject, body: mail.text, htmlBody: mail.html, name: CONFIG.clinicName };
  if (replyTo) opts.replyTo = replyTo;
  MailApp.sendEmail(opts);
  return "sent via Gmail" + (resendError ? " (fallback — " + resendError + ")" : "");
}

function esc_(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
}

function layout_(eyebrow, title, intro, rows, cta, body) {
  var C = { ivory: "#F7F5F0", navy: "#183448", teal: "#4F7C76", grey: "#6B7378", line: "#E4DFD4" };
  var rowHtml = rows.map(function (r) {
    return '<tr><td style="padding:10px 0;border-bottom:1px solid ' + C.line + ';color:' + C.grey + ';font-size:13px;width:42%;">' + esc_(r[0]) +
      '</td><td style="padding:10px 0;border-bottom:1px solid ' + C.line + ';color:' + C.navy + ';font-size:14px;font-weight:600;">' + esc_(r[1]) + "</td></tr>";
  }).join("");
  var ctaHtml = cta ? '<tr><td style="padding:28px 0 4px;"><a href="' + esc_(cta.href) + '" style="display:inline-block;background:' + C.navy + ";color:" + C.ivory +
    ';text-decoration:none;font-size:12px;letter-spacing:2px;text-transform:uppercase;padding:14px 26px;border-radius:999px;">' + esc_(cta.label) + "</a></td></tr>" : "";
  var bodyHtml = body ? '<tr><td style="padding-top:20px;font-size:14px;line-height:1.65;color:' + C.grey + ';">' + body + "</td></tr>" : "";
  return '<!doctype html><html><body style="margin:0;padding:0;background:' + C.ivory + ';font-family:Inter,-apple-system,Segoe UI,Roboto,Arial,sans-serif;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + C.ivory + ';padding:32px 12px;"><tr><td align="center">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">' +
    '<tr><td style="padding:0 8px 20px;font-size:15px;font-weight:600;color:' + C.navy + ';">' + esc_(CONFIG.clinicName) + "</td></tr>" +
    '<tr><td style="background:#FFFFFF;border:1px solid ' + C.line + ';border-radius:20px;padding:36px 32px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    '<tr><td style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:' + C.teal + ';font-weight:600;">' + esc_(eyebrow) + "</td></tr>" +
    '<tr><td style="padding-top:12px;font-size:26px;line-height:1.2;color:' + C.navy + ';">' + esc_(title) + "</td></tr>" +
    '<tr><td style="padding-top:14px;font-size:15px;line-height:1.65;color:' + C.grey + ';">' + intro + "</td></tr>" +
    '<tr><td style="padding-top:22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rowHtml + "</table></td></tr>" +
    bodyHtml + ctaHtml + "</table></td></tr>" +
    '<tr><td style="padding:22px 8px;font-size:12px;line-height:1.7;color:' + C.grey + ';">' + esc_(CONFIG.clinicName) + "<br>" + esc_(CONFIG.clinicAddress) + "<br>" +
    '<a href="tel:' + CONFIG.clinicPhoneE164 + '" style="color:' + C.navy + ';">' + esc_(CONFIG.clinicPhone) + "</a> · " + esc_(CONFIG.clinicEmail) + "<br>" + esc_(CONFIG.hoursLabel) +
    "</td></tr></table></td></tr></table></body></html>";
}

function text_(title, intro, rows, extra) {
  var strip = function (s) { return String(s).replace(/<[^>]+>/g, ""); };
  return [CONFIG.clinicName, "", title, "", strip(intro), ""].concat(rows.map(function (r) { return r[0] + ": " + r[1]; }))
    .concat(extra ? ["", strip(extra)] : []).concat(["", CONFIG.clinicPhone + " · " + CONFIG.clinicEmail, CONFIG.clinicAddress, CONFIG.hoursLabel]).join("\n");
}

function renderEmail_(kind, a) {
  var first = esc_(a.name.split(" ")[0]);
  var when = [["Date", dateLong_(a.date)], ["Time", a.time]];
  var callLine = 'Need to change something? Call <a href="tel:' + CONFIG.clinicPhoneE164 + '">' + esc_(CONFIG.clinicPhone) + "</a> and quote your reference.";
  var directions = { label: "Get directions", href: CONFIG.mapsUrl };
  var t, intro, rows;
  switch (kind) {
    case "request_received":
      t = "We have received your request";
      intro = "Hello " + first + ", thank you for choosing " + esc_(CONFIG.clinicName) + ". <strong>This is not yet a confirmed appointment.</strong> Our team will check availability and call or message you to confirm.";
      rows = [["Reference", a.id], ["Patient", a.name]].concat(when).concat([["Treatment", a.category], ["Preferred doctor", a.preferred]]);
      return { subject: "Your Dental Appointment Request – " + CONFIG.clinicName, html: layout_("Request received", t, intro, rows, null, callLine), text: text_(t, intro, rows, callLine) };
    case "clinic_new_request":
      t = "New appointment request";
      intro = "A new request was submitted on the website. Open the sheet and set the status after calling the patient.";
      rows = [["Reference", a.id], ["Patient", a.name], ["Mobile", a.mobile], ["Email", a.email || "—"], ["Age", a.age || "—"]].concat(when)
        .concat([["Treatment", a.category], ["Preferred doctor", a.preferred], ["Slot held for", a.doctor], ["Message", a.message || "—"], ["Submitted", a.submitted + " IST"]]);
      var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
      return { subject: "New Appointment Request – " + a.name, html: layout_("Action needed", t, intro, rows, { label: "Open appointment sheet", href: sheetUrl }), text: text_(t, intro, rows, "Sheet: " + sheetUrl) };
    case "confirmed":
      t = "Your appointment is confirmed";
      intro = "Hello " + first + ", we look forward to seeing you. Please arrive 10 minutes early and bring any previous dental records.";
      rows = [["Reference", a.id]].concat(when).concat([["Doctor", a.doctor], ["Treatment", a.category], ["Address", CONFIG.clinicAddress], ["Phone", CONFIG.clinicPhone]]);
      return { subject: "Appointment Confirmed – " + CONFIG.clinicName, html: layout_("Confirmed", t, intro, rows, directions), text: text_(t, intro, rows, "Directions: " + CONFIG.mapsUrl) };
    case "rescheduled":
      t = "Your appointment has been rescheduled";
      intro = "Hello " + first + ", your appointment time has changed. The new details are below.";
      rows = [["Reference", a.id]].concat(when).concat([["Doctor", a.doctor], ["Treatment", a.category]]);
      return { subject: "Appointment Rescheduled – " + CONFIG.clinicName, html: layout_("Rescheduled", t, intro, rows, directions, callLine), text: text_(t, intro, rows, callLine) };
    case "cancelled":
      t = "Your appointment has been cancelled";
      intro = "Hello " + first + ", your appointment below has been cancelled. We would be happy to find you another time.";
      rows = [["Reference", a.id]].concat(when).concat([["Treatment", a.category]]);
      return { subject: "Appointment Cancelled – " + CONFIG.clinicName, html: layout_("Cancelled", t, intro, rows, { label: "Request a new time", href: CONFIG.siteUrl + "/appointment" }), text: text_(t, intro, rows) };
  }
  throw new Error("Unknown email kind " + kind);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
