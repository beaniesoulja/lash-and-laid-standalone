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
  dateLocale: 'ar-EG'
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

function prepareBookingCalendar() {
  if (!bookingDate) return;
  const today = localDateValue(new Date());
  const finalDay = new Date(`${today}T00:00:00Z`);
  finalDay.setUTCDate(finalDay.getUTCDate() + Number(bookingDialog?.dataset.bookingWindow || 90));
  bookingDate.min = today;
  bookingDate.max = finalDay.toISOString().slice(0, 10);
}

function resetBookingView() {
  bookingForm.hidden = false;
  bookingSuccess.hidden = true;
  bookingStatus.textContent = '';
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
  if (!bookingPending) {
    bookingForm.reset();
    resetBookingView();
  }
  bookingTrigger?.focus({ preventScroll: true });
});

bookingForm?.addEventListener('submit', async event => {
  event.preventDefault();
  if (bookingPending) return;
  if (!bookingForm.reportValidity()) {
    bookingStatus.textContent = strings.required;
    return;
  }
  const values = new FormData(bookingForm);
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

prepareBookingCalendar();
