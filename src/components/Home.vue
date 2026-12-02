<template>
  <section id="home" class="home" aria-labelledby="hero-heading">
    <div class="home-introduction">
      <p class="garden-preamble">product thinking,<br>project delivery.</p>
      <div class="hero-copy">
        <h1 id="hero-heading">Halo, I'm Syahra.</h1>
        <p>Focused on <a href="#project">product &amp; project management</a>, with a software engineering background.</p>
        <p>Currently working across research, planning, and delivery at <a href="#experience">Apple Developer Academy.</a></p>
        <p>Previously building banking and telecom software at <a href="#experience">Telkomsigma</a> and <a href="#experience">Infosys.</a></p>
        <div class="hero-links" aria-label="Find me and my work">
          <a href="https://www.linkedin.com/in/syahraazly" target="_blank" rel="noopener noreferrer">linkedin</a>
          <span aria-hidden="true">/</span>
          <a href="https://github.com/syahraazly" target="_blank" rel="noopener noreferrer">github</a>
          <span aria-hidden="true">/</span>
          <a href="mailto:syahraazly@gmail.com">email</a>
          <span aria-hidden="true">/</span>
          <a :href="careerLinks.cv" target="_blank" rel="noopener noreferrer">cv</a>
          <span aria-hidden="true">/</span>
          <a :href="careerLinks.portfolio" target="_blank" rel="noopener noreferrer">portfolio</a>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';

export default { name: 'HomeView', data: () => ({ careerLinks }) };
</script>
