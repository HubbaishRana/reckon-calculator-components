<!-- Password Generator · Motionmart · Reckon pack · © 2026 Motionmart. MIT License. -->
<!-- Usage: <PasswordGenerator v-bind="options" />  ·  ref.value.api() returns the component API -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { accentStyle, createPasswordGenerator, type PasswordGenerator, type PasswordGeneratorOptions } from './password-generator';

const props = defineProps<Partial<PasswordGeneratorOptions> & { accent?: string }>();
const host = ref<HTMLElement>();
let api: PasswordGenerator | undefined;

function mount() {
  api?.destroy();
  const { accent: _accent, ...options } = props;
  api = createPasswordGenerator(host.value!, options as PasswordGeneratorOptions);
}
onMounted(mount);
watch(() => JSON.stringify(props), mount);
onBeforeUnmount(() => api?.destroy());
defineExpose({ api: () => api });
</script>

<template>
  <div ref="host" :style="props.accent ? accentStyle(props.accent) : undefined" />
</template>
