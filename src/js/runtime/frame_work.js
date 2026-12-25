// 한 프레임에 해도 되는 '무거운 한 번짜리 일'의 예산 (지도 띠 굽기 · 사람 옷 칠하기 …).
// 이런 일은 종류마다 따로 제한하면 같은 프레임에 겹쳐 멈칫한다. 한곳에서 시간을 재고, 예산이 남았을 때만 시작하게 한다.
//   frameWork.begin()        그리기를 시작할 때 (프레임마다 한 번)
//   frameWork.can()          예산이 남았나 — 시작해도 되나
//   frameWork.run(fn)        fn 을 돌리고 걸린 시간을 예산에서 뺀다 (결과를 돌려준다)
// 예산이 없어도 꼭 해야 하는 일은 그냥 run 으로 돌린다 (시간은 기록된다 — 그 프레임의 다른 일이 미뤄진다).
function createFrameWork(budgetMs, now = () => performance.now()) {
  let spent = 0, frames = 0;
  return {
    begin() { spent = 0; frames++; },
    can() { return spent < budgetMs; },
    run(fn) { const t0 = now(); try { return fn(); } finally { spent += now() - t0; } },
    get spent() { return spent; }, get frame() { return frames; }, budgetMs,
  };
}
const frameWork = createFrameWork(4);
