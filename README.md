# Ben Dezalovski — Stats de Jogo

App Next.js (Vercel) para exibir estatísticas individuais de **Ben Dezalovski** (Club Ohio) durante um jogo.

Estrutura inspirada no repositório *Training Development Report*, com visual próprio (tema escuro, tipografia Bebas Neue + Outfit).

## Partidas

- **FC Cincinnati**, **Lou Fusz Athletic**, **West Florida Flames** (Fest, 60 minutos) e **Los Angeles SC** (Fest, 60 minutos).

## Abas

- **Match** — uma partida por vez. Partidas com `"event": "Fest"` ficam agrupadas numa cápsula azul-clara com a etiqueta ★ FEST. Quando `minutes` é menor que 90, aparece a chave **60' / 90'** (projeção para 90 minutos).
- **Season** — soma de todas as partidas, com a chave **Total / Per game**.
- **Fest** — soma das partidas do Fest, com a mesma chave **Total / Per game**.
- **Progress** — gráficos partida a partida (Volume / Rate), com a faixa **Fest** destacada e `*` nas partidas com menos de 90 minutos. Layout baseado no relatório do Hudson Cicala.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Dados

Edite `data/gameStats.json` para atualizar números, links de vídeo e conexões. Campos opcionais por partida: `event` (ex.: `"Fest"`), `minutes` e `connections.wrongs` (passes imprecisos).

## Deploy

Conecte o repositório na Vercel; o `vercel.json` já define o framework Next.js.
