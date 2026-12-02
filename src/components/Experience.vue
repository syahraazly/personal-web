<template>
  <section id="experience" class="experience section" aria-labelledby="experience-heading">
    <div class="section-heading">
      <p class="eyebrow">Experience</p>
      <h1 id="experience-heading">An engineering foundation.<br>A product &amp; project perspective.</h1>
      <p>Working on real software taught me how requirements, technical constraints, and day-to-day operations connect.</p>
    </div>
    <div class="experience-layout">
      <div class="work-history">
        <article v-for="job in jobs" :key="job.company" class="experience-entry">
          <p class="entry-date">{{ job.period }}</p>
          <h2>{{ job.company }}</h2>
          <p class="entry-role">{{ job.role }}</p>
          <ul class="experience-points">
            <li v-for="point in job.points" :key="point">{{ point }}</li>
          </ul>
        </article>
      </div>
      <aside class="education" aria-labelledby="education-heading">
        <h2 id="education-heading">Education</h2>
        <div class="education-entry">
          <h3>Universitas Terbuka</h3>
          <p>Bachelor of Information Systems (in progress)</p>
          <p class="entry-date">2023 - Present</p>
          <p>Final semester, online. Business analysis and software development.</p>
        </div>
        <div class="education-entry">
          <h3>SMK Telkom Malang</h3>
          <p>Software Engineering</p>
          <p class="entry-date">2020 - 2023</p>
          <p>Programming, application development, and software project management.</p>
        </div>
        <div class="engineering-note">
          <h2>What I bring from engineering</h2>
          <p>I can discuss implementation with developers, recognize dependencies, and connect a product decision to the work it creates.</p>
        </div>
      </aside>
    </div>
  </section>
</template>

<script>
export default {
  name: 'AppExperience',
  data() {
    return {
      jobs: [
        {
          company: 'Apple Developer Academy @ UC, Jakarta',
          role: 'iOS Developer, Product Manager & Product Researcher',
          period: 'Mar 2026 - Present',
          points: [
            'Contributed to six digital products, from problem discovery and stakeholder interviews through concept validation, development, testing, and delivery.',
            'Evaluated concepts against user needs, problem-solution fit, technical feasibility, and potential risks.',
            'Coordinated priorities, scope, task ownership, and progress in multidisciplinary teams, including remote collaboration under tight deadlines.',
            'Translated research findings into requirements and user flows, supporting iterative testing, QA, CI/CD, and release preparation.'
          ]
        },
        {
          company: 'PT Sigma Cipta Caraka (Telkomsigma)',
          role: 'Software Developer',
          period: 'Apr 2025 - Oct 2026',
          points: [
            'Clarified requirements and mapped operational workflows with stakeholders for WFM TA, SALMA, and iHLD.',
            'Implemented filtering fixes, menu modules, multi-role access, and order flows; contributed to testing, deployment, and production support.'
          ]
        },
        {
          company: 'PT Infosys Solusi Terpadu',
          role: 'Frontend Developer',
          period: 'Jul 2023 - Apr 2025',
          points: [
            'Delivered digital banking website and back-office features for CIMB Niaga and Bank Nobu with design and backend teams.',
            'Contributed to planning and requirements discussions, coordinating clarification and implementation issues throughout delivery.'
          ]
        },
        {
          company: 'PT Artcak Teknologi Indonesia',
          role: 'Full Stack Developer / Quality Assurance Intern',
          period: 'Jun 2022 - Nov 2022',
          points: [
            'Developed frontend and backend features for Erpro, a SaaS application for service providers in Indonesia.',
            'Manually tested web and mobile applications, documented results, and checked functionality against system requirements.'
          ]
        }
      ]
    };
  }
};
</script>
