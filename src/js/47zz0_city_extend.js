// ---------------------------------------------------------------- 자유 모드 확장 연결 (runtime/hooks.js)
// 아래 함수들은 여러 모듈이 cityHooks 에 등록한 것을 거쳐 돈다. 새 기능을 붙일 때는 함수를 덮어쓰지 말고 cityHooks.after/before/map/around 로 등록한다.
// 등록할 함수가 여기 없으면 한 줄 더한다 — 빠뜨리면 그 기능은 돌지 않는다 (tests/integration/hooks.cjs 가 잡는다).
cityUpdate = cityHooks.extend('cityUpdate', cityUpdate);   // 매 프레임, 도시 전체가 끝난 뒤
staffInit = cityHooks.extend('staffInit', staffInit);   // 도시를 시작할 때 (새 기능의 상태 초기화)
staffUpdate = cityHooks.extend('staffUpdate', staffUpdate);   // 매 프레임 (자유 모드 기능의 갱신은 대부분 여기)
staffSpawn = cityHooks.extend('staffSpawn', staffSpawn);   // 건물에 들어가 직원을 세울 때
cityActionList = cityHooks.extend('cityActionList', cityActionList);   // [행동] 후보
shopAction = cityHooks.extend('shopAction', shopAction);
npcDown = cityHooks.extend('npcDown', npcDown);   // 누가 쓰러질 때
brawlHit = cityHooks.extend('brawlHit', brawlHit);
repPrice = cityHooks.extend('repPrice', repPrice);
repWitnessMul = cityHooks.extend('repWitnessMul', repWitnessMul);
drawGuard = cityHooks.extend('drawGuard', drawGuard);
drawCarScorch = cityHooks.extend('drawCarScorch', drawCarScorch);
drawStreetDeco = cityHooks.extend('drawStreetDeco', drawStreetDeco);
drawStreetDecoGlow = cityHooks.extend('drawStreetDecoGlow', drawStreetDecoGlow);
drawStoreSigns = cityHooks.extend('drawStoreSigns', drawStoreSigns);
drawMiniCity = cityHooks.extend('drawMiniCity', drawMiniCity);
