<!-- Compound Interest · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. -->
<!-- Usage: <CompoundInterest v-bind="options" />  ·  ref.value.api() returns the component API -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { accentStyle, createCompoundInterest, type CompoundInterest, type CompoundInterestOptions } from './compound-interest';

const props = defineProps<Partial<CompoundInterestOptions> & { accent?: string }>();
const host = ref<HTMLElement>();
let api: CompoundInterest | undefined;

function mount() {
  api?.destroy();
  const { accent: _accent, ...options } = props;
  api = createCompoundInterest(host.value!, options as CompoundInterestOptions);
}
onMounted(mount);
watch(() => JSON.stringify(props), mount);
onBeforeUnmount(() => api?.destroy());
defineExpose({ api: () => api });
</script>

<template>
  <div ref="host" :style="props.accent ? accentStyle(props.accent) : undefined" />
</template>
