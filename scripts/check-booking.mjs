import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium } from 'playwright-core';

const server = spawn(process.execPath, ['server.mjs'], {
  env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit']
});
let browser;
try {
  const [ready] = await once(server.stdout, 'data', {signal: AbortSignal.timeout(5000)});
  const base = String(ready).match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser = await chromium.launch({channel:'chrome'});
  for (const ar of [false,true]) {
    const page = await browser.newPage({
      viewport:{width:ar ? 375 : 1280, height:820}, reducedMotion:'reduce'
    });
    page.setDefaultTimeout(5000);
    const errors = [], ids = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.clock.setFixedTime(new Date('2027-01-30T22:30:00Z')); // Jan 31 in Cairo
    await page.route('**/api/submit-booking', async route => {
      const form = await new Response(route.request().postDataBuffer(), {
        headers:{'content-type':route.request().headers()['content-type']}
      }).formData();
      ids.push(form.get('requestId'));
      if (ids.length === 1) return route.abort('failed');
      assert.equal(form.get('service'),'Wig care & customization');
      assert.equal(form.get('date'),'2027-02-01');
      assert.equal(await page.locator('#bookingForm').evaluate(f => f.inert),true);
      // Even a programmatic selection change must not affect the submitted summary.
      await page.evaluate(() => { document.querySelector('[name=service]').value = 'Lash artistry'; });
      await route.fulfill({status:202,json:{
        ok:true, bookingReference:'LL-TEST', warningCode:'notification', warning:'Contact us'
      }});
    });
    await page.goto(base + (ar ? '/ar/' : '/'));
    await page.click('[data-consent-reject]');
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt) await page.reload();
      await page.click('[data-service="Lash artistry"]');
      assert.ok(await page.locator('#bookingDialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1));
      if (ar) assert.equal(await page.innerText('#bookingForm [type=submit]'),'ابعتي طلب الحجز');
      await page.fill('[name=fullName]','Test Customer');
      await page.fill('#phoneNational','01036880246');
      await page.fill('[name=email]','test@example.test');
      await page.click('#bookingDateDisplay');
      const focus = () => page.locator('.booking-calendar-day:focus').getAttribute('data-date');
      assert.equal(await focus(),'2027-01-31');
      await page.keyboard.press('ArrowDown');
      assert.equal(await focus(),'2027-02-07');
      await page.keyboard.press('ArrowUp');
      assert.equal(await focus(),'2027-01-31');
      await page.keyboard.press('Enter');
      await page.selectOption('[name=service]','Wig care & customization');
      assert.equal(await page.inputValue('[name=date]'),'');
      await page.click('#bookingDateDisplay');
      assert.equal(await focus(),'2027-02-01');
      await page.keyboard.press('Enter');
      await page.check('[name=confirmation]');
      await page.click('button[type=submit]');
      if (!attempt) {
        await page.getByText(ar ? /مقدرناش نأكد طلبك/ : /We could not confirm your request/).waitFor();
        assert.equal(await page.isEnabled('button[type=submit]'),true);
      }
    }
    await page.waitForSelector('[data-booking-success]');
    assert.ok(ids[0]);
    assert.deepEqual(ids,[ids[0],ids[0]]);
    assert.match(await page.innerText('[data-booking-warning]'),ar ? /الإشعارات/ : /notifications/);
    const link = new URL(await page.getAttribute('[data-booking-whatsapp]','href'));
    assert.match(link.searchParams.get('text'), ar ? /تخصيص الباروكة/ : /Wig care & customization/);
    if (ar) {
      assert.match(link.searchParams.get('text'), /يا ريت تكلموني عشان نتفق على اليوم والساعة/);
      assert.match(await page.innerText('[data-booking-success]'), /لسه هنأكد الميعاد معاكي/);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',ar ? 'Arabic mobile' : 'English desktop','calendar, service change, retry after reload, warning and WhatsApp');
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
