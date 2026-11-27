# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/lively-panda-61/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/lively-panda-61/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHunt — a Black Friday deal finder with 30 real deals from 6 stores (Amazon, Best Buy, Walmart, Target, Kohl's, Newegg), checked at the store on 27 Nov 2026. Every deal shows the product, store, sale and usual prices, discount, saving, an honest verdict (NEW LOW / STRONG PRICE / ROUTINE DEAL) with its evidence, the check time and the source. Search and filters by category, store and minimum discount all work, plus sorting by verdict, discount, saving or price, and a detail page per deal. The site is plain static files under app/ with no build step and no network requests.

## Run it

```sh
node --test tests/run-tests.mjs
```

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Serve the site locally (any static server with app/ at its root):

```sh
node -e "require('node:http').createServer((q,r)=>{const f=require('node:path').join('app',q.url==='/'?'index.html':q.url);require('node:fs').readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end()}else{r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});r.end(d)}})}).listen(8080)"
```

Then open http://localhost:8080

---

<sub>Entered on [make.fun](https://make.fun/?ref=q85rcyn4&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
