const test = require('node:test');
const assert = require('node:assert/strict');
const { rtlRows, promptLineText } = require('../lib/rtl');

test('an Arabic paragraph is right to left on every row, even rows that start in English', () => {
  const rows = [
    '  GründerCafé رواتب داخل بجدول جين بـ 31,806 يورو (39,757 مع الـ overhead). موجودين بـ T4.1',
    '  و T4.2 و T4.3 و T6.2. الـ WP6 لسا ما إلها lead ولا نص، وفقرة Part B 3.2 موافق عليها بس مش',
    '  أكيد إنها انحطت.',
  ];
  assert.deepEqual(rtlRows(rows), [true, true, true]);
});

test('a wrapped row with only an English word still belongs to its Arabic paragraph', () => {
  const rows = ['  وثالثها لازم يتسجّل بالـ budget', '  template', '  الرسمي.'];
  assert.deepEqual(rtlRows(rows), [true, true, true]);
});

test('blank rows and drawn lines separate paragraphs', () => {
  const rows = [
    '● تمام، باختصار:',
    '',
    '  This paragraph is plain English.',
    '────────────────────',
    '❯ ',
    '────────────────────',
    '  وهلأ السؤال: الرسالة لجين انبعتت ولا لسا؟',
  ];
  assert.deepEqual(rtlRows(rows), [true, false, false, false, false, false, true]);
});

test('Arabic that leans heavily on English terms is still right to left', () => {
  // More Latin letters than Arabic ones, but an Arabic sentence all the same.
  const rows = [
    '  ١. Message لجين: "take GründerCafé out of T4.2، وزيدي direct costs column" (travel',
    '  وhosting وAI، حوالي 8,500 يورو).',
    '  ٢. الـ side job بالجامعة: تطلب ترفعه من 7 hours لـ 10 hours بالأسبوع. الـ form جاهز، بس',
    '  غيّر الـ end date لآخر عقدك بـ 2027 بدل 2028.',
    '  ٣. بالـ official budget template: اكتب 3.6 PM مش 18.',
  ];
  assert.deepEqual(rtlRows(rows), [true, true, true, true, true]);
});

test('a block that opens in English but is a third Arabic is right to left', () => {
  const rows = ['  Message لجين جاهزة بس مش واضح إذا انبعتت'];
  assert.deepEqual(rtlRows(rows), [true]);
});

test('a block that opens in Arabic is right to left even when English dominates', () => {
  const rows = ['  بالـ official budget template and the personnel costs column'];
  assert.deepEqual(rtlRows(rows), [true]);
});

test('an English paragraph with one Arabic word stays left to right', () => {
  const rows = ['  The word مرحبا means hello in Arabic,', '  and that is all there is to it.'];
  assert.deepEqual(rtlRows(rows), [false, false]);
});

test('status lines and empty input are left alone', () => {
  assert.deepEqual(rtlRows(['✻ Sautéed for 10s · done 1:30 PM', '', '']), [false, false, false]);
  assert.deepEqual(rtlRows([]), []);
});

test('an Arabic suggestion on an empty prompt line makes the line right to left', () => {
  const full = '\u276F ثبّت حل الـ packaging هلأ';
  assert.equal(promptLineText('\u276F ', full), full);
  assert.deepEqual(rtlRows(['────', promptLineText('\u276F ', full), '────']), [false, true, false]);
});

test('what you typed decides the prompt line, not the suggestion', () => {
  // English typed in front of leftover dimmed Arabic stays left to right.
  const typed = '\u276F fix the build';
  assert.equal(promptLineText(typed, typed + ' ثبّت حل الـ packaging هلأ'), typed);
  assert.deepEqual(rtlRows([promptLineText(typed, typed + ' ثبّت حل')]), [false]);
});

test('an English suggestion or an empty prompt line stays left to right', () => {
  const full = '\u276F Try "edit renderer.js"';
  assert.deepEqual(rtlRows([promptLineText('\u276F ', full)]), [false]);
  assert.deepEqual(rtlRows([promptLineText('\u276F ', '\u276F ')]), [false]);
});
