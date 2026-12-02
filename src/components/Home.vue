<template>
  <section id="home" class="home" aria-labelledby="hero-heading">
    <div class="home-introduction">
      <p class="garden-preamble">PRODUCT &amp; PROJECT MANAGEMENT <span>·</span> JAKARTA</p>
      <div class="hero-copy">
        <h1 id="hero-heading">Halo, I'm Syahra.</h1>
        <p>I work across user research, product priorities, and team delivery. My software engineering background helps me connect product decisions with the work it takes to ship them.</p>
        <p class="hero-context">Currently exploring and delivering products at Apple Developer Academy.</p>
        <div class="hero-capabilities" aria-label="How I contribute">
          <span>User research</span>
          <span>Scope and priorities</span>
          <span>Team delivery</span>
        </div>
      </div>
      <div class="hero-links" aria-label="Find me and explore my work">
        <a href="#project">selected work</a>
        <span aria-hidden="true">/</span>
        <a :href="careerLinks.cv" target="_blank" rel="noopener noreferrer">cv</a>
        <span aria-hidden="true">/</span>
        <a :href="careerLinks.portfolio" target="_blank" rel="noopener noreferrer">portfolio</a>
        <span aria-hidden="true">/</span>
        <a href="https://www.linkedin.com/in/syahraazly" target="_blank" rel="noopener noreferrer">linkedin</a>
        <span aria-hidden="true">/</span>
        <a href="mailto:syahraazly@gmail.com">email</a>
      </div>
    </div>
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';

export default { name: 'HomeView', data: () => ({ careerLinks }) };
</script>
