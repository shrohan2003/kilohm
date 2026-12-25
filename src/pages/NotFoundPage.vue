<template>
  <div class="page">
    <svg viewBox="0 0 1200 220" role="img" aria-label="A resistor with yellow, black and yellow rings, and a broken wire">
      <path fill="none" stroke="var(--ink)" stroke-width="6" d="M0 110h330M790 110h130l92-62M1060 110h140" />
      <path fill="var(--blue)" d="M300 40q34-34 78 0h370q42-34 78 0v140q-36 34-78 0H378q-44 34-78 0z" />
      <path fill="var(--yellow)" d="M420 40h58v140h-58zM620 40h58v140h-58z" /><path fill="var(--black)" d="M520 40h58v140h-58z" />
      <circle cx="920" cy="110" r="13" fill="var(--ink)" /><circle cx="1060" cy="110" r="13" fill="var(--ink)" />
    </svg>
    <h1>404: open circuit</h1>
    <p class="page__intro">Yellow, black, yellow. The rings say 404, and there is no page at the end of this wire.</p>
    <p class="go"><RouterLink class="button" to="/shop">Open the shop</RouterLink> <RouterLink to="/">See everything on one chart</RouterLink></p>
  </div>
</template>

<style scoped>
svg { display: block; width: calc(100% + var(--gutter) * 2); max-width: none; margin: 0 calc(var(--gutter) * -1) clamp(24px, 4vw, 52px); }
.go { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 28px; margin-top: 26px; }
</style>
