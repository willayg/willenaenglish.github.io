#!/usr/bin/env python3
"""Regenerate Living Tree static scenery from its editable SVG. No image AI.
Requires Node, Inkscape and Pillow; used only when the tree's art changes."""
from pathlib import Path
import subprocess, tempfile, json
from PIL import Image

app=Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td); module=tmp/'art.mjs'
    module.write_text((app/'living-tree-tall.js').read_text())
    run="import {paintTemple,TEMPLE_W,TEMPLE_H} from "+json.dumps(module.as_uri())+"; console.log('<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" viewBox=\\\"0 0 '+TEMPLE_W+' '+TEMPLE_H+'\\\" width=\\\"'+TEMPLE_W+'\\\" height=\\\"'+TEMPLE_H+'\\\">'+paintTemple({bake:true})+'</svg>');"
    svg=tmp/'scene.svg'
    svg.write_text(subprocess.check_output(['node','--input-type=module','-e',run],text=True))
    png=tmp/'scene.png'
    subprocess.run(['inkscape',str(svg),'--export-filename='+str(png),'--export-width=2850'],check=True)
    im=Image.open(png).convert('RGB')
    assert im.size==(2850,1770),im.size
    out=app/'tree-cache';out.mkdir(exist_ok=True)
    # Three physical pixels of overlapping bleed on every shared tile edge.
    for row in range(2):
        for col in range(2):
            x0=max(0,col*1425-3); y0=max(0,row*885-3)
            x1=min(2850,(col+1)*1425+3); y1=min(1770,(row+1)*885+3)
            name=f'tree-{col}-{row}.webp'
            im.crop((x0,y0,x1,y1)).save(out/name,quality=92,method=6)
            print(name,(x0,y0,x1,y1),(out/name).stat().st_size)
