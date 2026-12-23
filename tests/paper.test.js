import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolvePaper, PAPER_SIZES } from '../server/utils/paper.js';
import { gridOf, layoutSheet } from '../server/utils/layout.js';
import { renderSheetDocument } from '../server/utils/render.js';

const SITE = { sheetWidth: 8.5, sheetHeight: 11, sheetMargin: 0.5, labelWidth: 2.5, labelHeight: 1, labelGap: 0, labelTextSize: 9, cutGuides: true };

test('with nothing asked for, the site\'s paper is used as its settings have it', () => {
  const paper = resolvePaper(SITE);
  assert.deepEqual([paper.sheetWidth, paper.sheetHeight, paper.paper, paper.orientation], [8.5, 11, 'default', 'portrait']);
  const wide = resolvePaper({ ...SITE, sheetWidth: 11, sheetHeight: 8.5 });
  assert.deepEqual([wide.sheetWidth, wide.sheetHeight, wide.orientation], [11, 8.5, 'landscape']);
});

test('a preset paper is portrait unless landscape is asked for, which swaps its sides', () => {
  assert.deepEqual([resolvePaper(SITE, { paper: 'a4' }).sheetWidth, resolvePaper(SITE, { paper: 'a4' }).sheetHeight], [8.27, 11.69]);
  const landscape = resolvePaper(SITE, { paper: 'a4', orientation: 'landscape' });
  assert.deepEqual([landscape.sheetWidth, landscape.sheetHeight, landscape.paper, landscape.orientation], [11.69, 8.27, 'a4', 'landscape']);
});

test('landscape and portrait also turn the site\'s own paper', () => {
  const landscape = resolvePaper(SITE, { orientation: 'landscape' });
  assert.deepEqual([landscape.sheetWidth, landscape.sheetHeight], [11, 8.5]);
  const portrait = resolvePaper({ ...SITE, sheetWidth: 11, sheetHeight: 8.5 }, { paper: 'default', orientation: 'portrait' });
  assert.deepEqual([portrait.sheetWidth, portrait.sheetHeight], [8.5, 11]);
});

test('an unknown paper or orientation is ignored', () => {
  const paper = resolvePaper(SITE, { paper: 'nonsense', orientation: 'sideways' });
  assert.deepEqual([paper.sheetWidth, paper.sheetHeight, paper.paper, paper.orientation], [8.5, 11, 'default', 'portrait']);
});

test('landscape letter holds a different grid than portrait', () => {
  assert.deepEqual(gridOf(resolvePaper(SITE, { paper: 'letter' }))[1], { columns: 3, rows: 10, perPage: 30 });
  assert.deepEqual(gridOf(resolvePaper(SITE, { paper: 'letter', orientation: 'landscape' }))[1], { columns: 4, rows: 7, perPage: 28 });
});

test('a label too big for a small paper is explained', () => {
  const [error] = gridOf(resolvePaper(SITE, { paper: 'a6' }));
  assert.equal(error, null);
  const [tooBig] = gridOf(resolvePaper({ ...SITE, labelWidth: 4 }, { paper: 'a6' }));
  assert.equal(tooBig.code, 400);
});

test('the print page is sized to the paper chosen and offers every paper', () => {
  const config = resolvePaper(SITE, { paper: 'legal', orientation: 'landscape' });
  const [, layout] = layoutSheet([{ quantity: 1, code: '036000291452', name: 'x', showText: false }], config);
  const html = renderSheetDocument({ title: 'T', layout, config, siteSize: { width: 8.5, height: 11 } });
  assert.match(html, /@page \{ size: 14in 8\.5in;/);
  assert.match(html, /<option value="legal" selected>/);
  assert.match(html, /<option value="landscape" selected>/);
  assert.match(html, /<option value="default">Site default \(8\.5 × 11 in\)/);
  for(const size of PAPER_SIZES) assert.ok(html.includes(`value="${size.key}"`), size.key);
});
