"""Real isolated Playwright game; pass local Chromium path as argv[1]."""
import json, sys,threading,tempfile
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass

def check(browser,port,output):
 context=browser.new_context(service_workers='allow',viewport={'width':1280,'height':800},reduced_motion='reduce')
 page=context.new_page();page.set_default_timeout(12000);page.set_default_navigation_timeout(12000)
 base=f'http://127.0.0.1:{port}/index.html'
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def load(s):
  page.goto(base+s,wait_until='domcontentloaded')
  page.wait_for_function("window.__jogo && !!window.__jogo.motor() && window.__jogo.lista().length >= 3")
  try:page.locator('#carregando').wait_for(state='hidden')
  except Exception as exc:
   detail=page.locator('#carga-txt').text_content(timeout=500)
   raise RuntimeError(f'Carregamento não terminou: {detail}; erros={errors}') from exc
  page.evaluate("window.__jogo.mostrar('tabuleiro')")
  page.get_by_role('button',name='Dica',exact=True).wait_for(state='visible')
 load('?dicas=r06')
 state=page.evaluate("""() => { const j=__jogo,e=j.estado();return {xp:e.xp,fila:e.fila,episodios:Aprendizado.resumo().jogadas,descobertos:j.lista().length}; }""")
 first=page.get_by_role('button',name='Dica',exact=True);first.click()
 hint=page.locator('#dica-flut').inner_text()
 assert 'Dica experimental verificada' in hint,hint
 page.screenshot(path=output/'dica-verificada.png')
 unchanged=page.evaluate("""() => { const j=__jogo,e=j.estado();return {xp:e.xp,fila:e.fila,episodios:Aprendizado.resumo().jogadas,descobertos:j.lista().length}; }""")
 assert unchanged==state,(unchanged,state)
 # Compare the path used by the actual button, keeping a read-only capture of the suggested pair.
 picked=page.evaluate("""() => {const j=__jogo;const d=window.Aprendizado.dicasR06;
 window.Aprendizado.dicasR06=function(...args){const out=d(...args);window.__capturaDica=out.par?.map(x=>x.id);return out}; return true;}""")
 first.click()
 pair=page.evaluate("window.__capturaDica")
 assert pair
 outcome=page.evaluate("""ids => {const j=__jogo; ids.forEach(j.porNaFila); const r=j.combinar('fundir'); return {ok:!!r.item,canonical:r.canonico, id:r.item?.id,eps:Aprendizado.resumo().jogadas};}""",pair)
 assert outcome['ok'] and outcome['canonical'] and outcome['eps']==state['episodios']+1,outcome
 page.wait_for_timeout(750)   # native storage debounce
 load('')
 assert page.evaluate('Aprendizado.resumo().jogadas')==outcome['eps']
 page.get_by_role('button',name='Dica',exact=True).click()
 rollback=page.locator('#dica-flut').inner_text()
 assert 'Dica experimental verificada' not in rollback,rollback
 # Cache real game essentials in same context; no artificial network handlers.
 page.wait_for_function("navigator.serviceWorker.controller !== null")
 context.set_offline(True)
 load('?dicas=r06')
 page.get_by_role('button',name='Dica',exact=True).click()
 offline=page.locator('#dica-flut').inner_text()
 assert ('Dica experimental verificada' in offline or 'Nenhuma descoberta nova' in offline),offline
 assert not errors,errors
 return dict(initial_hint=hint,original_state_unchanged=True,played=outcome,rollback=rollback,offline=offline,pageerrors=errors)

if __name__=='__main__':
 output=Path(sys.argv[2]); output.mkdir(parents=True,exist_ok=True)
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as srv:
  t=threading.Thread(target=srv.serve_forever,daemon=True);t.start()
  try:
   with sync_playwright() as p:
    b=p.chromium.launch(executable_path=sys.argv[1],headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    print(json.dumps(check(b,srv.server_port,output),indent=2,ensure_ascii=False));b.close()
  finally:srv.shutdown();t.join()
