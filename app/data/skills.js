// Icons for skills and tools: a brand logo in /tool-icons (Simple Icons, CC0), a Material
// Design icon, or an initial. "mono" brands are near-black, so they take the text colour
// instead of disappearing on the dark theme.
const APPLE = { brand: 'apple', mono: true };
const ICONS = {
  Swift: { brand: 'swift' }, SwiftUI: { brand: 'swift' },
  UIKit: APPLE, SpriteKit: APPLE, WidgetKit: APPLE, TestFlight: APPLE, EventKit: APPLE,
  'Siri UI': APPLE, UserNotifications: APPLE, 'Foundation Models': APPLE, HealthKit: APPLE,
  Jira: { brand: 'jira' }, Miro: { brand: 'miro', mono: true }, Sketch: { brand: 'sketch' },
  Affinity: { brand: 'affinity', mono: true },
  JavaScript: { brand: 'javascript' }, 'Vue.js': { brand: 'vuedotjs' }, Quasar: { brand: 'quasar', mono: true }, PHP: { brand: 'php' }, Laravel: { brand: 'laravel' },
  Go: { brand: 'go' }, Gin: { brand: 'gin' },
  'Spring Boot': { brand: 'springboot' }, MySQL: { brand: 'mysql' }, PostgreSQL: { brand: 'postgresql' },
  Supabase: { brand: 'supabase' }, 'Oracle DB': { brand: 'oracle' }, Git: { brand: 'git' }, Postman: { brand: 'postman' },
  Claude: { brand: 'claude' }, Codex: { brand: 'openai', mono: true },
  'REST API': { mdi: 'mdi-api' }, 'REST APIs': { mdi: 'mdi-api' }, SQL: { mdi: 'mdi-database' },
  'User research': { mdi: 'mdi-account-search-outline' }, 'Requirements & user flows': { mdi: 'mdi-format-list-checks' },
  Prioritization: { mdi: 'mdi-chart-timeline-variant' }, 'Stakeholder coordination': { mdi: 'mdi-account-group-outline' },
  'QA & testing': { mdi: 'mdi-bug-check-outline' }
};

export const iconFor = name => ICONS[name] || { initial: name.charAt(0) };

// Skills Syahra has used in her work; most also appear in the experience and project write-ups.
export const skillGroups = [
  { title: 'Product', skills: ['User research', 'Requirements & user flows', 'Prioritization', 'Stakeholder coordination', 'QA & testing', 'Jira', 'Miro', 'Sketch'] },
  { title: 'iOS', skills: ['Swift', 'SwiftUI', 'UIKit', 'SpriteKit', 'WidgetKit', 'TestFlight'] },
  { title: 'Web & data', skills: ['JavaScript', 'Vue.js', 'Quasar', 'Go', 'Gin', 'PHP', 'Laravel', 'Spring Boot', 'REST APIs', 'SQL', 'MySQL', 'PostgreSQL', 'Supabase', 'Oracle DB', 'Git', 'Postman'] },
  { title: 'AI tools', skills: ['Claude', 'Codex'] }
];
