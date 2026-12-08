from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import re,base64,json,numpy as np
s=Path('index.html').read_text(); style=re.search(r'<style>(.*?)</style>',s,re.S).group(1)
style=re.sub(r"url\('(img/[^']+)'\)",lambda m:'url(data:image/webp;base64,'+base64.b64encode(Path(m[1]).read_bytes()).decode()+')',style)
body=s[s.index('<div id="carregando"'):s.index('<main id="palco">')]; result=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']); page=b.new_page(viewport={'width':1672,'height':941}, reduced_motion='reduce'); page.set_content('<style>body{margin:0}'+style+'</style>'+body)
 for w,h in [(1672,941),(1280,720),(844,390),(390,844)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(50)
  for v in [0,50,86,100]:
   page.evaluate('(v)=>{let b=document.getElementById("carga-barra");b.style.width=v+"%";b.parentElement.setAttribute("aria-valuenow",v)}',v);page.wait_for_timeout(30)
   data=page.evaluate('''()=>{let f=document.querySelector('.cg-foto').getBoundingClientRect(),t=document.querySelector('.barra').getBoundingClientRect(),b=document.querySelector('#carga-barra').getBoundingClientRect();return {foto:[f.x,f.y,f.width,f.height],barra:t.width,fill:b.width}}''');assert abs(data['fill']/data['barra']*100-v)<0.1; assert data['foto'][0]>=-1 and data['foto'][1]>=-1
   result.append({'viewport':[w,h],'progresso':v,**data});
   if w==1672 and v==86: page.screenshot(path='/tmp/ner_portal_86.png')
 b.close()
ref=np.asarray(Image.open('img/portal_exato.webp').convert('RGB')); shot=np.asarray(Image.open('/tmp/ner_portal_86.png').convert('RGB')); mask=np.ones(ref.shape[:2],bool);mask[590:670,:]=False;mask[820:941,:]=False
print('Pixels iguais fora da barra/rodapé:',float(np.mean(np.all(ref[mask]==shot[mask],axis=1))))
Path('testes/resultado_visual_portal.json').write_text(json.dumps({'metodo':'Chromium com HTML/CSS da tela e imagens locais incorporadas; movimento reduzido para comparação estática; navegação HTTP bloqueada','casos':result,'fracao_pixels_identicos_fora_barra_rodape':float(np.mean(np.all(ref[mask]==shot[mask],axis=1)))},indent=2)); print('16 casos OK')
