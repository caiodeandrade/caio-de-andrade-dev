# caio-de-andrade-dev

Landing page pessoal com grid de pontos interativo no hero, animações de scroll (GSAP + ScrollTrigger + Lenis).

## Estrutura
- `index.html`: preloader (terminal), hero, Na XP, sobre, marquee, projetos, trajetória e contato.
- `style.css`: identidade visual (Inter Tight + Instrument Serif + JetBrains Mono, fundo off-white, acento laranja `#ff4f1f`) e layout responsivo.
- `script.js`: preloader (uma vez por sessão), grid de pontos em canvas, scroll suave, revelação de texto, marquee, menu, cursor, copiar e-mail e analytics.
- `favicon.svg` e `og.png`: ícone e imagem de prévia ao compartilhar o link.

## Rodar localmente
O site usa módulos ES, então precisa de um servidor (abrir o arquivo direto não funciona):

```bash
npx serve .
```

## Analytics
Preencha `GA_ID` em `script.js` com o ID do Google Analytics 4. Vazio, nada é carregado.
Eventos: `contact_email` e `contact_linkedin`.
