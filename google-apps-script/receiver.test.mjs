import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8');
const email = 'a'.repeat(60)+'@'+('b'.repeat(60)+'.').repeat(3)+'example.co';

function receiver(failAt) {
  const rows = [], calls = [], headers = {};
  const sheet = {
    getMaxColumns: () => 21, getLastRow: () => 5 + rows.length,
    appendRow: row => rows.push([...row]),
    getRange(key) {
      if (key === 'A6:A') return {createTextFinder: ref => ({
        matchEntireCell() { return this; },
        findNext: () => rows[0]?.[0] === ref ? {getRow: () => 6} : null
      })};
      if (typeof key === 'number') return {
        getValues: () => [rows[key-6].slice(19)],
        setValues: ([values]) => rows[key-6].splice(19,2,...values)
      };
      return {getValues: () => headers[key] || [['','']], setValues: v => headers[key] = v};
    }
  };
  const context = {
    console: {error() {}},
    LockService: {getScriptLock: () => ({waitLock(){},releaseLock(){}})},
    PropertiesService: {getScriptProperties: () => ({getProperty: () => 'test'})},
    SpreadsheetApp: {openById: () => ({getSheetByName: () => sheet}),flush(){}},
    Session: {getScriptTimeZone: () => 'Africa/Cairo'},
    Utilities: {formatDate: () => 'Wednesday'},
    UrlFetchApp: {fetch(url, options) {
      calls.push({body:JSON.parse(options.payload),key:options.headers['Idempotency-Key']});
      return {getResponseCode: () => calls.length === failAt ? 500 : 200, getContentText: () => ''};
    }}
  };
  vm.runInNewContext(source, context);
  context.json_ = value => value;
  function submit(language = 'en') {
    const payload = {secret:'test',bookingReference:'LL-TEST',fullName:'Test Customer',
      whatsapp:'+201036880246',email,language,service:'Lash artistry',requestedDate:'2027-01-02'};
    return context.doPost({postData:{contents:JSON.stringify(payload)}});
  }
  return {submit, rows, calls};
}

for (const failed of [1,2]) {
  test('receiver resumes after failed '+(failed === 1 ? 'staff' : 'customer')+' email', () => {
    const {submit, rows, calls} = receiver(failed);
    const language = failed === 1 ? 'en' : 'ar';
    assert.equal(submit(language).ok,false);
    assert.equal(rows[0][18+failed],'pending');
    assert.equal(submit(language).ok,true);
    assert.equal(submit(language).ok,true);
    assert.equal(rows.length,1);
    assert.equal(rows[0][4],email);
    assert.deepEqual(rows[0].slice(19),['accepted','accepted']);
    assert.equal(calls.length,3);
    assert.ok(calls[0].key);
    assert.equal(calls[failed-1].key,calls[failed].key);
    assert.notEqual(calls[0].key,calls[2].key);
    assert.equal(calls[2].body.to[0],email);
    assert.equal(calls[2].body.reply_to.toLowerCase(),'lashandlaid@gmail.com');
    assert.ok(calls[2].body.html.includes(email));
  });
}
