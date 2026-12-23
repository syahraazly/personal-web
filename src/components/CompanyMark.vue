<template>
  <span class="company-mark" :class="{ 'has-logo': item.logo }" aria-hidden="true">
    <span v-if="item.logo && item.logo.brand" class="mark-brand" :style="{ '--icon': `url(/tool-icons/brand-${item.logo.brand}.svg)` }"></span>
    <img v-else-if="item.logo" :src="item.logo.src" alt="" width="28" height="28" />
    <template v-else>{{ item.mark }}</template>
  </span>
</template>

<script>
// Company or school logo on a white tile, so every logo reads on both themes.
// Places without a verified logo keep their initials.
export default { name: 'CompanyMark', props: { item: { type: Object, required: true } } };
</script>

<style scoped>
.company-mark { display: grid; place-items: center; width: 44px; height: 44px; overflow: hidden; border: 1px solid var(--border); border-radius: 8px; color: var(--primary); background: var(--surface); font-size: .8125rem; font-weight: 700; letter-spacing: .02em; }
.company-mark.has-logo { background: #fff; }
.company-mark img { width: 28px; height: 28px; object-fit: contain; }
.mark-brand { width: 24px; height: 24px; background: #1d1d1f; -webkit-mask: var(--icon) center / contain no-repeat; mask: var(--icon) center / contain no-repeat; }
@media (max-width: 640px) { .company-mark { width: 40px; height: 40px; } }
</style>
