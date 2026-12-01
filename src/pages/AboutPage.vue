<script setup>
import AboutHero from '../components/about/AboutHero.vue'
import AboutCapabilities from '../components/about/AboutCapabilities.vue'
import AboutScenarios from '../components/about/AboutScenarios.vue'
import AboutReadiness from '../components/about/AboutReadiness.vue'
</script>

<template>
  <section class="standard-page about-page" aria-labelledby="about-title">
    <AboutHero />
    <AboutCapabilities />
    <AboutScenarios />
    <AboutReadiness />
  </section>
</template>
