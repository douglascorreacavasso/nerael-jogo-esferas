# -*- coding: utf-8 -*-
"""TESTE NO CELULAR DE VERDADE (02/12/2026, item 35 do documento de domingo: "falta jogar num celular de verdade").

Serve o jogo na REDE DE CASA (Wi-Fi) para o celular abrir pelo navegador dele, e recebe de volta as medidas que o teste
automático do celular manda (quadros por segundo em cada tela, modelo do aparelho, tela, memória). Nada sai da rede de casa.

Uso: python ferramentas/servidor_celular.py [porta]    (o INICIAR_TESTE_CELULAR.bat faz isso)
  - no PC abre http://127.0.0.1:<porta>/teste_celular_pc.html : mostra o endereço para digitar no celular e as medidas que chegarem;
  - no celular (mesmo Wi-Fi): http://<ip-do-pc>:<porta>/teste_celular.html
  - as medidas ficam em testes/medidas_celular/AAAAMMDD_HHMMSS_<aparelho>.json
O Windows pode perguntar se libera o Python na rede privada: é preciso liberar para o celular enxergar o PC.
Autoria: infraestrutura do Claude."""
import functools
import http.server
import json
import os
import re
import socket
import socketserver
import sys
import time
import webbrowser

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTA = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 8771
PASTA = os.path.join(RAIZ, 'testes', 'medidas_celular')


def ips_da_rede():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(('192.168.0.1', 9)); ips.add(s.getsockname()[0]); s.close()
    except OSError:
        pass
    try:
        for i in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(i[4][0])
    except OSError:
        pass
    # rede de casa primeiro (192.168.x / 10.x), sem o próprio PC
    return sorted([i for i in ips if not i.startswith('127.')], key=lambda i: (not i.startswith('192.168.'), not i.startswith('10.'), i))


class Manipulador(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map, **{
        '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml'})

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *a):
        pass

    def _json(self, obj, cod=200):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(cod); self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        if self.path.startswith('/medidas/lista'):
            os.makedirs(PASTA, exist_ok=True)
            itens = []
            for f in sorted(os.listdir(PASTA), reverse=True)[:30]:
                try:
                    itens.append(dict(json.load(open(os.path.join(PASTA, f), encoding='utf-8')), arquivo=f))
                except (OSError, ValueError):
                    pass
            return self._json({'ips': ips_da_rede(), 'porta': PORTA, 'medidas': itens})
        return super().do_GET()

    def do_POST(self):
        if self.path != '/medidas':
            return self._json({'erro': 'caminho'}, 404)
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > 200000:
            return self._json({'erro': 'tamanho'}, 413)
        try:
            dado = json.loads(self.rfile.read(n).decode('utf-8'))
        except ValueError:
            return self._json({'erro': 'json'}, 400)
        if not isinstance(dado, dict):
            return self._json({'erro': 'formato'}, 400)
        os.makedirs(PASTA, exist_ok=True)
        apar = re.sub(r'[^A-Za-z0-9]+', '_', str(dado.get('aparelho', 'celular')))[:40].strip('_') or 'celular'
        dado['recebido'] = time.strftime('%Y-%m-%d %H:%M:%S'); dado['ip_do_celular'] = self.client_address[0]
        nome = time.strftime('%Y%m%d_%H%M%S_') + apar + '.json'
        with open(os.path.join(PASTA, nome), 'w', encoding='utf-8') as fh:
            json.dump(dado, fh, ensure_ascii=False, indent=1)
        print('medidas recebidas de', self.client_address[0], '->', nome)
        return self._json({'ok': True, 'arquivo': nome})


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    h = functools.partial(Manipulador, directory=RAIZ)
    with Servidor(('0.0.0.0', PORTA), h) as s:
        ips = ips_da_rede()
        print('NERAEL · teste no celular. No celular (mesmo Wi-Fi), abra:')
        for ip in ips:
            print('   http://%s:%d/teste_celular.html' % (ip, PORTA))
        print('Medidas em', PASTA, '(feche esta janela para parar)')
        if '--sem-navegador' not in sys.argv:
            webbrowser.open('http://127.0.0.1:%d/teste_celular_pc.html' % PORTA)
        s.serve_forever()


if __name__ == '__main__':
    main()
