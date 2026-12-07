# -*- coding: utf-8 -*-
"""Servidor local para jogar no PC (só serve os arquivos do jogo em http://127.0.0.1:8770).

Uso:  python ferramentas/servidor_pc.py [porta]   (o INICIAR_PC.bat faz isso e abre o navegador)
Só escuta no próprio computador (127.0.0.1). Não grava nada fora da pasta do jogo.
"""
import functools
import http.server
import os
import socketserver
import sys
import webbrowser

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTA = int(sys.argv[1]) if len(sys.argv) > 1 else 8770


class Manipulador(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map, **{
        ".webp": "image/webp", ".webmanifest": "application/manifest+json", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml"})

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *a):
        pass


class Servidor(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 64


def main():
    h = functools.partial(Manipulador, directory=RAIZ)
    with Servidor(("127.0.0.1", PORTA), h) as s:
        url = "http://127.0.0.1:%d/" % PORTA
        print("NERAEL · Jogo das Esferas em", url, "(feche esta janela para parar)")
        if "--sem-navegador" not in sys.argv:
            webbrowser.open(url)
        s.serve_forever()


if __name__ == "__main__":
    main()
