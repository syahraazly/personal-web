<template>
  <div class="device-stage" :class="{ 'device-stage-compact': compact }">
    <div v-for="image in images" :key="image.src" class="device-item"
      :class="image.kind === 'artwork' ? 'device-artwork' : image.width > image.height ? 'device-laptop' : 'device-phone'">
      <div class="device-screen">
        <img :src="image.src" :alt="image.alt" :width="image.width" :height="image.height" :loading="compact ? 'lazy' : 'eager'" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DeviceMockup',
  props: { images: { type: Array, required: true }, compact: Boolean }
};
</script>
