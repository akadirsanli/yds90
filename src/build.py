# Kaynak dosyaları tek bir HTML'de birleştirir: python3 build.py
import pathlib
D=pathlib.Path(__file__).parent;R=lambda f:(D/f).read_text(encoding='utf-8').strip()
data={'d-q':'\n\n'.join(R(f'q_{x}.txt') for x in('m1','m2','m3','m4','x1','x2','x3')),'d-g':R('g.txt'),'d-tac':R('tac.txt'),'d-s':R('s.txt'),
 'w-verbs':R('w_verbs.txt'),'w-nouns':R('w_nouns.txt'),'w-adj':R('w_adj.txt'),'w-phr':R('w_phr.txt'),'w-prep':R('w_prep.txt'),'w-conn':R('w_conn.txt')}
assert not any('</script' in v for v in data.values())
js='\n'.join(R(f) for f in('parse.js','core.js','player.js','vocab.js','views.js','program.js','ai.js','main.js'))
def sayfa(fonts,head=''):
    return R('shell.html').replace('%%HEAD%%',head).replace('%%FONTS%%',fonts).replace('%%CSS%%',R('app.css')).replace('%%DATA%%','\n'.join(f'<script type="text/plain" id="{k}">\n{v}\n</script>' for k,v in data.items())).replace('%%JS%%',js)
G='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..800&family=Source+Serif+4:opsz,wght@8..60,400..700&display=swap">'
L='<link rel="stylesheet" href="fonts/fonts.css">'
P='<meta name="robots" content="noindex,nofollow"><meta name="theme-color" media="(prefers-color-scheme:light)" content="#ffffff"><meta name="theme-color" media="(prefers-color-scheme:dark)" content="#181316"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">'
O=D.parent/'dist';O.mkdir(exist_ok=True)
(O/'yds90.html').write_text(sayfa(G),encoding='utf-8')      # tek dosya: bilgisayarda çift tıklayınca açılır
(O/'uygulama.html').write_text(sayfa(L,P),encoding='utf-8') # Pages için; tools/kilitle.mjs bunu şifreler
print('soru dosyaları ve uygulama birleşti:',(O/'uygulama.html').stat().st_size,'bayt')
