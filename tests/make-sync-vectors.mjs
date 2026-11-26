/**
 * LingoLife — يولّد متّجهاتِ التوافق بين الـ PWA وأندرويد من كود الـ PWA نفسه.
 *
 * ⚠️ **المتوقَّعُ في اختبار التوافق عند أندرويد يُنتَج هنا — لا يُكتَب باليد**
 *    ولا يُنسَخ من ناتج أندرويد. هذا السكربت يحمّل حالةَ جهازٍ مسجَّلةً
 *    (`mobileBefore`) في قاعدةٍ حقيقيّةٍ في المتصفّح، ويشغّل `planMerge`
 *    والقرارات و`applyMerge` الحقيقيّة، ويكتب ما فعلته الـ PWA.
 *
 * التشغيل (بخادمٍ ساكنٍ على جذر المستودع، كما في tests/README.md):
 *
 *   python3 -m http.server 8124 &
 *   node tests/make-sync-vectors.mjs http://localhost:8124 \
 *        <in: sync_vectors.json> <out: sync_vectors.json> [<in: back-input.json> <out: sync_back.json>]
 *
 * - الأوّل: يعيد حساب `plan` و`applied` و`mobileAfter` و`again` من
 *   `mobileBefore` + `pkg` + `decisions` (المدخلاتُ تبقى كما هي).
 * - الثاني (اختياريّ): `back-input.json` يكتبه اختبارُ أندرويد
 *   (`LL_SYNC_BACK_OUT`) — حالةُ التابلت وحزمةُ أندرويد؛ فيُطبِّقها الـ PWA
 *   ويكتب `plan` و`applied` و`tabletAfter`.
 */

import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';

const [base, vin, vout, bin, bout] = process.argv.slice(2);
if (!base || !vin || !vout) {
  console.error('usage: make-sync-vectors.mjs <base-url> <in> <out> [<back-in> <back-out>]');
  process.exit(2);
}

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[pageerror]', e.message));
await page.goto(`${base.replace(/\/$/, '')}/tests/index.html`);

async function run(device, before, pkg, decisions) {
  return page.evaluate(async ({ device, before, pkg, decisions }) => {
    const d = await import('/tests/sync-devices.js');
    const db = await import('/js/db/database.js');
    const { STORE_NAMES } = await import('/js/db/schema.js');
    const { planMerge } = await import('/js/services/sync/merge-planner.js');
    const { applyMerge } = await import('/js/services/sync/merge-apply.js');
    const { resolveConflict } = await import('/js/services/sync/conflicts.js');
    await d.resetDevices([device]);
    d.activate(device);
    for (const [store, rows] of Object.entries(before)) {
      if (!STORE_NAMES.includes(store) || !rows.length) continue;
      // eslint-disable-next-line no-await-in-loop
      await db.withTx(store, 'readwrite', async (tx) => {
        for (const r of rows) {
          // eslint-disable-next-line no-await-in-loop
          await db.req(tx.objectStore(store).put(r));
        }
      });
    }
    const plan = await planMerge(pkg);
    const planOut = JSON.parse(JSON.stringify(plan)); // as planned, before any decision
    for (const [id, resolution] of decisions) resolveConflict(plan, id, resolution);
    const applied = await applyMerge(plan);
    const after = {};
    for (const store of STORE_NAMES) {
      // eslint-disable-next-line no-await-in-loop
      after[store] = await db.withTx(store, 'readonly', (tx) => db.req(tx.objectStore(store).getAll()));
    }
    const again = JSON.parse(JSON.stringify(await planMerge(pkg)));
    return { plan: planOut, applied: applied?.applied ?? applied, after, again };
  }, { device, before, pkg, decisions });
}

const v = JSON.parse(readFileSync(vin, 'utf8'));
const r = await run('mobile', v.mobileBefore, v.pkg, v.decisions);
v.plan = r.plan;
v.applied = r.applied;
v.mobileAfter = r.after;
v.again = r.again;
writeFileSync(vout, JSON.stringify(v));
console.log('vectors:', vout, 'applied', JSON.stringify(v.applied));

if (bin && bout) {
  const b = JSON.parse(readFileSync(bin, 'utf8'));
  const rb = await run('tablet', b.tablet, b.pkg, []);
  writeFileSync(bout, JSON.stringify({ plan: rb.plan, applied: rb.applied, tabletAfter: rb.after }));
  console.log('back:', bout, 'applied', JSON.stringify(rb.applied), 'conflicts', rb.plan.conflicts.length);
}

await browser.close();
