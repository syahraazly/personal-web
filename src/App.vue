<template>
  <v-app>
    <div>
      <router-view/>
    </div>
    <UserCursor />
  </v-app>
</template>

<script>
import UserCursor from './components/UserCursor.vue';

export default {
  name: 'App',
  components: { UserCursor }
}
</script>
