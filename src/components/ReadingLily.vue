<template>
  <canvas ref="plant" class="reading-lily" width="48" height="48" aria-hidden="true"></canvas>
</template>

<script>
export default {
  name: 'ReadingLily',
  props: { progress: Number, isDark: Boolean },
  mounted() { this.paint(); },
  watch: { progress: 'paint', isDark: 'paint' },
  methods: {
    paint() {
      const ctx = this.$refs.plant.getContext('2d');
      const growth = this.progress;
      const stem = this.isDark ? '#94b398' : '#446a50';
      const leaf = this.isDark ? '#c1cf9b' : '#71894e';
      const headY = 35 - Math.min(1, growth / .84) * 23;
      ctx.clearRect(0, 0, 48, 48);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = stem;
      ctx.beginPath();
      ctx.moveTo(23, 45);
      ctx.quadraticCurveTo(28, (45 + headY) / 2, 24, headY);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const amount = Math.min(1, Math.max(0, (growth - i * .17) * 5 + .55));
        const direction = i % 2 ? 1 : -1;
        const y = 42 - i * 6;
        ctx.save();
        ctx.translate(25, y);
        ctx.scale(direction * amount, amount);
        ctx.fillStyle = i % 2 ? leaf : stem;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(0, -6, 14, -8);
        ctx.quadraticCurveTo(9, 0, 0, 0);
        ctx.fill();
        ctx.restore();
      }
      if (growth < .55) return;
      const bud = Math.min(1, (growth - .55) / .18);
      const opening = Math.max(0, (growth - .77) / .23);
      ctx.save();
      ctx.translate(24, headY);
      ctx.scale(bud, bud);
      for (const angle of [-2.5, 2.5, -1.3, 1.3, -.4, .4]) {
        ctx.save();
        ctx.rotate(angle * opening);
        ctx.fillStyle = Math.abs(angle) > 1.5 ? '#ba5484' : (this.isDark ? '#ffbdd6' : '#da769c');
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(-5, -4, -1, -11);
        ctx.quadraticCurveTo(5, -4, 0, 2);
        ctx.fill();
        ctx.restore();
      }
      if (opening > .5) {
        ctx.fillStyle = this.isDark ? '#ffe4a8' : '#ac6d2e';
        ctx.fillRect(-2, -2, 4, 3);
      }
      ctx.restore();
    }
  }
};
</script>

<style scoped>
.reading-lily { position: fixed; z-index: 5; left: max(20px, calc((100vw - 1020px) / 2)); top: 46%; width: 112px; height: 112px; image-rendering: pixelated; pointer-events: none; transition: opacity 220ms ease; }
</style>
