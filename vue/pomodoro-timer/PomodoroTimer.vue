<!-- Pomodoro Timer · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. -->
<!-- Usage: <PomodoroTimer v-bind="options" />  ·  ref.value.api() returns the component API -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { accentStyle, createPomodoroTimer, type PomodoroTimer, type PomodoroTimerOptions } from './pomodoro-timer';

const props = defineProps<Partial<PomodoroTimerOptions> & { accent?: string }>();
const host = ref<HTMLElement>();
let api: PomodoroTimer | undefined;

function mount() {
  api?.destroy();
  const { accent: _accent, ...options } = props;
  api = createPomodoroTimer(host.value!, options as PomodoroTimerOptions);
}
onMounted(mount);
watch(() => JSON.stringify(props), mount);
onBeforeUnmount(() => api?.destroy());
defineExpose({ api: () => api });
</script>

<template>
  <div ref="host" :style="props.accent ? accentStyle(props.accent) : undefined" />
</template>
