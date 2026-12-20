# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

## Assets

Character run animations (`public/motions/F_Run_001.fbx`) are from the [Ready Player Me Animation Library](https://github.com/readyplayerme/animation-library).

## GitHub Pages

公開URL: https://d52425.github.io/darurun/ （`gh-pages` ブランチ配信）

更新手順:

```powershell
npm run build:pages
```

`dist/` の中身を `gh-pages` ブランチへコミットして push すると反映される。
資産パスは `import.meta.env.BASE_URL` 基準なので、通常の `npm run dev` / `npm run build` でもそのまま動く。
