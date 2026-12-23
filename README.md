# artirain.github.io

Портфолио Артура, AI-инженера: https://artirain.github.io

![Превью: Инея с фонарём, ниже замёрзшая река и стоянка проекта](docs/preview.png)

Статика без сборки: `index.html`, `styles.css`, `main.js`. Деплой: GitHub Pages из ветки `main`.

```
python -m http.server 8899
```

## Как устроено

- По странице вьётся замёрзшая река. `main.js` прокладывает её через сцены проектов, фонарь плывёт по ней за прокруткой, в конце загорается окно хижины.
- Гонка саней идёт с задержками, измеренными в [finetune-vs-prompt](https://github.com/Artirain/finetune-vs-prompt). Меняются в `data-ms`.
- Сцены нарисованы в SVG прямо в разметке, кот собран из строк `CAT` в `main.js`.
- При `prefers-reduced-motion` анимация выключена, вместо живой шапки стоит `ineya-still.jpg`.

Героиню Инею нарисовала GPT Image 2.
