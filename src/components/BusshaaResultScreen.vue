<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: { type: Number, default: 0 },
  maxCombo: { type: Number, default: 0 },
  smashCount: { type: Number, default: 0 },
  stompCount: { type: Number, default: 0 },
})

defineEmits(['retry', 'title'])

const rank = computed(() => {
  if (props.score >= 7000) return 'だるま大明神'
  if (props.score >= 4000) return 'ブッシャー達人'
  if (props.score >= 2000) return 'ブッシャー職人'
  return 'ブッシャー見習い'
})

const shareUrl = computed(() => {
  const text = `だるまブッシャーで ${props.score}点！称号「${rank.value}」（最大${props.maxCombo}コンボ） #だるらん`
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent('https://d52425.github.io/darurun/')}`
})
</script>

<template>
  <div class="busshaa-result-screen">
    <div class="busshaa-result-bg" aria-hidden="true" />
    <div class="busshaa-result-content">
      <p class="busshaa-result-eyebrow">DARUMA BUSSHAA</p>
      <h2 class="busshaa-result-heading">ブッシャー完了！</h2>
      <p class="busshaa-result-rank">{{ rank }}</p>

      <div class="busshaa-result-score">
        <span class="busshaa-result-score-label">SCORE</span>
        <span class="busshaa-result-score-value">{{ score }}</span>
      </div>

      <ul class="busshaa-result-stats">
        <li>最大コンボ <strong>{{ maxCombo }}</strong></li>
        <li>ブッシャー <strong>{{ smashCount }}</strong> 体</li>
        <li>大ブッシャー <strong>{{ stompCount }}</strong> 回</li>
      </ul>

      <div class="busshaa-result-actions">
        <button class="busshaa-btn busshaa-btn--primary" type="button" @click="$emit('retry')">
          もう一回ブッシャー
        </button>
        <a class="busshaa-btn busshaa-btn--share" :href="shareUrl" target="_blank" rel="noopener">
          Xで自慢する
        </a>
        <button class="busshaa-btn busshaa-btn--secondary secondary outline" type="button" @click="$emit('title')">
          TITLE
        </button>
      </div>

      <p class="busshaa-result-prompt">
        <span class="busshaa-result-prompt-key">SPACE</span> retry
        <span class="busshaa-result-prompt-divider">/</span>
        <span class="busshaa-result-prompt-key">ESC</span> title
      </p>
    </div>
  </div>
</template>

<style scoped>
.busshaa-result-screen {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: var(--pico-font-family);
}

.busshaa-result-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 22%, rgba(255, 71, 87, 0.5), transparent 34%),
    radial-gradient(circle at 84% 78%, rgba(255, 71, 87, 0.42), transparent 36%),
    rgba(24, 8, 12, 0.74);
  backdrop-filter: blur(3px);
}

.busshaa-result-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  width: min(92%, 440px);
  padding: 1.6rem 1rem;
  color: #fff;
}

.busshaa-result-eyebrow {
  margin: 0 0 0.5rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: rgba(255, 190, 190, 0.9);
}

.busshaa-result-heading {
  margin: 0;
  font-size: 2.5rem;
  font-weight: 900;
  letter-spacing: 0.04em;
  color: #ff4757;
  text-shadow:
    0 3px 0 #9b1c31,
    0 0 34px rgba(255, 71, 87, 0.6);
  animation: busshaa-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.busshaa-result-rank {
  margin: 0.7rem 0 0;
  font-size: 1.35rem;
  font-weight: 900;
  color: #ffd54f;
  text-shadow: 0 2px 0 rgba(120, 80, 0, 0.8);
}

.busshaa-result-score {
  margin: 1.4rem 0 1rem;
  padding: 0.9rem 1rem;
  width: 100%;
  box-sizing: border-box;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 150, 150, 0.4);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.busshaa-result-score-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: rgba(255, 255, 255, 0.65);
}

.busshaa-result-score-value {
  font-size: 2.8rem;
  font-weight: 900;
  line-height: 1;
}

.busshaa-result-stats {
  margin: 0 0 1.4rem;
  padding: 0;
  list-style: none;
  display: flex;
  gap: 1.1rem;
  font-size: 0.88rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
}

.busshaa-result-stats li {
  list-style: none;
}

.busshaa-result-actions {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  width: 100%;
}

.busshaa-btn {
  width: 100%;
  box-sizing: border-box;
  padding: 0.85rem 1.5rem;
  border: none;
  border-radius: 999px;
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  cursor: pointer;
  text-decoration: none;
  text-align: center;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.busshaa-btn--primary {
  background: linear-gradient(180deg, #ff6b6b 0%, #ee5253 100%);
  color: #fff;
  box-shadow:
    0 4px 0 #c0392b,
    0 8px 24px rgba(192, 57, 43, 0.4);
}

.busshaa-btn--share {
  background: rgba(255, 255, 255, 0.92);
  color: #14171a;
}

.busshaa-btn--secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.28);
}

.busshaa-btn:hover {
  transform: translateY(-2px);
}

.busshaa-btn:active {
  transform: translateY(2px);
}

.busshaa-result-prompt {
  margin: 1.2rem 0 0;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.6);
}

.busshaa-result-prompt-key {
  display: inline-block;
  padding: 0.12rem 0.45rem;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.14);
  font-weight: 700;
  font-size: 0.78rem;
}

.busshaa-result-prompt-divider {
  margin: 0 0.35rem;
  opacity: 0.5;
}

@keyframes busshaa-pop {
  0% {
    transform: scale(0.6);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
