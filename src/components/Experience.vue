<template>
  <section id="experience" class="experience section" aria-labelledby="experience-heading">
    <div class="section-heading">
      <h2 id="experience-heading">Experience</h2>
      <p>I built banking and operations software before moving into iOS development and product work at the Apple Developer Academy.</p>
    </div>
    <div class="experience-layout">
      <div class="work-history">
        <article v-for="job in jobs" :key="job.company" class="experience-entry">
          <p class="entry-date">{{ job.period }}</p>
          <h3>{{ job.company }}</h3>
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
    <section class="volunteer-experience" aria-labelledby="volunteer-heading">
      <h2 id="volunteer-heading">Volunteer experience</h2>
      <p>I support event operations and help participants throughout workshops.</p>
      <div class="volunteer-collection">
        <div class="volunteer-entries">
          <article v-for="event in volunteerEvents" :key="event.organization + event.year + event.role" class="volunteer-entry">
            <button class="volunteer-photo" type="button" :aria-label="`Enlarge photo: ${event.organization}, ${event.year}, ${event.role}`" @click="openPhoto(event)">
              <img :src="event.photo.src" :alt="event.photo.alt" :width="event.photo.width" :height="event.photo.height" loading="lazy" />
              <span class="volunteer-photo-zoom" aria-hidden="true">↗</span>
            </button>
            <div class="volunteer-caption">
              <p class="entry-date">{{ event.year }}</p>
              <h3>{{ event.organization }}</h3>
              <p class="entry-role">{{ event.role }}</p>
            </div>
          </article>
        </div>
        <div class="volunteer-pot" aria-hidden="true"><span></span></div>
      </div>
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
    <Teleport to="body">
      <dialog ref="photoDialog" class="photo-dialog" aria-labelledby="volunteer-photo-title" @close="selectedPhoto = null" @click.self="$refs.photoDialog.close()">
        <div v-if="selectedPhoto" class="photo-dialog-content">
          <div class="photo-dialog-header">
            <div>
              <h2 id="volunteer-photo-title">{{ selectedPhoto.organization }}</h2>
              <p>{{ selectedPhoto.role }} · {{ selectedPhoto.year }}</p>
            </div>
            <button type="button" class="photo-dialog-close" autofocus @click="$refs.photoDialog.close()">Close <span aria-hidden="true">×</span></button>
          </div>
          <img :src="selectedPhoto.photo.src" :alt="selectedPhoto.photo.alt" :width="selectedPhoto.photo.width" :height="selectedPhoto.photo.height" />
        </div>
      </dialog>
    </Teleport>
  </section>
</template>

<script>
export default {
  name: 'AppExperience',
  data() {
    return {
      selectedPhoto: null,
      volunteerEvents: [
        { organization: 'Google Developer Groups Bogor', year: '2026', role: 'Facilitator', photo: { src: '/volunteer/gdg-bogor-facilitator-2026.jpg', alt: 'Group photo at DevFest Bogor 2026', width: 1400, height: 787 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Facilitator', photo: { src: '/volunteer/gdg-bogor-facilitator-2025.jpg', alt: 'Group photo at Google I/O Extended Bogor', width: 787, height: 1400 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Registration volunteer', photo: { src: '/volunteer/gdg-bogor-registration-2025.jpg', alt: 'Photo at DevFest Bogor 2025', width: 788, height: 1400 } },
        { organization: 'Google Developer Groups Jakarta', year: '2025', role: 'Facilitator', photo: { src: '/volunteer/gdg-jakarta-facilitator-2025.jpg', alt: 'Group photo at DevFest Jakarta 2025', width: 1049, height: 1400 } },
        { organization: 'AWS Community Day Indonesia', year: '2025', role: 'Registration volunteer', photo: { src: '/volunteer/aws-registration-2025.jpg', alt: 'Group photo at AWS Community Day Indonesia 2025', width: 1050, height: 1400 } }
      ],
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
  },
  methods: {
    openPhoto(event) {
      this.selectedPhoto = event;
      this.$nextTick(() => this.$refs.photoDialog.showModal());
    }
  }
};
</script>
