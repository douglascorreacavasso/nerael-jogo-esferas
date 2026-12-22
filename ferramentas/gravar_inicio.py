"""Regrava a tela inicial pré-renderizada do Jogo das Esferas (21/12/2026).
A página do CIS (telas/inicio/index.html) é pesada demais para rodar ao vivo no celular (131 animações CSS, 13 canvas/WebGL,
170 filtros). Este script abre a página num Chrome sem tela, controla o relógio (CSS + requestAnimationFrame/WebGL) e salva
cada quadro; depois o ffmpeg monta o loop com costura suave e as imagens paradas.
Uso (requer: pip install playwright; playwright install chromium; ffmpeg):
  python ferramentas/gravar_inicio.py . quadros 1920 1080 13.5
  ffmpeg ... (ver docs/MANUAL.md, seção Tela inicial)
"""
import sys, asyncio, http.server, threading, functools, os, time
from playwright.async_api import async_playwright
raiz, out, W, H, FPS, SEG = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), 30, float(sys.argv[5])
os.makedirs(out, exist_ok=True)
http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8776),functools.partial(http.server.SimpleHTTPRequestHandler, directory=raiz))
threading.Thread(target=srv.serve_forever,daemon=True).start()
T0=3000.0; N=int(SEG*FPS)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1)
    pg=await c.new_page()
    await pg.clock.install(time=0)
    await pg.goto(f'http://127.0.0.1:8776/telas/inicio/index.html'+(sys.argv[6] if len(sys.argv)>6 else ''))
    await pg.clock.run_for(int(T0))
    ini=time.time(); t=T0
    for i in range(N):
      alvo=T0+i*1000/FPS
      if alvo>t: await pg.clock.run_for(max(1,int(round(alvo-t)))); t=alvo
      await pg.evaluate(f"document.getAnimations().forEach(a=>{{a.pause(); a.currentTime={alvo}}})")
      f=os.path.join(out,'q%04d.jpg'%i)
      await pg.screenshot(path=f, type='jpeg', quality=93)
      if i%30==0: print(i,'/',N,'%.0fs'%(time.time()-ini),flush=True)
    print('FIM',N,'quadros em %.0fs'%(time.time()-ini),flush=True)
    await b.close()
asyncio.run(main())
