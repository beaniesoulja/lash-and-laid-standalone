const CONFIG = Object.freeze({
  spreadsheetId: '1tc2kUS5NtLJeCcpRq_wC-d_W9BFIZhK_DGm0nU4jGoU',
  sheetName: 'Bookings',
  notifyEmail: 'Lashandlaid@gmail.com'
});

const SERVICE_LABELS_AR = Object.freeze({
  'Frontal installation': 'تركيب فرونتال',
  'Wig care & customization': 'عناية وتخصيص الباروكة',
  'Lash artistry': 'فن الرموش',
  'Styling & finishing': 'تصفيف ولمسة نهائية'
});
const WEEKDAYS_AR = Object.freeze(['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']);
const MONTHS_AR = Object.freeze(['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']);

function doGet() {
  return json_({ ok: true, service: 'Lash & Laid booking receiver' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('BOOKING_WEBHOOK_SECRET');
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (!expectedSecret || !safeEqual_(String(payload.secret || ''), expectedSecret)) {
      return json_({ ok: false, error: 'Unauthorized' });
    }

    const reference = clean_(payload.bookingReference, 40);
    const fullName = clean_(payload.fullName, 120);
    const whatsapp = clean_(payload.whatsapp, 50);
    const email = String(payload.email || '').trim();
    const service = clean_(payload.service, 120);
    const requestedDate = clean_(payload.requestedDate, 20);
    const recordId = clean_(payload.recordId, 80);
    const source = clean_(payload.source, 30) || 'Website';
    const language = clean_(payload.language, 8).toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
    const campaignSource = safeSheetText_(payload.campaignSource, 120);
    const campaignMedium = safeSheetText_(payload.campaignMedium, 120);
    const campaignName = safeSheetText_(payload.campaignName, 120);
    const campaignContent = safeSheetText_(payload.campaignContent, 120);
    const campaignTerm = safeSheetText_(payload.campaignTerm, 120);
    const photos = Array.isArray(payload.photos) ? payload.photos.slice(0, 3).map(function (value) {
      return clean_(value, 1000);
    }) : [];

    if (email.length > 254 || !reference || !fullName || !whatsapp || !service || !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return json_({ ok: false, error: 'Missing or invalid booking fields' });
    }

    const sheet = SpreadsheetApp.openById(CONFIG.spreadsheetId).getSheetByName(CONFIG.sheetName);
    if (!sheet) throw new Error('Bookings sheet was not found');
    if (sheet.getMaxColumns() < 21) sheet.insertColumnsAfter(sheet.getMaxColumns(), 21 - sheet.getMaxColumns());
    const deliveryHeaders = sheet.getRange('T5:U5');
    const labels = ['Staff email', 'Customer email'];
    const current = deliveryHeaders.getValues()[0];
    if (current.every(value => !value)) deliveryHeaders.setValues([labels]);
    else if (current.some((value, i) => value !== labels[i])) throw new Error('Booking delivery columns are occupied');
    const campaignHeaders = sheet.getRange('O5:S5');
    if (campaignHeaders.getValues()[0].every(function (value) { return !value; })) {
      campaignHeaders.setValues([['UTM source', 'UTM medium', 'UTM campaign', 'UTM content', 'UTM term']]);
    }

    const duplicate = sheet.getRange('A6:A').createTextFinder(reference).matchEntireCell(true).findNext();

    const submittedAt = payload.submittedAt ? new Date(payload.submittedAt) : new Date();
    const requestedAt = new Date(requestedDate + 'T12:00:00');
    if (!duplicate) {
      sheet.appendRow([
        reference,
        submittedAt,
        fullName,
        whatsapp,
        email,
        service,
        requestedAt,
        photos[0] || '',
        photos[1] || '',
        photos[2] || '',
        'New',
        '',
        source,
        recordId,
        campaignSource,
        campaignMedium,
        campaignName,
        campaignContent,
        campaignTerm,
        'pending',
        isValidEmail_(email) ? 'pending' : 'skipped'
      ].map(function (cell) {
        // Every string crosses the spreadsheet boundary as data, never a formula.
        return typeof cell === 'string' ? safeSheetText_(cell, cell.length) : cell;
      }));
    }
    const saved = duplicate || sheet.getRange('A6:A').createTextFinder(reference).matchEntireCell(true).findNext();
    if (!saved) throw new Error('Booking row not found');
    const row = saved.getRow();
    const delivery = sheet.getRange(row, 20, 1, 2);
    const [status] = delivery.getValues();
    // Old rows predate delivery tracking. Never resend historical emails automatically.
    if (duplicate && !status[0] && !status[1]) {
      return json_({ ok: false, error: 'Historical email status unknown' });
    }
    function deliver(index, message) {
      if (status[index] === 'accepted' || status[index] === 'skipped') return;
      message.idempotencyKey = 'booking/' + reference + (index ? '/customer' : '/staff');
      sendTransactionalEmail_(message);
      status[index] = 'accepted';
      delivery.setValues([status]);
      SpreadsheetApp.flush();
    }

    const emailContent = buildBookingEmail_({
      reference: reference,
      fullName: fullName,
      whatsapp: whatsapp,
      email: email,
      service: service,
      requestedDate: requestedDate,
      submittedAt: submittedAt,
      photos: photos,
      source: source,
      language: language
    });

    deliver(0, {
      to: CONFIG.notifyEmail,
      subject: 'New Lash & Laid booking request: ' + reference,
      body: emailContent.plainText,
      htmlBody: emailContent.html,
      name: 'Lash & Laid Bookings'
    });

    if (isValidEmail_(email)) {
      const customerEmail = buildCustomerEmail_({
        reference: reference,
        fullName: fullName,
        service: service,
        requestedDate: requestedDate,
        whatsapp: whatsapp,
        email: email,
        language: language
      });
      deliver(1, {
        to: email,
        replyTo: CONFIG.notifyEmail,
        subject: customerEmail.subject,
        body: customerEmail.plainText,
        htmlBody: customerEmail.html,
        name: 'Lash & Laid'
      });
    }

    if (status.includes('pending')) throw new Error('Incomplete email delivery');
    return json_({ ok: true, bookingReference: reference });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'Booking receiver error' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function buildBookingEmail_(booking) {
  const trackerUrl = 'https://docs.google.com/spreadsheets/d/' + CONFIG.spreadsheetId + '/edit';
  const staffWhatsAppMessage = booking.language === 'ar'
    ? 'أهلاً ' + booking.fullName + '، إحنا بنتابع طلب حجزك في Lash & Laid رقم ' + booking.reference + '.'
    : 'Hello ' + booking.fullName + ', we are following up on your Lash & Laid booking request ' + booking.reference + '.';
  const whatsappUrl = 'https://wa.me/' + booking.whatsapp.replace(/\D/g, '') + '?text=' +
    encodeURIComponent(staffWhatsAppMessage);
  const date = formatDate_(booking.requestedDate);
  const submitted = Utilities.formatDate(new Date(booking.submittedAt), Session.getScriptTimeZone() || 'Africa/Cairo', 'd MMM yyyy, h:mm a');
  const languageLabel = booking.language === 'ar' ? 'Arabic' : 'English';
  const photos = (booking.photos || []).map(function (url, index) {
    return '<p style="margin:8px 0;">' + emailLink_(url, 'View inspiration photo ' + (index + 1)) + '</p>';
  }).join('');
  const content = emailIntro_('STAFF NOTIFICATION', 'A new appointment request.',
    'Review the details below, then contact the client to agree on their appointment.') +
    emailSummary_('REQUEST DETAILS', [
      ['Reference', booking.reference], ['Service', booking.service], ['Preferred date', date], ['Language', languageLabel]
    ]) +
    emailSection_('Client details', '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' +
      detailRow_('Name', booking.fullName) + detailRow_('WhatsApp', booking.whatsapp) +
      detailRow_('Email', booking.email || 'Not provided') + '</table>') +
    emailSection_('Next action', '<p style="margin:0 0 22px;">Check availability and contact the client. Confirm the final date and time together before marking this request as confirmed.</p>' +
      emailButton_(whatsappUrl, 'Contact client on WhatsApp') +
      '<p style="margin:20px 0 0;">' + emailLink_(trackerUrl, 'View booking tracker') + '</p>') +
    (photos ? emailSection_('Inspiration photos', photos) : '') +
    '<tr><td class="email-pad" style="padding:0 40px 32px;font:12px/20px Arial,sans-serif;color:#776b72;">Received ' +
      escapeHtml_(submitted) + ' &middot; ' + escapeHtml_(booking.source) + '</td></tr>';
  return {
    html: emailShell_('New booking request ' + booking.reference, content, 'Private booking information &middot; For Lash &amp; Laid staff only.'),
    plainText: ['NEW LASH & LAID BOOKING REQUEST', 'Reference: ' + booking.reference,
      'Name: ' + booking.fullName, 'Service: ' + booking.service, 'Preferred date: ' + date,
      'Language: ' + languageLabel,
      'WhatsApp: ' + booking.whatsapp, 'Email: ' + (booking.email || 'Not provided'),
      'Received: ' + submitted, 'Source: ' + booking.source,
      'Contact the client to agree on the final date and time.',
      'WhatsApp: ' + whatsappUrl, 'Booking tracker: ' + trackerUrl].concat(booking.photos || []).join('\n')
  };
}

function buildCustomerEmail_(booking) {
  return booking.language === 'ar' ? buildCustomerEmailAr_(booking) : buildCustomerEmailEn_(booking);
}

function customerSummaryFields_(booking, language) {
  const isArabic = language === 'ar';
  const date = isArabic ? formatDateAr_(booking.requestedDate) : formatDate_(booking.requestedDate);
  const service = isArabic ? (SERVICE_LABELS_AR[booking.service] || booking.service) : booking.service;
  return [
    [isArabic ? 'الاسم' : 'Name', booking.fullName],
    [isArabic ? 'الخدمة' : 'Service', service],
    [isArabic ? 'التاريخ اللي يناسبك' : 'Preferred date', date],
    [isArabic ? 'رقم واتساب' : 'WhatsApp', formatPhoneForEmail_(booking.whatsapp), true],
    [isArabic ? 'البريد الإلكتروني' : 'Email', booking.email || (isArabic ? 'مش متاح' : 'Not provided'), true],
    [isArabic ? 'رقم الحجز' : 'Reference', booking.reference, true]
  ];
}

function buildCustomerEmailEn_(booking) {
  const firstName = booking.fullName.trim().split(/\s+/)[0];
  const whatsappUrl = 'https://wa.me/201092445224?text=' +
    encodeURIComponent('Hello Lash & Laid, I am following up on booking request ' + booking.reference + '.');
  const content = emailIntro_('YOUR BOOKING REQUEST', 'Your next look starts here.',
    'Thank you, ' + firstName + ', for choosing Lash & Laid. We have received your appointment request and look forward to welcoming you.') +
    emailSummary_('YOUR APPOINTMENT REQUEST', customerSummaryFields_(booking, 'en')) +
    emailSection_('What happens next', '<p style="margin:0 0 14px;">Our team will review availability and contact you shortly on WhatsApp to agree on a date and time that works for you.</p>' +
      '<p style="margin:0;"><strong style="color:#450c2e;">Your appointment is awaiting confirmation.</strong> We will confirm your final schedule with you personally.</p>') +
    emailSection_('Have a question or a look in mind?', '<p style="margin:0 0 22px;">Send us a message or share your inspiration photos. Include your booking reference so we can find your request.</p>' +
      emailButton_(whatsappUrl, 'Chat with Lash & Laid')) +
    '<tr><td class="email-pad" style="padding:0 40px 36px;font:15px/25px Arial,sans-serif;color:#62535c;">With care,<br><strong style="color:#450c2e;">The Lash &amp; Laid team</strong></td></tr>';
  const fields = customerSummaryFields_(booking, 'en');
  return {
    subject: 'We received your Lash & Laid booking request: ' + booking.reference,
    html: emailShell_('Thank you, ' + firstName + '. Your booking request ' + booking.reference + ' has been received.', content,
      'This is an automated confirmation. Replies are not monitored. Contact us on WhatsApp if you need help.'),
    plainText: ['Hi ' + firstName + ',', '', 'Thank you for choosing Lash & Laid. We have received your booking request.',
      ...fields.map(function (field) { return field[0] + ': ' + field[1]; }), '',
      'Our team will contact you shortly on WhatsApp to agree on the final date and time. Your appointment is awaiting confirmation.',
      '', 'This is an automated message. Replies are not monitored. Questions or inspiration photos? Chat with us:  ' + whatsappUrl, '', 'With care,', 'The Lash & Laid team'].join('\n')
  };
}

function buildCustomerEmailAr_(booking) {
  const firstName = booking.fullName.trim().split(/\s+/)[0];
  const whatsappUrl = 'https://wa.me/201092445224?text=' +
    encodeURIComponent('أهلاً Lash & Laid، عايزة أتابع طلب الحجز ' + booking.reference + '.');
  const content = emailIntro_('طلب حجزك', 'لوكك الجاي يبدأ من هنا.',
    'شكرًا يا ' + firstName + ' إنك اخترتي Lash & Laid. وصلنا طلب حجزك، وإحنا مستنيين نشوفك.', 'ar') +
    emailSummary_('تفاصيل طلب حجزك', customerSummaryFields_(booking, 'ar'), true) +
    emailSection_('إيه اللي هيحصل بعد كده؟', '<p style="margin:0 0 14px;">هنشوف المواعيد المتاحة ونكلمك قريب على واتساب عشان نتفق على اليوم والساعة.</p>' +
      '<p style="margin:0;"><strong style="color:#450c2e;">لسه هنأكد الميعاد معاكي.</strong> استني تأكيدنا قبل ما تيجي الاستوديو.</p>') +
    emailSection_('عندك سؤال أو لوك في بالك؟', '<p style="margin:0 0 22px;">ابعتيلنا سؤالك أو صور للّوك اللي في بالك على واتساب. واكتبي رقم الحجز عشان نلاقي طلبك بسهولة.</p>' +
      emailButton_(whatsappUrl, 'كلمينا على واتساب')) +
    '<tr><td class="email-pad" style="padding:0 40px 36px;font:15px/25px Tahoma,Arial,sans-serif;color:#62535c;">بكل حب،<br><strong style="color:#450c2e;">فريق Lash &amp; Laid</strong></td></tr>';
  const fields = customerSummaryFields_(booking, 'ar');
  return {
    subject: 'استلمنا طلب حجزك في Lash & Laid: ' + booking.reference,
    html: emailShell_('شكرًا يا ' + firstName + '. وصلنا طلب حجزك في Lash & Laid.', content,
      'الإيميل ده بيتبعت تلقائي، ومش بنتابع الردود عليه. لو محتاجة مساعدة، كلمينا على واتساب.', 'ar'),
    plainText: ['أهلاً ' + firstName + '،', '', 'شكرًا إنك اخترتي Lash & Laid. وصلنا طلب حجزك.',
      ...fields.map(function (field) {
        const value = field[2] ? '\u2066' + field[1] + '\u2069' : field[1];
        return field[0] + ': ' + value;
      }), '',
      'هنشوف المواعيد المتاحة ونكلمك قريب على واتساب عشان نتفق على اليوم والساعة. لسه هنأكد الميعاد معاكي.',
      '', 'الإيميل ده بيتبعت تلقائي، ومش بنتابع الردود عليه. عندك سؤال أو صور للّوك اللي في بالك؟ كلمينا على واتساب:  ' + whatsappUrl, '', 'بكل حب،', 'فريق Lash & Laid'].join('\n')
  };
}

// Table-based layout and inline styles keep the reading order intact in email clients.
function emailShell_(preheader, content, footer, language) {
  const isArabic = language === 'ar';
  const lang = isArabic ? 'ar' : 'en';
  const dir = isArabic ? 'rtl' : 'ltr';
  const siteUrl = isArabic ? 'https://www.lashandlaid.com/ar/' : 'https://www.lashandlaid.com/';
  const tagline = isArabic ? 'معيار مختلف للجمال' : 'A DIFFERENT STANDARD OF BEAUTY';
  const footerPlace = isArabic ? '<span dir="ltr">Lash &amp; Laid</span> &middot; القاهرة، مصر' : 'Lash &amp; Laid &middot; Cairo, Egypt';
  const websiteLabel = isArabic ? 'شوفي موقعنا' : 'Visit our website';
  return '<!doctype html><html lang="' + lang + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="x-apple-disable-message-reformatting"><title>Lash &amp; Laid</title>' +
    '<style>body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}table{border-collapse:collapse}a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}@media screen and (max-width:600px){.email-outer{padding:12px 8px!important}.email-pad{padding-left:24px!important;padding-right:24px!important}.email-title{font-size:32px!important;line-height:38px!important}.detail-label,.detail-value{display:block!important;width:auto!important}.detail-label{padding-bottom:3px!important;border-bottom:0!important}.detail-value{padding-top:0!important}.email-button{width:100%!important}}</style></head>' +
    '<body dir="' + dir + '" style="margin:0;padding:0;background-color:#eee9e5;' + (isArabic ? 'font-family:Tahoma,Arial,sans-serif;' : '') + '">' +
    '<div style="display:none!important;visibility:hidden;mso-hide:all;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">' + escapeHtml_(preheader) + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eee9e5"><tr><td class="email-outer" align="center" style="padding:32px 16px;">' +
    '<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fdfbf8" style="width:100%;max-width:600px;background-color:#fdfbf8;">' +
    '<tr><td height="5" bgcolor="#cbb1ed" style="height:5px;font-size:0;line-height:0;">&nbsp;</td></tr>' +
    '<tr><td class="email-pad" align="center" bgcolor="#450c2e" style="padding:28px 40px;background-color:#450c2e;">' +
    '<a href="' + siteUrl + '" dir="ltr" style="font:32px/40px Georgia,serif;color:#ffffff;text-decoration:none;">Lash &amp; Laid</a>' +
    '<p style="margin:7px 0 0;font:10px/16px Arial,sans-serif;letter-spacing:' + (isArabic ? '0' : '2px') + ';color:#ddcbee;">' + tagline + '</p></td></tr>' +
    content +
    '<tr><td class="email-pad" style="padding:24px 40px;border-top:1px solid #e5dcdF;font:12px/20px Arial,sans-serif;color:#776b72;">' +
    '<p style="margin:0 0 8px;color:#450c2e;">' + footerPlace + '</p>' +
    '<p style="margin:0 0 12px;">' + footer + '</p>' +
    emailLink_(siteUrl, websiteLabel) +
    '</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>';
}

function emailIntro_(eyebrow, title, copy, language) {
  const isArabic = language === 'ar';
  return '<tr><td class="email-pad" style="padding:36px 40px 28px;">' +
    '<p style="margin:0 0 14px;font:11px/18px Arial,sans-serif;font-weight:bold;letter-spacing:' + (isArabic ? '0' : '1.6px') + ';color:#79616f;">' + escapeHtml_(eyebrow) + '</p>' +
    '<h1 class="email-title" style="margin:0 0 18px;font:38px/44px ' + (isArabic ? 'Tahoma,Arial,sans-serif' : 'Georgia,serif') + ';font-weight:normal;color:#450c2e;">' + escapeHtml_(title) + '</h1>' +
    '<p style="margin:0;font:15px/25px Arial,sans-serif;color:#62535c;">' + escapeHtml_(copy) + '</p></td></tr>';
}

function emailSummary_(heading, fields, rtl) {
  return '<tr><td class="email-pad" style="padding:0 40px 30px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f1eaf5" dir="' + (rtl ? 'rtl' : 'ltr') + '" style="background-color:#f1eaf5;"><tr><td style="padding:22px 24px;">' +
    '<p style="margin:0 0 12px;font:11px/18px Arial,sans-serif;letter-spacing:' + (rtl ? '0' : '1.3px') + ';font-weight:bold;color:#450c2e;">' + escapeHtml_(heading) + '</p>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;">' +
    fields.map(function (field) { return detailRow_(field[0], field[1], field[2], rtl); }).join('') +
    '</table></td></tr></table></td></tr>';
}

function emailSection_(title, content) {
  return '<tr><td class="email-pad" style="padding:0 40px 30px;font:15px/25px Arial,sans-serif;color:#62535c;">' +
    '<h2 style="margin:0 0 12px;font:18px/26px Arial,sans-serif;font-weight:bold;color:#450c2e;">' + escapeHtml_(title) + '</h2>' + content + '</td></tr>';
}

function emailButton_(url, label) {
  return '<table class="email-button" role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="#450c2e" style="background-color:#450c2e;border-radius:4px;mso-padding-alt:15px 24px;">' +
    '<a href="' + escapeHtml_(url) + '" style="display:block;padding:15px 24px;border:1px solid #450c2e;border-radius:4px;font:14px/20px Arial,sans-serif;font-weight:bold;color:#ffffff;text-align:center;text-decoration:none;mso-padding-alt:0;">' + escapeHtml_(label) + '</a></td></tr></table>';
}

function emailLink_(url, label) {
  return '<a href="' + escapeHtml_(url) + '" style="color:#450c2e;text-decoration:underline;text-underline-offset:3px;font-family:Arial,sans-serif;">' + escapeHtml_(label) + '</a>';
}

function detailRow_(label, value, ltr, rtl) {
  const labelPadding = rtl ? '10px 0 10px 12px' : '10px 12px 10px 0';
  const valueHtml = ltr
    ? '<span dir="ltr" style="direction:ltr;unicode-bidi:isolate;display:inline-block;">' + escapeHtml_(value) + '</span>'
    : escapeHtml_(value);
  return '<tr><td class="detail-label" width="34%" valign="top" style="padding:' + labelPadding + ';border-bottom:1px solid #dfd6e2;font:13px/21px Arial,sans-serif;color:#776b72;">' + escapeHtml_(label) +
    '</td><td class="detail-value" valign="top" style="padding:10px 0;border-bottom:1px solid #dfd6e2;font:14px/21px Arial,sans-serif;font-weight:bold;color:#450c2e;overflow-wrap:anywhere;word-break:break-word;">' + valueHtml + '</td></tr>';
}

function formatDate_(value) {
  const date = new Date(value + 'T12:00:00');
  if (isNaN(date.getTime())) return value;
  return Utilities.formatDate(date, Session.getScriptTimeZone() || 'Africa/Cairo', 'EEEE, d MMMM yyyy');
}

function formatDateAr_(value) {
  const date = new Date(value + 'T12:00:00');
  if (isNaN(date.getTime())) return value;
  return WEEKDAYS_AR[date.getDay()] + '، ' + date.getDate() + ' ' + MONTHS_AR[date.getMonth()] + ' ' + date.getFullYear();
}

function formatPhoneForEmail_(value) {
  const raw = String(value || '').replace(/[^\d+]/g, '');
  const egypt = /^\+20(\d{10})$/.exec(raw);
  if (egypt) return '+20 ' + egypt[1].slice(0, 3) + ' ' + egypt[1].slice(3, 6) + ' ' + egypt[1].slice(6);
  return raw || String(value || '');
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail_(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ''));
}

function clean_(value, maxLength) {
  return String(value == null ? '' : value).trim().slice(0, maxLength);
}

function safeSheetText_(value, maxLength) {
  const text = clean_(value, maxLength);
  const start = text.replace(/^[\s\u0000-\u001f\u007f\u200b-\u200f\ufeff]+/, '');
  return /^[=+\-@]/.test(start) ? "'" + text : text;
}

function safeEqual_(left, right) {
  if (left.length !== right.length) return false;
  let result = 0;
  for (let index = 0; index < left.length; index += 1) {
    result |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return result === 0;
}

function sendTransactionalEmail_(message) {
  const properties = PropertiesService.getScriptProperties();
  const apiKey = properties.getProperty('RESEND_API_KEY');
  const fromEmail = properties.getProperty('RESEND_FROM_EMAIL') || 'noreply@lashandlaid.com';

  if (!apiKey) throw new Error('RESEND_API_KEY is not configured');

  const payload = {
    from: (message.name || 'Lash & Laid') + ' <' + fromEmail + '>',
    to: [message.to],
    subject: message.subject,
    text: message.body,
    html: message.htmlBody
  };

  if (message.replyTo) payload.reply_to = message.replyTo;
  const headers = { Authorization: 'Bearer ' + apiKey };
  if (message.idempotencyKey) headers['Idempotency-Key'] = message.idempotencyKey;

  const response = UrlFetchApp.fetch('https://api.resend.com/emails', {
    method: 'post',
    contentType: 'application/json',
    headers: headers,
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error('Resend email failed (' + status + '): ' + response.getContentText());
  }
}

function testTransactionalEmail() {
  sendTransactionalEmail_({
    to: CONFIG.notifyEmail,
    subject: 'Lash & Laid email delivery test',
    body: 'Your noreply email delivery is working. This automated test was sent through the live Lash & Laid email provider. Replies are not monitored; customers should use WhatsApp for assistance.',
    htmlBody: emailShell_(
      'Lash & Laid email delivery test',
      emailIntro_('EMAIL DELIVERY TEST', 'Your noreply email is working.', 'This message confirms that Lash & Laid can send branded booking emails from noreply@lashandlaid.com.') +
      emailSection_('Delivery confirmed', '<p style="margin:0;">The sending domain, private API key, and Google Apps Script integration are connected correctly.</p>') +
      emailSection_('Customer contact', '<p style="margin:0;">This is an automated address and replies are not monitored. Customers should contact Lash & Laid through WhatsApp.</p>'),
      'Automated test from Lash &amp; Laid. Replies are not monitored.'
    ),
    name: 'Lash & Laid'
  });
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
