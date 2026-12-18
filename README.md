# caio-de-andrade-dev

Landing page pessoal com grid de pontos interativo no hero, animações de scroll (GSAP + ScrollTrigger + Lenis) e destaque para artigos do Medium.

## Estrutura
- `index.html`: preloader (terminal), hero, sobre, marquee, artigos, trajetória e contato.
- `style.css`: identidade visual (Inter Tight + Instrument Serif + JetBrains Mono, fundo off-white, acento laranja `#ff4f1f`) e layout responsivo.
- `script.js`: preloader, grid de pontos em canvas, scroll suave, revelação de texto, marquee, menu, cursor, copiar e-mail e lista de artigos a partir de `data/medium.json`.
- `data/medium.json`: snapshot manual do feed RSS (`https://medium.com/feed/@caio.ale.andrade`).

## Rodar localmente
O site usa `fetch` e módulos ES, então precisa de um servidor (abrir o arquivo direto não funciona):

```bash
npx serve .
```

## Atualizar artigos do Medium
1. Instale dependências do Python se necessário.
2. Rode o script abaixo na raiz do repo para reextrair o RSS e sobrescrever `data/medium.json`:

```bash
python3 ./scripts/fetch-medium.py
```

3. Verifique localmente antes de deployar para garantir as capas e trechos estão corretos.
