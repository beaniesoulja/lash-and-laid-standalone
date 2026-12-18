const isArabic = document.documentElement.lang.startsWith('ar');
const strings = isArabic ? {
  menuOpen: 'افتحي القائمة',
  menuClose: 'اقفلي القائمة',
  required: 'كملي كل الحقول المطلوبة، بما فيها تأكيد طلب الموعد، وبعدين اضغطي إرسال تاني.',
  saving: 'بنحفظ طلبك…',
  savingStatus: 'بنحفظ طلب الحجز بتاعك بأمان.',
  save: 'احفظي طلب الحجز',
  genericError: 'مقدرناش نأكد طلبك. كلمينا قبل ما تحاولي تاني.',
  uncertainError: 'مقدرناش نتأكد إن طلبك اتحفظ ولا لأ. كلمينا قبل ما تبعتي تاني.',
  warningPhoto: 'طلبك اتحفظ، بس فيه مشكلة في رفع الصور الاختيارية. ابعتيلنا صور الإلهام على طول.',
  chooseDate: 'اختاري تاريخ الموعد.',
  datePlaceholder: 'اختاري التاريخ',
  dateOpen: 'افتحي التقويم',
  previousMonth: 'الشهر السابق',
  nextMonth: 'الشهر التالي',
  calendarLabel: 'اختاري تاريخ الموعد',
  weekdays: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
  weekStartsOn: 6,
  dateLocale: 'ar-EG-u-nu-latn'
} : {
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  required: 'Please fill in all required fields, including the confirmation checkbox, then tap submit again.',
  saving: 'Saving your request…',
  savingStatus: 'Securely saving your booking request.',
  save: 'Save booking request',
  genericError: 'We could not confirm your request. Please contact us before trying again.',
  uncertainError: 'We could not confirm whether your request was saved. Please contact us before submitting again.',
  warningPhoto: 'Your request was saved, but an optional photo upload needs attention. Please send any inspiration photos directly to us.',
  chooseDate: 'Please choose an appointment date.',
  datePlaceholder: 'Choose a date',
  dateOpen: 'Open calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  calendarLabel: 'Choose appointment date',
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  weekStartsOn: 0,
  dateLocale: 'en-EG'
};
const serverErrorTextAr = {
  'Please enter your full name': 'اكتبي اسمك بالكامل.',
  'Please enter a valid WhatsApp number': 'اكتبي رقم واتساب صحيح.',
  'Please enter a valid email address': 'اكتبي بريد إلكتروني صحيح.',
  'Please choose a service': 'اختاري الخدمة.',
  'Please choose a date within the next 90 days': 'اختاري تاريخ خلال الـ 90 يوم الجاية.',
  'Please confirm the appointment request': 'أكدي إنك فاهمة إن ده طلب موعد مش تأكيد.',
  'Please choose no more than 3 photos': 'اختاري 3 صور كحد أقصى.',
  'Photos must be JPEG, PNG, or WebP and no larger than 10 MB each': 'الصور لازم JPEG أو PNG أو WebP وبحد أقصى 10 ميجا للصورة.',
  'Too many booking attempts. Please wait a few minutes and try again.': 'جربتي تحجزي كذا مرة. استني دقايق وجربي تاني.'
};

const bookingDialog = document.querySelector('#bookingDialog');
const bookingForm = document.querySelector('#bookingForm');
const bookingDate = bookingForm?.elements.date;
const bookingDateDisplay = bookingForm?.querySelector('#bookingDateDisplay');
const bookingDateToggle = bookingDialog?.querySelector('[data-date-toggle]');
const bookingCalendar = bookingDialog?.querySelector('#bookingCalendar');
const bookingCalendarTitle = bookingCalendar?.querySelector('[data-calendar-title]');
const bookingCalendarWeekdays = bookingCalendar?.querySelector('[data-calendar-weekdays]');
const bookingCalendarGrid = bookingCalendar?.querySelector('[data-calendar-grid]');
const bookingCalendarPrev = bookingCalendar?.querySelector('[data-calendar-prev]');
const bookingCalendarNext = bookingCalendar?.querySelector('[data-calendar-next]');
const bookingStatus = bookingDialog?.querySelector('[data-booking-status]');
const bookingSuccess = bookingDialog?.querySelector('[data-booking-success]');
const bookingReference = bookingDialog?.querySelector('[data-booking-reference]');
const bookingWarning = bookingDialog?.querySelector('[data-booking-warning]');
const bookingWhatsapp = bookingDialog?.querySelector('[data-booking-whatsapp]');
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#navMenu');
let bookingTrigger = null;
let bookingScrollY = 0;
let bookingPending = false;
let bookingDateBounds = null;
let calendarView = null;
let calendarOpen = false;

const campaignFields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const campaignParams = new URLSearchParams(window.location.search);
let campaign = {};
try {
  campaign = JSON.parse(sessionStorage.getItem('lashCampaign') || '{}');
} catch (_) {
  campaign = {};
}
if (!campaign || typeof campaign !== 'object' || Array.isArray(campaign)) campaign = {};
campaign = Object.fromEntries(campaignFields.filter(field => typeof campaign[field] === 'string')
  .map(field => [field, campaign[field].trim().slice(0, 120)]));
if (campaignFields.some(field => campaignParams.has(field))) {
  campaign = Object.fromEntries(campaignFields.map(field => [field, (campaignParams.get(field) || '').trim().slice(0, 120)]));
  try { sessionStorage.setItem('lashCampaign', JSON.stringify(campaign)); } catch (_) { /* Storage may be unavailable. */ }
}

function trackBooking(eventName, details = {}) {
  window.LashTracking?.track(eventName, details);
}

function closeMenu() {
  navMenu?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', strings.menuOpen);
}

menuToggle?.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? strings.menuClose : strings.menuOpen);
});
navMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!event.target.closest('.nav')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

function localDateValue(date) {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const value = type => parts.find(part => part.type === type).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

function parseLocalDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function isoDateValue(date) {
  const pad = number => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatBookingDate(date) {
  return new Intl.DateTimeFormat(strings.dateLocale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(date);
}

function formatCalendarMonth(year, month) {
  return new Intl.DateTimeFormat(strings.dateLocale, { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
}

function prepareBookingCalendar() {
  if (!bookingDate) return;
  const today = localDateValue(new Date());
  const finalDay = new Date(`${today}T00:00:00Z`);
  finalDay.setUTCDate(finalDay.getUTCDate() + Number(bookingDialog?.dataset.bookingWindow || 90));
  bookingDateBounds = { min: today, max: finalDay.toISOString().slice(0, 10) };
  if (bookingDate.value && (bookingDate.value < bookingDateBounds.min || bookingDate.value > bookingDateBounds.max)) {
    bookingDate.value = '';
    if (bookingDateDisplay) bookingDateDisplay.value = '';
  }
}

function setCalendarTabStop(isoValue) {
  bookingCalendarGrid?.querySelectorAll('.booking-calendar-day').forEach(button => {
    button.tabIndex = button.dataset.date === isoValue ? 0 : -1;
  });
}

function renderCalendar() {
  if (!bookingCalendar || !bookingCalendarGrid || !bookingCalendarTitle || !calendarView) return;
  const { year, month } = calendarView;
  const bounds = bookingDateBounds || { min: '', max: '' };
  const today = localDateValue(new Date());
  bookingCalendarTitle.textContent = formatCalendarMonth(year, month);
  bookingCalendarGrid.replaceChildren();

  const firstWeekday = new Date(year, month, 1).getDay();
  const offset = (firstWeekday - strings.weekStartsOn + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let index = 0; index < offset; index += 1) {
    const blank = document.createElement('span');
    blank.className = 'booking-calendar-blank';
    blank.setAttribute('aria-hidden', 'true');
    bookingCalendarGrid.append(blank);
  }

  const selected = bookingDate?.value || '';
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  let focusValue = '';
  let firstAvailable = '';
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const value = isoDateValue(date);
    const disabled = (bounds.min && value < bounds.min) || (bounds.max && value > bounds.max);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'booking-calendar-day';
    button.dataset.date = value;
    button.textContent = String(day);
    button.setAttribute('aria-label', formatBookingDate(date));
    button.setAttribute('aria-pressed', String(value === selected));
    if (value === today) button.setAttribute('aria-current', 'date');
    button.disabled = disabled;
    button.tabIndex = -1;
    if (!disabled && !firstAvailable) firstAvailable = value;
    button.addEventListener('click', () => selectCalendarDate(value));
    bookingCalendarGrid.append(button);
  }
  if (selected.startsWith(monthPrefix) && selected >= bounds.min && selected <= bounds.max) focusValue = selected;
  else if (today.startsWith(monthPrefix) && today >= bounds.min && today <= bounds.max) focusValue = today;
  else focusValue = firstAvailable;
  setCalendarTabStop(focusValue);

  const currentMonth = year * 12 + month;
  const minMonth = bounds.min ? Number(bounds.min.slice(0, 4)) * 12 + Number(bounds.min.slice(5, 7)) - 1 : -Infinity;
  const maxMonth = bounds.max ? Number(bounds.max.slice(0, 4)) * 12 + Number(bounds.max.slice(5, 7)) - 1 : Infinity;
  if (bookingCalendarPrev) bookingCalendarPrev.disabled = currentMonth <= minMonth;
  if (bookingCalendarNext) bookingCalendarNext.disabled = currentMonth >= maxMonth;
}

function openCalendar() {
  if (!bookingDate || !bookingDateDisplay || !bookingCalendar || !bookingCalendarGrid) return;
  if (!bookingDateBounds) prepareBookingCalendar();
  const bounds = bookingDateBounds || { min: '', max: '' };
  const selected = bookingDate.value && bookingDate.value >= bounds.min && bookingDate.value <= bounds.max ? bookingDate.value : '';
  const base = parseLocalDate(selected || bounds.min || localDateValue(new Date()));
  calendarView = { year: base.getFullYear(), month: base.getMonth() };
  renderCalendar();
  bookingCalendar.hidden = false;
  calendarOpen = true;
  bookingDateDisplay.setAttribute('aria-expanded', 'true');
  bookingDateToggle?.setAttribute('aria-expanded', 'true');
  const target = bookingCalendarGrid.querySelector('.booking-calendar-day[tabindex="0"]') || bookingCalendarGrid.querySelector('.booking-calendar-day:not(:disabled)');
  target?.focus();
  bookingCalendar.scrollIntoView({ block: 'nearest' });
}

function closeCalendar(returnFocus = false) {
  if (!bookingCalendar || !calendarOpen) return;
  bookingCalendar.hidden = true;
  calendarOpen = false;
  bookingDateDisplay?.setAttribute('aria-expanded', 'false');
  bookingDateToggle?.setAttribute('aria-expanded', 'false');
  if (returnFocus) bookingDateDisplay?.focus();
}

function selectCalendarDate(value) {
  if (!bookingDate || !bookingDateDisplay) return;
  bookingDate.value = value;
  bookingDateDisplay.value = formatBookingDate(parseLocalDate(value));
  bookingDateDisplay.setCustomValidity('');
  closeCalendar(true);
}

function shiftCalendarMonth(delta) {
  if (!calendarView) return;
  const next = new Date(calendarView.year, calendarView.month + delta, 1);
  const bounds = bookingDateBounds || { min: '', max: '' };
  if (bounds.min && next < parseLocalDate(bounds.min.slice(0, 8) + '01')) return;
  if (bounds.max && next > parseLocalDate(bounds.max.slice(0, 8) + '01')) return;
  calendarView = { year: next.getFullYear(), month: next.getMonth() };
  renderCalendar();
  const target = bookingCalendarGrid?.querySelector('.booking-calendar-day[tabindex="0"]') || bookingCalendarGrid?.querySelector('.booking-calendar-day:not(:disabled)');
  target?.focus();
}

function initBookingDatePicker() {
  if (!bookingCalendar || !bookingCalendarGrid || !bookingDateDisplay || !bookingDateToggle) return;
  if (bookingCalendarWeekdays) {
    bookingCalendarWeekdays.replaceChildren(...strings.weekdays.map(day => {
      const item = document.createElement('span');
      item.textContent = day;
      return item;
    }));
  }
  if (bookingCalendarPrev) {
    bookingCalendarPrev.textContent = isArabic ? '›' : '‹';
    bookingCalendarPrev.setAttribute('aria-label', strings.previousMonth);
  }
  if (bookingCalendarNext) {
    bookingCalendarNext.textContent = isArabic ? '‹' : '›';
    bookingCalendarNext.setAttribute('aria-label', strings.nextMonth);
  }
  bookingCalendar.setAttribute('aria-label', strings.calendarLabel);
  bookingDateDisplay.placeholder = strings.datePlaceholder;
  bookingDateToggle.setAttribute('aria-label', strings.dateOpen);
  bookingDateDisplay.addEventListener('invalid', () => {
    if (!bookingDate?.value) bookingDateDisplay.setCustomValidity(strings.chooseDate);
  });
  bookingDateDisplay.addEventListener('beforeinput', event => event.preventDefault());
  bookingDateDisplay.addEventListener('click', () => openCalendar());
  bookingDateDisplay.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      openCalendar();
    }
  });
  bookingDateToggle.addEventListener('click', () => {
    if (calendarOpen) closeCalendar(true);
    else openCalendar();
  });
  bookingCalendarPrev?.addEventListener('click', () => shiftCalendarMonth(-1));
  bookingCalendarNext?.addEventListener('click', () => shiftCalendarMonth(1));
  bookingCalendar.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeCalendar(true);
      return;
    }
    const dayButton = event.target.closest?.('.booking-calendar-day');
    const deltas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!dayButton || dayButton.disabled || !(event.key in deltas)) return;
    event.preventDefault();
    const delta = isArabic ? -deltas[event.key] : deltas[event.key];
    const nextDate = parseLocalDate(dayButton.dataset.date);
    nextDate.setDate(nextDate.getDate() + delta);
    const nextValue = isoDateValue(nextDate);
    const bounds = bookingDateBounds || { min: '', max: '' };
    if ((bounds.min && nextValue < bounds.min) || (bounds.max && nextValue > bounds.max)) return;
    if (nextDate.getMonth() !== calendarView.month || nextDate.getFullYear() !== calendarView.year) {
      calendarView = { year: nextDate.getFullYear(), month: nextDate.getMonth() };
      renderCalendar();
    }
    setCalendarTabStop(nextValue);
    bookingCalendarGrid.querySelector(`[data-date="${nextValue}"]`)?.focus();
  });
  document.addEventListener('click', event => {
    if (calendarOpen && !event.target.closest('[data-date-picker]')) closeCalendar();
  });
}

function resetBookingView() {
  bookingForm.hidden = false;
  bookingSuccess.hidden = true;
  bookingStatus.textContent = '';
  bookingDateDisplay?.setCustomValidity('');
  const submitButton = bookingForm.querySelector('[type="submit"]');
  submitButton.disabled = false;
  submitButton.classList.remove('is-loading');
  submitButton.textContent = strings.save;
  bookingReference.textContent = '';
  if (bookingWarning) {
    bookingWarning.textContent = '';
    bookingWarning.hidden = true;
  }
  bookingWhatsapp.removeAttribute('href');
}

function openBooking(event) {
  if (bookingDialog.open) return;
  bookingTrigger = event.currentTarget;
  closeMenu();
  if (!bookingPending) resetBookingView();
  prepareBookingCalendar();
  const requestedService = bookingTrigger?.dataset.service;
  if (requestedService && bookingForm?.elements.service) {
    bookingForm.elements.service.value = requestedService;
  }
  bookingScrollY = window.scrollY;
  // Freeze the underlying page without losing its position on mobile Safari.
  document.body.style.top = `-${bookingScrollY}px`;
  document.documentElement.classList.add('booking-open');
  document.body.classList.add('booking-open');
  bookingDialog.showModal();
  bookingDialog.scrollTop = 0;
  trackBooking('booking_start', { service: requestedService || 'not_selected' });
  if (window.innerWidth > 640) bookingForm.elements.fullName.focus({ preventScroll: true });
}

function closeBooking() {
  if (bookingPending) return;
  bookingDialog.close();
}

document.querySelectorAll('[data-booking-open]').forEach(button => button.addEventListener('click', openBooking));
bookingDialog?.querySelectorAll('[data-booking-close]').forEach(button => button.addEventListener('click', closeBooking));
bookingDialog?.addEventListener('cancel', event => { if (bookingPending) event.preventDefault(); });
bookingDialog?.addEventListener('close', () => {
  document.body.classList.remove('booking-open');
  document.body.style.top = '';
  window.scrollTo({ top: bookingScrollY, behavior: 'instant' });
  document.documentElement.classList.remove('booking-open');
  closeCalendar();
  if (!bookingPending) {
    bookingForm.reset();
    resetBookingView();
  }
  bookingTrigger?.focus({ preventScroll: true });
});

bookingForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (bookingPending) return;
  closeCalendar();
  if (bookingDate && bookingDateDisplay) {
    const bounds = bookingDateBounds || { min: '', max: '' };
    const invalid = !bookingDate.value || (bounds.min && bookingDate.value < bounds.min) || (bounds.max && bookingDate.value > bounds.max);
    bookingDateDisplay.setCustomValidity(invalid ? strings.chooseDate : '');
  }
  if (!bookingForm.reportValidity()) {
    bookingStatus.textContent = strings.required;
    return;
  }
  const values = new FormData(bookingForm);
  values.set('language', isArabic ? 'ar' : 'en');
  for (const field of campaignFields) {
    if (campaign[field]) values.set(field, campaign[field]);
  }
  const submitButton = bookingForm.querySelector('[type="submit"]');
  bookingPending = true;
  submitButton.disabled = true;
  submitButton.classList.add('is-loading');
  submitButton.textContent = strings.saving;
  bookingStatus.textContent = strings.savingStatus;

  let result;
  let uncertainSave = false;
  try {
    const response = await fetch(bookingDialog.dataset.bookingEndpoint, {
      method: 'POST',
      body: values,
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
    result = await response.json().catch(() => ({}));
    if (!response.ok || result?.ok !== true) {
      // Do not reflect arbitrary server/debug messages into the customer UI.
      const safeErrors = new Set([
        'Please enter your full name', 'Please enter a valid WhatsApp number',
        'Please enter a valid email address', 'Please choose a service',
        'Please choose a date within the next 90 days', 'Please confirm the appointment request',
        'Please choose no more than 3 photos', 'Photos must be JPEG, PNG, or WebP and no larger than 10 MB each',
        'Too many booking attempts. Please wait a few minutes and try again.'
      ]);
      if (safeErrors.has(result?.error)) {
        throw new Error(isArabic ? serverErrorTextAr[result.error] || result.error : result.error);
      }
      throw new Error(strings.genericError);
    }
    if (typeof result.bookingReference !== 'string' || !/^LL-[A-Z0-9-]{1,60}$/i.test(result.bookingReference)) {
      uncertainSave = true;
      throw new Error(strings.uncertainError);
    }
  } catch (error) {
    bookingStatus.textContent = error.name === 'Error' ? error.message : strings.genericError;
    submitButton.disabled = uncertainSave;
    submitButton.classList.remove('is-loading');
    submitButton.textContent = strings.save;
    return;
  } finally {
    bookingPending = false;
  }

  const chosenDate = parseLocalDate(String(values.get('date')));
  const formattedDate = new Intl.DateTimeFormat(strings.dateLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(chosenDate);
  const service = values.get('service');
  const serviceLabel = bookingForm.elements.service.selectedOptions?.[0]?.textContent.trim() || service;
  const message = isArabic ? [
    'أهلاً Lash & Laid، عايزة أطلب موعد.',
    '',
    `رقم الحجز: ${result.bookingReference}`,
    `الاسم بالكامل: ${values.get('fullName')}`,
    `الخدمة: ${serviceLabel}`,
    `التاريخ المفضل: ${formattedDate}`,
    `صور الإلهام: هبعتلكم الصور هنا بتاعة ${serviceLabel}.`,
    '',
    'يا ريت تتواصلوا معايا عشان نتفق على التاريخ والوقت النهائيين للموعد.'
  ].join('\n') : [
    'Hello Lash & Laid, I would like to request an appointment.',
    '',
    `Booking reference: ${result.bookingReference}`,
    `Full name: ${values.get('fullName')}`,
    `Service: ${service}`,
    `Preferred date: ${formattedDate}`,
    `Inspiration photos: I'll send any here for my ${service}.`,
    '',
    'Please contact me so we can mutually agree on the final appointment date and time.'
  ].join('\n');
  const whatsappUrl = new URL(bookingDialog.dataset.whatsappUrl || 'https://wa.me/201092445224');
  whatsappUrl.searchParams.set('text', message);
  bookingReference.textContent = result.bookingReference;
  if (bookingWarning) {
    bookingWarning.textContent = result.warning ? strings.warningPhoto : '';
    bookingWarning.hidden = !result.warning;
  }
  bookingWhatsapp.href = whatsappUrl.toString();
  bookingForm.hidden = true;
  bookingSuccess.hidden = false;
  trackBooking('generate_lead', { service: String(service) });
  if (bookingDialog.open) {
    bookingDialog.scrollTop = 0;
    bookingSuccess.focus({ preventScroll: true });
  }
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="https://wa.me/"]');
  if (!link) return;
  trackBooking('whatsapp_click', { placement: link.hasAttribute('data-booking-whatsapp') ? 'booking_saved' : 'site_contact' });
});

initBookingDatePicker();
prepareBookingCalendar();
