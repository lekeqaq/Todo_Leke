<script setup lang="ts">
import TodoWidget from './components/TodoWidget.vue'
</script>

<template>
  <TodoWidget />
</template>

<style>
/* Ensure the app takes full height for centering */
#app {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}
</style>
