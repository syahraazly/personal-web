<template>
  <section id="project" class="projects section" aria-labelledby="projects-heading">
    <div class="section-heading">

      <h2 id="projects-heading">Selected work</h2>
      <p>Three projects from the Apple Developer Academy. Here’s what our teams built and the decisions I helped make along the way.</p>
      <a class="resource-link" :href="careerLinks.portfolio" target="_blank" rel="noopener noreferrer">Explore the full portfolio</a>
    </div>
    <div class="case-studies">
      <article v-for="project in projects" :key="project.name" class="case-study">
        <div class="case-intro">
          <p class="case-category">{{ project.category }}</p>
          <h3>{{ project.name }}</h3>
          <p class="case-role">{{ project.role }}</p>
          <ul class="skill-tags" aria-label="Product skills demonstrated">
            <li v-for="skill in project.skills" :key="skill">{{ skill }}</li>
          </ul>
        </div>
        <div class="case-story">
          <h3>{{ project.headline }}</h3>
          <p>{{ project.summary }}</p>
          <div class="project-release">
            <a class="resource-link" :href="project.release.href" target="_blank" rel="noopener noreferrer"
              :aria-label="`${project.name}: ${project.release.label}`"
              :aria-describedby="project.release.demoNote ? `${project.name}-release-note` : undefined">
              {{ project.release.label }}
            </a>
            <p v-if="project.release.demoNote" :id="`${project.name}-release-note`" class="release-note">
              <strong>{{ project.release.demoNote }}</strong>
            </p>
          </div>
          <details class="disclosure">
            <summary>Read the {{ project.name }} case study</summary>
            <div class="case-details">
              <div v-for="part in project.story" :key="part.title">
                <h4>{{ part.title }}</h4>
                <p>{{ part.text }}</p>
              </div>
            </div>
          </details>
        </div>
      </article>
    </div>
    <section class="engineering-work" aria-labelledby="engineering-heading">
      <div class="section-heading">
        <p class="eyebrow">From my engineering background</p>
        <h2 id="engineering-heading">Earlier engineering projects</h2>
        <p>Banking, enterprise workflows, and an iOS walking companion. These projects shaped how I approach technical delivery.</p>
      </div>
      <article v-for="project in engineeringProjects" :key="project.title" class="engineering-project">
        <p class="case-category">{{ project.context }}</p>
        <h3>{{ project.title }}</h3>
        <p class="case-role">{{ project.role }}</p>
        <p>{{ project.summary }}</p>
        <p>{{ project.contribution }}</p>
        <ul class="skill-tags" aria-label="Technologies used">
          <li v-for="item in project.stack" :key="item">{{ item }}</li>
        </ul>
        <details class="engineering-screens disclosure">
          <summary>View {{ project.title }} screens</summary>
          <div class="engineering-images" :class="{ 'phone-images': project.title === 'FitChick' }">
            <img v-for="screen in project.images" :key="screen.src" :src="screen.src"
              :alt="screen.alt" :width="screen.width" :height="screen.height" loading="lazy" />
          </div>
        </details>
        <a v-if="project.link" class="resource-link" :href="project.link" target="_blank" rel="noopener noreferrer">Try FitChick on TestFlight</a>
        <p v-else class="project-access">{{ project.access }}</p>
      </article>
    </section>
    <div class="capabilities" aria-labelledby="capabilities-heading">
      <div class="section-heading">
        <h2 id="capabilities-heading">How I work with a team</h2>
      </div>
      <dl class="capability-list">
        <div>
          <dt>Understand the problem</dt>
          <dd>User research, concept validation, and requirements analysis. I look for the connection between what people need and what we choose to build.</dd>
        </div>
        <div>
          <dt>Make scope decisions</dt>
          <dd>Feature prioritization and planning informed by user needs, technical feasibility, team capacity, and delivery timelines.</dd>
        </div>
        <div>
          <dt>Work through delivery</dt>
          <dd>Stakeholder coordination, cross-functional collaboration, and QA, supported by hands-on web and iOS development experience.</dd>
        </div>
      </dl>
      <p class="technical-foundation"><strong>Technical foundation</strong> JavaScript, Vue.js, Swift / SwiftUI, REST APIs, databases, Git, and Postman.</p>
    </div>
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';
import { engineeringProjects } from '../data/engineeringProjects';

export default {
  name: 'AppProject',
  data() {
    return {
      careerLinks,
      engineeringProjects,
      projects: [
        {
          name: 'RelaOne',
          category: 'iOS · Volunteering',
          role: 'iOS Developer & Product Contributor',
          skills: ['User research', 'Problem definition', 'Concept selection'],
          headline: 'Matching volunteers with shifts they can attend',
          summary: 'Some activities had more volunteers than they needed. Others had too few. I helped the team compare ideas against what volunteers told us about their schedules. We chose to recommend opportunities that fit their availability and interests.',
          release: {
            href: 'https://testflight.apple.com/join/gRmeSvpR',
            label: 'Try on TestFlight',
            demoNote: 'Demo uses dummy data.'
          },
          story: [
            { title: 'The problem', text: 'Organizations described activities with too many volunteers alongside others with shortages. Volunteers also described participation around work and study. We narrowed our focus to availability and volunteer shortages.' },
            { title: 'The product decision', text: 'We considered feedback, applicant screening, and availability-based matching. I questioned whether we were changing our problem definition to fit an appealing idea. The team chose matching because it addressed our selected availability problem.' },
            { title: 'My contribution', text: 'I took part in research and product discussions and contributed as an iOS developer, from concept and prototype iteration through implementation and demonstration. The final product direction was a team decision.' },
            { title: 'Outcome and learning', text: 'RelaOne became a volunteering recommendation app designed around schedules, interests, and participation preferences. We demonstrated the product; its effect on attendance or volunteer shortages has not been measured. I learned to judge ideas against the problem our research identified.' }
          ]
        },
        {
          name: 'Mori-chan',
          category: 'Game Jam · Puzzle game',
          role: 'Producer & Project Support',
          skills: ['Scope decisions', 'Feature prioritization', 'Team coordination'],
          headline: 'Building a puzzle game in ten days',
          summary: 'Our game jam team had about ten days to build a game. I tracked tasks, clarified which assets the developers needed, and tested the puzzles. We brought three playable chapters to the showcase.',
          release: {
            href: 'https://testflight.apple.com/join/jVG67Nu5',
            label: 'Try on TestFlight'
          },
          story: [
            { title: 'The constraint', text: 'We needed to bring development, visual design, and storytelling together within a short Game Jam timeline. Our inspiration came from a 3D game, and we chose a feasible 2D puzzle format for our team.' },
            { title: 'My contribution', text: 'I helped keep task ownership and progress visible in the shared backlog, clarified asset needs, and followed up on development dependencies. I also contributed to implementation and gameplay testing.' },
            { title: 'Scope and delivery', text: 'We discussed feature priorities against technical complexity, available capacity, and the deadline. I coordinated issue resolution, TestFlight preparation, and work toward a public showcase.' },
            { title: 'Outcome and learning', text: 'The team delivered three playable chapters and presented the game at a showcase. I learned how small decisions about assets, mechanics, and dependencies shape delivery, and why scope discussions need to stay connected to the people doing the work.' }
          ]
        },
        {
          name: 'SARAS',
          category: 'iOS · Pregnancy assistant',
          role: 'Product & Team Collaboration',
          skills: ['Concept exploration', 'User journeys', 'Team facilitation'],
          headline: 'What happens before the first recorded checkup?',
          summary: 'Our first design used a recorded checkup to create a daily care plan. That left little for someone to do before their appointment. I helped the team revisit that gap. The app now includes checkup preparation, consultation notes, and daily care plans.',
          release: {
            href: 'https://apps.apple.com/id/app/saras-pregnancy-companion/id6830544350',
            label: 'View on the App Store'
          },
          story: [
            { title: 'Exploring the direction', text: 'Our team explored healthcare problems and interviewed pregnant women, midwives, and doctors. I proposed problem areas and participated in product discussions as the team moved toward a hands-free pregnancy assistant.' },
            { title: 'The product challenge', text: 'The planned journey connected a consultation recording to a summary and daily plans. Without a recording, access to the core experience was limited. That dependency raised a question about the value available before a user supplied the input.' },
            { title: 'My contribution', text: 'When the discussion affected the team’s motivation, I encouraged a brief break before we returned to what was still possible. I tried to make room for different perspectives while keeping our original objectives in view.' },
            { title: 'Outcome and learning', text: 'Published on the App Store, SARAS brings together checkup preparation, consultation notes, daily care plans, and Siri access. I learned to examine prerequisites in a user journey and pay attention to team dynamics during uncertain product decisions. A remaining product question was what value to offer before a consultation recording was available.' }
          ]
        }
      ]
    };
  }
};
</script>
