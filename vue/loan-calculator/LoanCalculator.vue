<!-- Loan Calculator · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. -->
<!-- Usage: <LoanCalculator v-bind="options" />  ·  ref.value.api() returns the component API -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { accentStyle, createLoanCalculator, type LoanCalculator, type LoanCalculatorOptions } from './loan-calculator';

const props = defineProps<Partial<LoanCalculatorOptions> & { accent?: string }>();
const host = ref<HTMLElement>();
let api: LoanCalculator | undefined;

function mount() {
  api?.destroy();
  const { accent: _accent, ...options } = props;
  api = createLoanCalculator(host.value!, options as LoanCalculatorOptions);
}
onMounted(mount);
watch(() => JSON.stringify(props), mount);
onBeforeUnmount(() => api?.destroy());
defineExpose({ api: () => api });
</script>

<template>
  <div ref="host" :style="props.accent ? accentStyle(props.accent) : undefined" />
</template>
