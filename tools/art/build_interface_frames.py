"""Original SVG interface frames; fixed corner cuts and no baked-in text.
The SVGs are authored here, without generated images or external dependencies.
"""
from pathlib import Path
import json
R=Path(__file__).resolve().parents[2];O=R/'src/art/hud/frames'
def save(name,w,h,body):
 (O/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>\n')
def panel(name,w,h,fill,stroke):
 d=f'M4 1H{w-5}L{w-1} 5V{h-5}L{w-5} {h-1}H5L1 {h-5}V5Z'
 save(name,w,h,f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"/><path d="M6 4H18" stroke="{stroke}" stroke-width="1" opacity=".5"/>')
styles={
 'secondary':[('#12212b','#657b85'),('#20333e','#d7cfbb'),('#263f49','#ece5d5'),('#101b24','#364a55')],
 'primary':[('#eae2ce','#f4ecd9'),('#f8efd9','#fff8e5'),('#c6bea9','#dfd6c1'),('#26333b','#50606a')],
 'danger':[('#241e23','#a77263'),('#39272a','#d7a28e'),('#4b2d2d','#e7b6a2'),('#171d25','#47525d')]}
for kind,states in styles.items():
 for state,(fill,stroke)in zip(['normal','hover','pressed','disabled'],states):panel(f'menu-{kind}-{state}',96 if kind=='primary'else 64,48,fill,stroke)
for name,w,h,fill,stroke in [('brand-panel',96,64,'#111c26','#657883'),('brand-inset',96,64,'#0e1922','#344c58'),('dialog-frame',96,64,'#101c27','#a5a798'),('menu-frame',96,64,'#111c26','#657883')]:panel(name,w,h,fill,stroke)
for state,fill,stroke in [('normal','#132530','#8a9fa5'),('available','#263334','#e6dcc4'),('hover','#2a3b40','#fff0cb'),('pressed','#dbd1b9','#f3e9d0'),('learned','#e7dfcc','#f4ecd9'),('locked','#13212a','#526773')]:
 save('brand-node-'+state,60,60,f'<circle cx="30" cy="30" r="28" fill="{fill}" stroke="{stroke}" stroke-width="1.7"/><circle cx="30" cy="30" r="23.5" fill="none" stroke="{stroke}" stroke-width=".6" opacity=".3"/>')
for state,fill,stroke in [('control','#10202b','#899da4'),('primary','#1b343d','#ece3cc'),('selected','#e7dfcc','#fff3d9'),('danger','#71382f','#f0b4a1')]:
 save('field-'+state,96,96,f'<circle cx="48" cy="48" r="44.5" fill="{fill}" fill-opacity=".94" stroke="{stroke}" stroke-width="1.8"/><path d="M27 12a42 42 0 0 1 42 0" fill="none" stroke="{stroke}" stroke-opacity=".45" stroke-width="1"/>')
(O/'interface-v272.json').write_text(json.dumps({'version':272,'authoring':'Original deterministic SVG source in tools/art/build_interface_frames.py','palette':{'paper':'#eae2ce','ink':'#111c26','line':'#657883','alert':'#a77263'},'slicing':12,'includes':'Menu normal/hover/pressed/disabled, panels, six original circular node states, four touch states','fonts':'Separate live Korean UI text; no text in frames'},indent=2)+'\n')
