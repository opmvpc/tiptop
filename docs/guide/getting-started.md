# Getting Started

```bash
pnpm add @opmvpc/tiptop
```

```vue
<script setup lang="ts">
import { ref } from "vue"
import { Editor } from "@opmvpc/tiptop"
import "@opmvpc/tiptop/style.css"

const content = ref("")
</script>

<template>
  <Editor v-model="content" preset="cms" />
</template>
```
