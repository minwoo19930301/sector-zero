"""Distribute a self-contained, offline HTML copy of the browser game."""
from pathlib import Path
from base64 import b64encode
import os, html
root=Path(__file__).resolve().parent.parent
p=root/'Play'
def base(f):return b64encode(f.read_bytes()).decode()
page=(p/'index.html').read_text()
css=(p/'game.css').read_text().replace('url(Barlow.ttf)','url(data:font/ttf;base64,'+base(p/'Barlow.ttf')+')')
js=(p/'game.js').read_text().replace('</script',r'<\/script')
page=page.replace('<link rel="stylesheet" href="game.css">','<style>'+css+'</style>')
a,b=page.split('<script src="game.js"></script>')
dest=root/'Sector Zero.html'
with dest.open('w') as o:
 o.write(a)
 for f in sorted([p/'line.json',*p.glob('*.glb'),*(p/'textures').glob('*')]):
  if f.name.startswith('.'): continue
  o.write('<script type="application/octet-stream" id="file-'+str(f.relative_to(p))+'">'+base(f)+'</script>\n')
 for f in sorted([*p.glob('*LICENSE*'),*p.glob('*OFL*'),p/'Credits.txt']):
  if f.exists():o.write('<template>'+html.escape(f.read_text())+'</template>\n')
 o.write('<script>'+js+'</script>'+b)
print(dest,dest.stat().st_size)
