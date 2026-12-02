import assert from 'node:assert/strict';

// Read the browser's composited pixels. A small outline passes the rectangle
// contract but fails the surrounding-page comparison.
export async function checkPaintedSpotlight(page) {
  await page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().filter(a => a.id.startsWith('atlas-')).map(a => a.finished));
  });
  const target = await page.locator('[data-guide-target]').boundingBox();
  const points = [[4, 4], [Math.round(target.x + target.width / 2), Math.round(target.y + target.height / 2)]];
  const lit = await page.screenshot({scale: 'css'});
  const bare = await page.screenshot({scale: 'css', style: '.coach-shade { visibility: hidden !important }'});
  const pixels = await page.evaluate(async ({pictures, points}) => {
    return Promise.all(pictures.map(async data => {
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], {type:'image/png'}));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d', {willReadFrequently:true});
      context.drawImage(bitmap, 0, 0);
      bitmap.close();
      return points.map(([x,y]) => [...context.getImageData(x,y,1,1).data].slice(0,3));
    }));
  }, {pictures:[lit,bare].map(image=>image.toString('base64')),points});
  const [[outside, inside], [unshaded, targetColor]] = pixels;
  assert.ok(unshaded.every((value, i) => value - outside[i] >= 34), 'The guide visibly dims the surrounding page');
  assert.ok(inside.every((value, i) => Math.abs(value - targetColor[i]) <= 4), 'The real control stays in a clear cutout');
  return {outside, unshaded, inside, targetColor};
}
