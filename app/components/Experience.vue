<template>
  <section id="experience" class="experience section" aria-labelledby="experience-heading">
    <div class="section-heading">
      <h2 id="experience-heading">Experience</h2>
      <p>I built banking and operations software before moving into iOS development and product work at the Apple Developer Academy.</p>
    </div>
    <ol class="xp-list" aria-label="Work history">
      <li v-for="(job, index) in jobs" :key="job.company" class="xp-row">
        <button type="button" class="xp-head" :aria-expanded="openJobs.includes(index)" :aria-controls="`job-${index}`" @click="toggle(index)">
          <CompanyMark :item="job" />
          <span class="xp-main">
            <strong>{{ job.company }}</strong>
            <span>{{ job.role }} · {{ duration(job.period) }}</span>
          </span>
          <span class="xp-date">{{ job.period }}</span>
          <AppIcon name="mdi-chevron-down" class="xp-chevron" size="20" aria-hidden="true" />
        </button>
        <ul v-show="openJobs.includes(index)" :id="`job-${index}`" class="xp-points">
          <li v-for="point in job.points" :key="point">{{ point }}</li>
        </ul>
      </li>
    </ol>

    <h3 id="education-heading" class="xp-subheading">Education</h3>
    <ol class="xp-list" aria-labelledby="education-heading">
      <li v-for="school in education" :key="school.name" class="xp-row">
        <div class="xp-head xp-static">
          <CompanyMark :item="school" />
          <span class="xp-main">
            <strong>{{ school.name }}</strong>
            <span>{{ school.program }}</span>
            <span class="xp-note">{{ school.note }}</span>
          </span>
          <span class="xp-date">{{ school.period }}</span>
        </div>
      </li>
    </ol>
    <p class="xp-engineering"><strong>What I bring from engineering.</strong> I can discuss implementation with developers, recognize dependencies, and connect a product decision to the work it creates.</p>

    <section class="volunteer-experience" aria-labelledby="volunteer-heading">
      <h2 id="volunteer-heading">Volunteer experience</h2>
      <p>I support event operations and help participants throughout workshops.</p>
      <VolunteerDeck :events="volunteerEvents" />
      <div class="volunteer-responsibilities">
        <div>
          <h3>Registration</h3>
          <p>Helped participants check in and receive merchandise, confirmed attendance, and assisted with meal voucher claims. I also contributed to web development for registration.</p>
        </div>
        <div>
          <h3>Facilitation</h3>
          <p>Helped participants troubleshoot issues, redeem vouchers, and get answers to their questions throughout sessions.</p>
        </div>
      </div>
    </section>
  </section>
</template>

<script>
import AppIcon from './AppIcon.vue';
import CompanyMark from './CompanyMark.vue';
import VolunteerDeck from './VolunteerDeck.vue';

export default {
  name: 'AppExperience',
  components: { AppIcon, CompanyMark, VolunteerDeck },
  data() {
    return {
      openJobs: [],
      education: [
        { name: 'Universitas Terbuka', mark: 'UT', logo: { src: '/logos/universitas-terbuka.png' }, program: 'Bachelor of Information Systems (in progress)', period: '2023 - Present', note: 'Final semester, online. Business analysis and software development.' },
        { name: 'SMK Telkom Malang', mark: 'TM', logo: { src: '/logos/smk-telkom-malang.png' }, program: 'Software Engineering', period: '2020 - 2023', note: 'Programming, application development, and software project management.' }
      ],
      volunteerEvents: [
        { organization: 'Google Developer Groups Bogor', year: '2026', role: 'Facilitator', label: 'DevFest Bogor ’26', photo: { src: '/volunteer/gdg-bogor-facilitator-2026.jpg', alt: 'Group photo at DevFest Bogor 2026', width: 1400, height: 787 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Facilitator', label: 'I/O Extended Bogor ’25', photo: { src: '/volunteer/gdg-bogor-facilitator-2025.jpg', alt: 'Group photo at Google I/O Extended Bogor', width: 787, height: 1400 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Registration volunteer', label: 'DevFest Bogor ’25', photo: { src: '/volunteer/gdg-bogor-registration-2025.jpg', alt: 'Photo at DevFest Bogor 2025', width: 788, height: 1400 } },
        { organization: 'Google Developer Groups Jakarta', year: '2025', role: 'Facilitator', label: 'DevFest Jakarta ’25', photo: { src: '/volunteer/gdg-jakarta-facilitator-2025.jpg', alt: 'Group photo at DevFest Jakarta 2025', width: 1049, height: 1400 } },
        { organization: 'AWS Community Day Indonesia', year: '2025', role: 'Registration volunteer', label: 'AWS Community Day ’25', photo: { src: '/volunteer/aws-registration-2025.jpg', alt: 'Group photo at AWS Community Day Indonesia 2025', width: 1050, height: 1400 } }
      ],
      jobs: [
        {
          company: 'Apple Developer Academy @ UC, Jakarta',
          mark: 'AD',
          logo: { brand: 'apple' },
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
          mark: 'TS',
          logo: { src: '/logos/telkomsigma.png' },
          role: 'Software Developer',
          period: 'Apr 2025 - Oct 2026',
          points: [
            'Clarified requirements and mapped operational workflows with stakeholders for WFM TA, SALMA, and iHLD.',
            'Implemented filtering fixes, menu modules, multi-role access, and order flows; contributed to testing, deployment, and production support.'
          ]
        },
        {
          company: 'PT Infosys Solusi Terpadu',
          mark: 'IS',
          logo: { src: '/logos/infosys-solusi-terpadu.png' },
          role: 'Frontend Developer',
          period: 'Jul 2023 - Apr 2025',
          points: [
            'Delivered digital banking website and back-office features for CIMB Niaga and Bank Nobu with design and backend teams.',
            'Contributed to planning and requirements discussions, coordinating clarification and implementation issues throughout delivery.'
          ]
        },
        {
          company: 'PT Artcak Teknologi Indonesia',
          mark: 'AT',
          role: 'Full Stack Developer / Quality Assurance Intern',
          period: 'Jun 2022 - Nov 2022',
          points: [
            'Developed frontend and backend features for Erpro, a SaaS application for service providers in Indonesia.',
            'Manually tested web and mobile applications, documented results, and checked functionality against system requirements.'
          ]
        }
      ]
    };
  },
  methods: {
    toggle(index) {
      this.openJobs = this.openJobs.includes(index)
        ? this.openJobs.filter(item => item !== index)
        : [...this.openJobs, index];
    },
    // "Mar 2026 - Present" → "10 mos", counting both end months like a CV does.
    duration(period) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const parse = text => {
        if (/present/i.test(text)) { const now = new Date(); return now.getFullYear() * 12 + now.getMonth(); }
        const [month, year] = text.trim().split(' ');
        return Number(year) * 12 + months.indexOf(month);
      };
      const [start, end] = period.split(' - ');
      const total = parse(end) - parse(start) + 1;
      const years = Math.floor(total / 12);
      const rest = total % 12;
      const parts = [];
      if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
      if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
      return parts.join(' ');
    }
  }
};
</script>

<style scoped>
.xp-list { margin: 0; padding: 0; list-style: none; max-width: 820px; }
.xp-row + .xp-row { border-top: 1px solid var(--border); }
.xp-head { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto 20px; align-items: center; gap: 4px 16px; width: 100%; padding: 14px 8px; border: 0; border-radius: 6px; color: var(--text); background: transparent; text-align: left; }
.xp-head:not(.xp-static):hover { background: var(--surface-soft); }
.xp-head:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.xp-main { display: flex; flex-direction: column; min-width: 0; line-height: 1.5; }
.xp-main strong { font-size: 1rem; }
.xp-main span { color: var(--muted); font-size: .8125rem; }
.xp-main .xp-note { margin-top: 2px; }
.xp-date { color: var(--muted); font-size: .8125rem; white-space: nowrap; }
.xp-chevron { color: var(--muted); }
.xp-head[aria-expanded="true"] .xp-chevron { transform: rotate(180deg); color: var(--primary); }
.xp-points { margin: 0 0 16px; padding: 0 8px 0 calc(8px + 44px + 16px + 18px); list-style: disc; color: var(--muted); font-size: .9375rem; }
.xp-points li + li { margin-top: 8px; }
.xp-subheading { max-width: 820px; margin-top: 40px; margin-bottom: 8px; padding-top: 28px; border-top: 1px solid var(--border); font-size: 1.25rem; }
.xp-engineering { max-width: 820px; margin-top: 20px; color: var(--muted); }
.xp-engineering strong { color: var(--text); font-weight: 700; }
@media (prefers-reduced-motion: no-preference) {
  .xp-chevron { transition: transform 180ms var(--motion-ease-out); }
  .xp-head { transition: background-color 180ms ease; }
}
@media (max-width: 640px) {
  .xp-head { grid-template-columns: 40px minmax(0, 1fr) 20px; padding: 12px 4px; gap: 2px 12px; }
    .xp-date { grid-column: 2; grid-row: 2; }
  .xp-chevron { grid-column: 3; grid-row: 1 / span 2; }
  .xp-points { padding-left: 22px; font-size: .875rem; }
}
</style>
