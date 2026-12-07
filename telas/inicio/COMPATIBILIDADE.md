# Compatibilidade do site (gerado pelo CIS)

Versões mínimas de cada navegador para cada recurso usado nesta página. **Corrigido** = o CIS já pôs o conserto 
(prefixo, alternativa ou o kit de JS), então funciona também nos navegadores mais antigos. Sem conserto: nos 
navegadores mais velhos que a versão da tabela essa parte aparece mais simples (sem o efeito), o resto da página funciona.

| Recurso | Chrome / Edge | Firefox | Safari (Mac e iPhone) | Conserto |
|---|---|---|---|---|
| backdrop-filter (vidro fosco) | 76+ | 103+ | 9 com -webkit- / 18 | ✓ prefixo -webkit- acrescentado |
| mask / mask-image | 4 com -webkit- / 120 | 53+ | 15.4 (antes -webkit-) | ✓ prefixo -webkit- acrescentado |
| inset (atalho de posição) | 87+ | 66+ | 14.1+ | ✓ expandido em top/right/bottom/left |
| aspect-ratio | 88+ | 89+ | 15+ | aviso |
| container queries / cqw | 105+ | 110+ | 16+ | aviso |
| gap no flex | 84+ | 63+ | 14.1+ | aviso |
| IntersectionObserver | 51+ | 55+ | 12.1+ | ✓ kit: sem ele, tudo conta como visível |
| AudioContext (som) | 35+ | 25+ | 14.1 (antes webkitAudioContext) | ✓ kit: usa webkitAudioContext |
| Web Animations (el.animate) | 36+ | 48+ | 13.1+ | aviso |
| WebGL / 3D | 9+ | 4+ | 8 (iPhone antigo pode ser lento) | aviso |
| Pointer Events (mouse/toque) | 55+ | 59+ | 13+ | aviso |

Samsung Internet acompanha o Chrome (≈ 2 versões atrás). Internet Explorer: a página mostra um aviso pedindo outro navegador.

## Partes dinâmicas (precisam de servidor ou de internet)

- Nenhuma: o site é estático e abre até com dois cliques no index.html.

## Formas de exportar

- **site (ZIP)**: o melhor para publicar em qualquer hospedagem (GitHub Pages, Netlify, Hostinger...).
- **arquivo único (.html)**: abre com dois cliques, mas o que estiver na lista de partes dinâmicas acima não funciona assim.
