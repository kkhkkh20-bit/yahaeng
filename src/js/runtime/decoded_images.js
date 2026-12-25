// 큰 그림(체형 시트 · 차 그림)을 화면 밖에서 풀어(decode) 들고 있는 곳.
// 브라우저는 <img> 를 처음 그릴 때 그 자리에서 압축을 풀고, 메모리가 모자라면 푼 것을 버렸다가 다음에 또 푼다 —
// 큰 그림 하나에 수십~백 ms라 그 프레임이 멈칫한다. 여기서는 파일 내용(Blob)을 createImageBitmap 에 넘겨 화면 밖에서 풀고,
// 픽셀 예산 안에서 직접 들고 있는다. 예산을 넘으면 오래 안 쓴 것부터 닫고, 다시 필요해지면 또 화면 밖에서 푼다.
//   get(key, img)  준비됐으면 푼 그림(ImageBitmap), 아직이면 null (요청은 걸어 둔다). 풀 수 없는 환경이면 img 를 그대로 돌려준다
//   pending(key)   지금 푸는 중인가
//   pin: true      예산과 상관없이 계속 들고 있는다 (매 프레임 쓰는 그림)
function createDecodedImages(maxPixels, env = {}) {
  const decode = env.decode || (typeof createImageBitmap === 'function' && typeof fetch === 'function'
    ? img => fetch(img.src).then(r => r.blob()).then(b => createImageBitmap(b)) : null);
  const now = env.now || (() => performance.now()), onReady = env.onReady || (() => {});
  const entries = new Map(), failed = new Set(); let pixels = 0;
  const close = e => { try { e.bitmap?.close?.(); } catch (x) {} };
  const trim = keep => {
    while (pixels > maxPixels) { let ok = null, oe = null;
      for (const [k, e] of entries) if (e.bitmap && !e.pin && e !== keep && (!oe || e.used < oe.used)) { ok = k; oe = e; }
      if (!oe) break; entries.delete(ok); pixels -= oe.pixels; close(oe); }
  };
  return {
    get(key, img, opt = {}) {
      if (!decode || failed.has(key)) return img;
      const e = entries.get(key); if (e) { if (e.bitmap) { e.used = now(); return e.bitmap; } return null; }
      const rec = { bitmap: null, pixels: (img.width || img.w || 0) * (img.height || img.h || 0), used: now(), pin: !!opt.pin };
      entries.set(key, rec);
      decode(img).then(bitmap => { if (entries.get(key) !== rec) { close({ bitmap }); return; }
        rec.bitmap = bitmap; rec.used = now(); pixels += rec.pixels; trim(rec); onReady(key, rec.pin); },
        () => { if (entries.get(key) === rec) entries.delete(key); failed.add(key); onReady(key, rec.pin); });
      return null;
    },
    pending(key) { const e = entries.get(key); return !!e && !e.bitmap; },
    delete(key) { const e = entries.get(key); if (!e) return; entries.delete(key); if (e.bitmap) { pixels -= e.pixels; close(e); } },
    clear() { for (const k of [...entries.keys()]) this.delete(k); failed.clear(); },
    snapshot() { return { entries: entries.size, ready: [...entries.values()].filter(e => e.bitmap).length, pixels, bytes: pixels * 4, maxPixels, failed: failed.size }; },
  };
}
const COARSE_DECODE = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
// 다시 그리기 요청은 계속 들고 있는 그림(pin)이 준비됐을 때만: 체형 시트는 다음에 그릴 때 쓰면 되고, 풀릴 때마다 요청하면 멈춘 화면이 계속 그려진다
const decodedImages = createDecodedImages(COARSE_DECODE ? 16e6 : 32e6, { onReady: (key, pin) => { if (pin && typeof requestWorldRender === 'function') requestWorldRender(); } });
