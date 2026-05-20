<script setup lang="ts">
import { Editor } from "@opmvpc/tiptop"
import { ref } from "vue"
import "@opmvpc/tiptop/style.css"

const content = ref("")
</script>

<template>
  <main class="playground">
    <section class="playground__header">
      <p class="playground__eyebrow">Tiptop Playground</p>
      <h1>Vue WYSIWYG editor package lab</h1>
    </section>

    <Editor v-model="content" preset="cms" layout="top" theme="system" placeholder="Start writing..." />
  </main>
</template>
