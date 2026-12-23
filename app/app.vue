<template>
  <div>
    <NuxtPage />
    <ClientOnly><UserCursor /></ClientOnly>
  </div>
</template>

<script>
import UserCursor from '~/components/UserCursor.vue';

export default {
  name: 'App',
  components: { UserCursor }
};
</script>
