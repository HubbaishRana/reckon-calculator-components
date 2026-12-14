<!-- Roi Calculator · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. -->
<!-- Usage: <RoiCalculator v-bind="options" />  ·  ref.value.api() returns the component API -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { accentStyle, createRoiCalculator, type RoiCalculator, type RoiCalculatorOptions } from './roi-calculator';

const props = defineProps<Partial<RoiCalculatorOptions> & { accent?: string }>();
const host = ref<HTMLElement>();
let api: RoiCalculator | undefined;

function mount() {
  api?.destroy();
  const { accent: _accent, ...options } = props;
  api = createRoiCalculator(host.value!, options as RoiCalculatorOptions);
}
onMounted(mount);
watch(() => JSON.stringify(props), mount);
onBeforeUnmount(() => api?.destroy());
defineExpose({ api: () => api });
</script>

<template>
  <div ref="host" :style="props.accent ? accentStyle(props.accent) : undefined" />
</template>
