from playwright.sync_api import sync_playwright
from pathlib import Path
import re,json
s=Path('index.html').read_text();s=re.sub(r'<link[^>]+>', '',s); s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+Path(m[1]).read_text().replace('</script','<\\/script')+'</script>',s)
s=s.replace('<head>','<head><script>'+Path('dados/catalogo.js').read_text().replace('</script','<\\/script')+'</script><style>'+Path('css/jogo.css').read_text()+Path('css/placas.css').read_text()+'</style>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']); page=b.new_page(viewport={'width':1280,'height':720}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(s,wait_until='domcontentloaded');page.wait_for_function('window.__jogo && __jogo.motor() !== null',timeout=22000);page.wait_for_function('!document.querySelector("#carregando")',timeout=22000); assert page.evaluate('__jogo.tela()')=='inicio'; page.evaluate("__jogo.mostrar('catalogo')");page.wait_for_timeout(150);assert page.locator('#cat-grade .cartao').count()==3
 page.evaluate("document.querySelector('#cat-grade [data-item-id=\"VRM-00\"]').click();document.querySelector('#cat-grade [data-item-id=\"VRM-00\"]').click()");assert page.evaluate('__jogo.filaCat().length')==0
 page.evaluate("document.querySelector('#bt-cat-add').click();document.querySelector('#bt-cat-add').click()");assert page.evaluate('__jogo.filaCat().length')==2
 page.evaluate("document.querySelector('#bt-cat-combinar').click()");assert page.evaluate('__jogo.tela()')=='catalogo'
 page.evaluate("document.querySelector('#cat-grade [data-item-id=\"AML-00\"]').click();document.querySelector('#bt-cat-add').click();document.querySelector('#bt-cat-combinar').click()");assert page.evaluate('__jogo.tela()')=='bancada';assert page.evaluate('__jogo.estado().fila')==['VRM-00','VRM-00','AML-00']
 page.evaluate("__jogo.combinar('fundir'); __jogo.mostrar('catalogo')"); assert page.locator('#cat-grade [data-item-id]').count()==4
 print('Browser catálogo OK; exceptions:',errors);Path('testes/resultado_browser_catalogo_portal.json').write_text(json.dumps({'metodo':'Chromium; HTML, JS, CSS e catálogo inline; recursos de rede e imagens externas não verificados','checks':['inicialização','3 cartões iniciais','duplo clique não inclui','dois cliques explícitos incluem','homogênea pré-desbloqueio não transfere','mistura 2:1 transfere e funde','novo cartão único'],'exceptions':errors},indent=2));b.close()
