from pathlib import Path
import base64,json,hashlib
root=Path(__file__).resolve().parent
assets=root.parent/'public/ac'
p=root/'site'
css=(p/'studio.css').read_text()+(root/'workspace.css').read_text()
for font in assets.glob('*.woff2'):
 css=css.replace(font.name,'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
html=(p/'index.html').read_text().replace('<link rel="stylesheet" href="/studio.css">','<style>'+css+'</style>').replace('<head>','<head><link rel="icon" href="data:,">').replace('<span>Design preview</span>','<a href="/" style="color:#803828">Create a free online card ↗</a>').replace('Give them a goodbye to keep.','Keepsake studio · Demo').replace('Interactive sample','Local sample')
hashes=[]
for script in ['pdf.js','studio.js']:
 js=(p/script).read_text().replace('</script',r'<\/script')
 if script=='studio.js':js=js[:js.index('function art(')]+(root/'jackets.js').read_text()+js[js.index('function photo('):]
 hashes.append("'sha256-"+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()+"'")
 html=html.replace('<script src="/'+script+'"></script>','<script>'+js+'</script>')
html+='<!--'+''.join(x.read_text() for x in [*assets.glob('*.txt'),p/'jspdf-license.txt']).replace('--','- -')+'-->'
headers={'content-type':'text/html; charset=utf-8','x-robots-tag':'noindex, nofollow','cache-control':'no-store','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; frame-ancestors 'none'; form-action 'none'; script-src "+' '.join(hashes)}
(root/'demo.mjs').write_text('const html='+json.dumps(html,ensure_ascii=False)+';export default {fetch(request){const headers='+json.dumps(headers)+''';if(request && new URL(request.url).pathname==='/keepsake/private/')headers['content-security-policy']=headers['content-security-policy'].replace("frame-ancestors 'none'","frame-ancestors 'self'");return new Response(html,{headers})}}''')
