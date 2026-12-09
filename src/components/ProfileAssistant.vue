<template>
  <details class="profile-assistant disclosure">
    <summary>Quick profile Q&amp;A</summary>
    <div class="profile-assistant-body">
      <h2>Ask about my background.</h2>
      <p>Questions about my experience, product and project work, skills, or collaboration.</p>
      <div ref="messages" class="profile-messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="Profile questions and answers">
        <p v-if="!messages.length" class="profile-empty">Choose a question below, or write your own.</p>
        <div v-for="(message, index) in messages" :key="index" class="profile-message" :class="message.role">
          <span>{{ message.role === 'visitor' ? 'You' : 'From my profile' }}</span>
          <p>{{ message.text }}</p>
        </div>
      </div>
      <div class="profile-suggestions" aria-label="Suggested questions">
        <button v-for="question in suggestions" :key="question" type="button" @click="ask(question)">{{ question }}</button>
      </div>
      <form class="profile-question-form" @submit.prevent="ask(input)">
        <label for="profile-question">Your question</label>
        <div>
          <input id="profile-question" v-model="input" type="text" maxlength="180" required autocomplete="off"
            placeholder="Ask about experience, projects, or skills" />
          <button type="submit" :disabled="!input.trim()">Ask</button>
        </div>
      </form>
    </div>
  </details>
</template>

<script>
export default {
  name: 'ProfileAssistant',
  data() {
    return {
      input: '', messages: [],
      suggestions: ["What's her experience?", 'What product work has she done?', 'How does she collaborate?', 'What roles fit her?']
    };
  },
  methods: {
    ask(question) {
      const text = question.trim();
      if (!text) return;
      this.messages = [...this.messages.slice(-22), { role: 'visitor', text }, { role: 'profile', text: this.answer(text) }];
      this.input = '';
      this.$nextTick(() => {
        const messages = this.$refs.messages;
        if (!messages) return;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        messages.scrollTo({ top: messages.scrollHeight, behavior: reducedMotion ? 'instant' : 'smooth' });
      });
    },
    answer(question) {
      const text = question.toLowerCase();
      const matches = words => words.some(word => text.includes(word));
      if (matches(['role', 'hire', 'hiring', 'opportunity', 'position', 'cocok'])) return 'I’m exploring product and project management opportunities. I bring user research and prioritization experience at Apple Developer Academy, alongside scope planning, stakeholder coordination, and software delivery experience in banking and telecommunications.';
      if (matches(['collaborat', 'team', 'work style', 'kerja sama', 'kolaborasi'])) return 'I clarify user needs and requirements, discuss priorities and scope, and coordinate task ownership with multidisciplinary teams. My development background helps me connect product decisions with technical constraints, testing, and delivery.';
      if (matches(['skill', 'stack', 'strength', 'technology', 'keahlian'])) return 'My work spans user research, concept validation, requirements analysis, feature prioritization, scope management, stakeholder coordination, and QA. My technical background includes JavaScript, Vue.js, Laravel, REST APIs, databases, Swift, SwiftUI, and Git.';
      if (matches(['product', 'project', 'ios', 'academy', 'apple', 'proyek', 'belajar'])) return 'At Apple Developer Academy I’ve contributed to six digital products across discovery, research, concept validation, development, and delivery. Selected work includes RelaOne, Mori-chan, SARAS, and FitChick. My earlier engineering work includes Octomobile Portal, SALMA, and iHLD.';
      if (matches(['experience', 'company', 'career', 'pengalaman', 'perusahaan'])) return 'I work across iOS development, product management, and product research at Apple Developer Academy. Previously, I delivered telecommunications software at Telkomsigma, banking frontend features at Infosys Solusi Terpadu, and development and QA work at Artcak Teknologi Indonesia.';
      if (matches(['contact', 'email', 'linkedin', 'hubungi'])) return 'You can reach me at syahraazly@gmail.com or linkedin.com/in/syahraazly. My latest CV is linked above, and my projects are in Selected work.';
      return 'I can answer questions about my experience, product work, skills, collaboration, or target roles. For anything more specific, please email syahraazly@gmail.com.';
    }
  }
};
</script>
