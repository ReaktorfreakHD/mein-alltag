"""Setzt quelle/ zur fertigen App in docs/ zusammen. Aufruf: python3 bauen.py"""
import base64,datetime,hashlib,json,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
L=lambda f:open('quelle/'+f,encoding='utf-8').read()
def ersetze(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
css,js,html,sw=L('style.css'),L('app.js'),L('index.html'),L('sw.js')
js=ersetze(js,'/*TEILE*/',L('bereiche.js')+L('scan.js')+L('speicher.js'))
SCHRIFT=[('Red Hat Display','700','display'),('Red Hat Text','400 700','text')]
UR={'':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    '-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'}
css=''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(schrift/{d}{e}.woff2) format("woff2");unicode-range:{r}}}\n' for n,w,d in SCHRIFT for e,r in UR.items())+css
shutil.rmtree('docs',ignore_errors=True); os.makedirs('docs')
for d in ('schrift','bild'): shutil.copytree(d,'docs/'+d)
shutil.copy('quelle/manifest.webmanifest','docs/'); open('docs/.nojekyll','w').close()
rest=sorted(os.path.relpath(os.path.join(p,f),'docs') for p,_,fs in os.walk('docs') for f in fs if f.endswith(('.woff2','.png','.webmanifest')))
# Kennung der Fassung aus dem Inhalt: gleiche Quellen ergeben die gleiche Fassung
h=hashlib.sha256(); [h.update(x.encode()) for x in (css,js,html,sw)]; [h.update(open('docs/'+f,'rb').read()) for f in rest]
F=h.hexdigest()[:12]; heute=datetime.date.today().strftime('%d.%m.%Y')
js=ersetze(js,'%STAND%',heute)
assert '</script' not in js and '</style' not in css
html=ersetze(html,'<link rel="stylesheet" href="style.css">','<style>\n'+css+'</style>')
skript='\n'+js+'\n'
html=ersetze(html,'<script src="app.js"></script>','<script>'+skript+'</script>')
html=ersetze(html,'%SKRIPT%','sha256-'+base64.b64encode(hashlib.sha256(skript.encode()).digest()).decode())
html=ersetze(html,'</body>',f'<!-- mein-alltag-{F} -->\n</body>')
open('docs/index.html','w',encoding='utf-8').write(html)
open('docs/sw.js','w',encoding='utf-8').write(ersetze(ersetze(sw,'%FASSUNG%',F),'%DATEIEN%',json.dumps(['./']+rest)))
print('Fassung',F,heute,round(sum(os.path.getsize(os.path.join(p,f)) for p,_,fs in os.walk('docs') for f in fs)/1024),'KB')
