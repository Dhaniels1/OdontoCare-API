<script setup>
defineProps({ status: String })
</script>

<template>
  <span v-if="status === 'Agendada'" class="badge bg-primary">Agendada</span>
  <span v-else-if="status === 'Concluída'" class="badge bg-success">Concluída</span>
  <span v-else class="badge bg-danger">Cancelada</span>
</template>
