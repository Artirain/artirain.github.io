# artirain.github.io

Portfolio of Artur, Fullstack AI Engineer: https://artirain.github.io

![Preview: Esdeath in the header, a frozen river and a project stop below](docs/preview.png)

Static files, no build step: `index.html`, `styles.css`, `main.js`. Deployed with GitHub Pages from `main`.

```
python -m http.server 8899
```

## How it works

- A frozen river winds down the page. `main.js` lays it through the project scenes, a lantern follows the scroll, and the cabin window lights up at the end.
- The sled race uses the latencies measured in [finetune-vs-prompt](https://github.com/Artirain/finetune-vs-prompt). Change them in `data-ms`.
- The scenes are inline SVG, the cat is built from the `CAT` strings in `main.js`.
- Animation and snow are off with `prefers-reduced-motion`.

The header shows Esdeath from Akame ga Kill! (Takahiro, Tetsuya Tashiro).
