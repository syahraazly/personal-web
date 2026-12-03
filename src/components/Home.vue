<template>
  <section id="home" class="home" aria-labelledby="hero-heading">
    <div class="home-introduction">
      <p class="garden-preamble"><span class="bio-ink">PRODUCT &amp; PROJECT MANAGEMENT · JAKARTA</span></p>
      <div class="hero-copy">
        <h1 id="hero-heading"><span class="bio-ink">Halo, I'm Syahra.</span></h1>
        <p><span class="bio-ink">I work across user research, product priorities, and team delivery. My software engineering background helps me connect product decisions with the work it takes to ship them.</span></p>
        <p class="hero-context"><span class="bio-ink">Currently exploring and delivering products at Apple Developer Academy.</span></p>
        <div class="hero-capabilities" aria-label="How I contribute">
          <span class="bio-ink">User research</span>
          <span class="bio-ink">Scope and priorities</span>
          <span class="bio-ink">Team delivery</span>
        </div>
      </div>
      <div class="hero-links" aria-label="Find me and explore my work">
        <a href="#project"><span class="bio-ink">selected work</span></a>
        <span aria-hidden="true">/</span>
        <a :href="careerLinks.cv" target="_blank" rel="noopener noreferrer"><span class="bio-ink">cv</span></a>
        <span aria-hidden="true">/</span>
        <a :href="careerLinks.portfolio" target="_blank" rel="noopener noreferrer"><span class="bio-ink">portfolio</span></a>
        <span aria-hidden="true">/</span>
        <a href="https://www.linkedin.com/in/syahraazly" target="_blank" rel="noopener noreferrer"><span class="bio-ink">linkedin</span></a>
        <span aria-hidden="true">/</span>
        <a href="mailto:syahraazly@gmail.com"><span class="bio-ink">email</span></a>
      </div>
    </div>
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';

export default { name: 'HomeView', data: () => ({ careerLinks }) };
</script>
