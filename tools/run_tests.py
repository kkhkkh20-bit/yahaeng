# 야행 테스트 한 번에 돌리기:  python3 tools/run_tests.py [--quick] [--fast] [--no-build]
#   --fast: 핵심 묶음만(몇 분) · 기본: 전체(이동 전수 점검 포함, 30분 넘게) — 전체는 마일스톤 때
#   1) build.py 로 빌드  2) 도달 검사(validate)  3) 회귀 테스트(병렬, 실패한 것은 한 번 더 — 시간에 민감한 것이 있다)  4) 무작위 조작(fuzz)
#   --quick 은 fuzz 를 건너뛴다. 끝에 실패 목록을 보여 주고, 하나라도 실패하면 종료 코드 1
# 테스트는 build/preview_city.html 을 연다. 새 테스트는 tests/rev/ 에 t_*.py 로 두면 자동으로 포함된다 (오류가 나면 0 이 아닌 코드로 끝나게 쓸 것)
import asyncio, concurrent.futures as cf, glob, os, re, shutil, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG = os.path.join(ROOT, 'build', 'test_logs'); os.makedirs(LOG, exist_ok=True)
SUITE = sorted(glob.glob(os.path.join(ROOT, 'tests', 'rev', 't_*.py')) + glob.glob(os.path.join(ROOT, 'tests', 'rev', 'r[0-9].py'))) + \
        [os.path.join(ROOT, 'tests', 'mis', f) for f in ('troutes.py', 'troutes2.py', 'tfeat2.py', 'tm1.py')]

# 빠른 묶음 (--fast): 매번 돌리는 핵심만 — 버튼·공격·세력·도시·의뢰 1·연습·구역·창문 (몇 분). 전체는 마일스톤 때만
FAST = ['t_menu', 't_new_campaign', 't_linear_campaign', 't_review_clarity', 't_vip_choice_loop', 't_first_contract', 't_first_night', 't_growth', 't_security_readout', 't_mission_identity', 't_review_gameflow', 't_dart_intent', 't_replay_loop', 't_camera_cable', 't_stair_witness', 't_stair_traffic', 't_effects_motion', 't_mobile_controls', 't_crouch_layout', 't_graphite_finish', 't_hud_loadout', 't_hud_systems', 't_input_boundaries', 't_contract_guidance','t_learning_route', 't_world_boundary', 't_recovery_buffer', 't_continuity_review', 't_review_fixes', 't_mobile_flow', 't_interface', 't_skill_rewards_range', 't_skill_diagram', 't_skill_tree_finish', 't_walkway_clearance', 't_electric_skill', 't_ability_locks', 't_skill_tree', 't_assassin_skills', 't_pixelfx_bush', 't_disguise_lighting', 't_world_realism', 't_multilevel_pursuit', 't_sprite_ownership', 't_ai_evidence', 't_copy_scenarios', 't_building_search', 't_contract_density', 't_access_evidence', 't_scene_layers', 't_camera_presentation', 't_patrol_motion', 't_target_body', 't_mission_flow', 't_mission_progress', 't_roof_routes', 't_height_cues', 't_combat_policy', 't_environment_targets', 't_stair_geometry', 't_world_alignment', 't_interaction_flow', 't_disguise_ai', 't_disguise_reports', 't_btn4', 't_hanging_controls', 't_ko', 't_cqc', 't_fac', 't_instig', 't_rel', 't_city', 't_m1x', 't_choice', 't_change', 't_v33', 't_tut', 't_ui2', 't_zone', 'r3', 'tm1']
FAST.extend(['t_original_readability','t_cast_vision'])
FAST.append('t_tutorial_markers')
FAST.extend(['t_tutorial_resilience','t_opening_episode'])
FAST.append('t_progression_v203')
FAST.extend(['t_story_episodes','t_boss_story','t_episode_continuity','t_occupied_lights','t_dialogue_proportions'])
FAST.append('t_caseboard')
FAST.extend(['t_target_personality','t_art_finish'])
FAST.extend(['t_play_space','t_roof_privacy'])
FAST.append('t_room_switches')
FAST.extend(['t_room_finish','t_event_feedback'])
FAST.append('t_ledge_facing')
FAST.extend(['t_field_learning','t_beginner_clarity'])
FAST.extend(['t_field_hud','t_quick_items','t_touch_layout'])
FAST.extend(['t_pair_counterplay','t_compound_progression'])
FAST.extend(['t_ordinary_footsteps','t_hearing_priority'])
FAST.extend(['t_disguise_passers','t_roof_sight_field','t_corner_whistle','t_whistle_door_route'])
FAST.append('t_hunt_flow')
FAST.append('t_wall_drain')
FAST.append('t_play_opportunities')
FAST.append('t_objective_access')
FAST.append('t_settings_finish')
FAST.append('t_dawn_dispatch')
FAST.extend(['t_free_city_pilot','t_world_art','t_building_finish','t_entry_courtyard'])
FAST.extend(['t_window_peek_surface','t_light_presentation'])
FAST.extend(['t_campaign_depth','t_campaign_variety','t_office_campaign','t_play_polish','t_play_wayfinding'])
FAST.extend(['t_review_polish','t_render_cache_lifecycle'])
FAST.append('t_render_stability')
FAST.extend(['t_skill_preparation','t_assassination_rhythm','t_takedown_beats','t_finish_review','t_physical_interactions','t_hero_fluid_motion','t_action_flow'])
if '--fast' in sys.argv: SUITE = [f for f in SUITE if os.path.basename(f)[:-3] in FAST]

def run(path, timeout=400):
    name = os.path.relpath(path, ROOT); t0 = time.time()
    try: r = subprocess.run([sys.executable, os.path.basename(path)], cwd=os.path.dirname(path), capture_output=True, text=True, timeout=timeout); code, out = r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired as e: code, out = 124, 'TIMEOUT'
    bad = code != 0 or 'Traceback' in out or bool(re.search(r"errs'?,? \[['\"]", out))  # 페이지 오류를 출력하고 0 으로 끝난 경우도 실패
    open(os.path.join(LOG, name.replace('/', '_') + '.log'), 'w').write(out)
    return name, bad, code, time.time() - t0, out.strip().splitlines()[-1:] if out.strip() else []

async def validate():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.join(ROOT, 'build', 'preview_city.html')); await pg.wait_for_timeout(1500)
        v = await pg.evaluate('() => window.__game.validate()'); await b.close(); return v, errs

def main():
    subprocess.run([sys.executable, os.path.join(ROOT, 'tests/integration/test_build_pipeline.py')], cwd=ROOT, check=True)
    if shutil.which('node'):
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/sprite_sources.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/physical_interactions.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/runtime_stability.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/canvas_cache.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/frame_budget.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/hooks.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/render_demand.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/ambient_chats.cjs')], cwd=ROOT, check=True)
        subprocess.run(['node', os.path.join(ROOT, 'tests/integration/sign_culling.cjs')], cwd=ROOT, check=True)
    if '--no-build' not in sys.argv: subprocess.run([sys.executable, os.path.join(ROOT, 'build.py')], check=True)
    v, errs = asyncio.run(validate()); print('도달 검사:', '통과' if not v and not errs else ('문제 ' + str(v) + str(errs)))
    fails = [] if not v and not errs else ['validate']
    with cf.ThreadPoolExecutor(4) as ex: res = list(ex.map(lambda f: run(f, 900 if 't_trav' in f else 400), SUITE))  # 이동 전수 점검은 오래 걸린다
    retry = [r[0] for r in res if r[1]]
    for name in retry:  # 병렬 실행 때 시간에 밀려 떨어진 것은 혼자 한 번 더
        r = run(os.path.join(ROOT, name), 900 if 't_trav' in name else 400); res = [r if x[0] == name else x for x in res]
    for name, bad, code, dt, tail in res: print(('실패 ' if bad else '통과 ') + f'{name} ({dt:.0f}초)' + (f' — {tail}' if bad else ''))
    fails += [r[0] for r in res if r[1]]
    if '--quick' not in sys.argv:
        r = run(os.path.join(ROOT, 'tests', 'rev', 'fuzz.py'), timeout=1200); print(('실패 ' if r[1] else '통과 ') + 'fuzz'); fails += [r[0]] if r[1] else []
    print('\n결과:', '모두 통과' if not fails else '실패 ' + ', '.join(fails), f'(로그: {os.path.relpath(LOG, ROOT)}/)')
    sys.exit(1 if fails else 0)

if __name__ == '__main__': main()
