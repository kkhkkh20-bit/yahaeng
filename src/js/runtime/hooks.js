// 확장 자리: 나중에 붙는 기능이 기존 함수를 덮어쓰는 대신 여기에 등록한다.
// 예전에는 모듈마다 `const _old = f; f = function () { _old(); 내 것(); }` 를 써서 한 함수가 일곱 겹까지 쌓였고,
// 무엇이 어떤 순서로 붙었는지 보려면 파일을 다 뒤져야 했다. 이제 목록은 snapshot() 으로, 연결은 47zz0_city_extend.js 한 곳에서 본다.
//   before(이름, fn)   원래 함수 앞에서        fn(...인자)
//   after(이름, fn)    원래 함수 뒤에서        fn(...인자)          결과는 그대로
//   map(이름, fn)      결과를 바꾼다           fn(결과, ...인자)
//   around(이름, fn)   감싼다                  fn(next, ...인자)     next(...인자) 로 안쪽을 부른다
//   extend(이름, 원래)  위 등록을 거치는 함수를 돌려준다
// 순서: 먼저 등록한 것이 안쪽. 뒤에서 붙는 것(after · map)은 등록한 차례대로, 앞에서 붙는 것(before)은 거꾸로 돈다.
function createHooks() {
  const lists = new Map(), extended = new Set();
  const list = name => { let L = lists.get(name); if (!L) lists.set(name, L = []); return L; };
  const add = kind => (name, fn) => { if (typeof fn !== 'function') throw new TypeError('hook ' + name + ': 함수가 아니다'); list(name).push({ kind, fn }); };
  const call = (L, i, base, args) => {
    if (i < 0) return base(...args);
    const { kind, fn } = L[i];
    if (kind === 'around') return fn((...a) => call(L, i - 1, base, a), ...args);
    if (kind === 'before') { fn(...args); return call(L, i - 1, base, args); }
    const r = call(L, i - 1, base, args);
    if (kind === 'map') return fn(r, ...args);
    fn(...args); return r;
  };
  return {
    before: add('before'), after: add('after'), map: add('map'), around: add('around'),
    extend(name, base) {
      if (typeof base !== 'function') throw new TypeError('extend ' + name + ': 원래 함수가 없다');
      if (extended.has(name)) throw new Error('extend ' + name + ': 두 번 연결했다');
      extended.add(name); const L = list(name); return (...args) => call(L, L.length - 1, base, args);
    },
    unconnected: () => [...lists.keys()].filter(n => !extended.has(n)),   // 등록은 했는데 연결이 빠진 이름 (있으면 그 기능은 돌지 않는다)
    snapshot: () => Object.fromEntries([...lists].map(([n, L]) => [n, L.map(h => h.kind)])),
  };
}
const cityHooks = createHooks();
