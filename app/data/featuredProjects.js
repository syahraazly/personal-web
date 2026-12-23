export const toolInfo = {
        'Siri UI': { icon: 'apple', description: 'Voice-based interaction with Siri.' },
        Sketch: { icon: 'sketch', description: 'Interface design and prototyping.' },
        UserNotifications: { icon: 'apple', description: 'Local notifications and reminders.' },
        'Foundation Models': { icon: 'apple', description: 'On-device language model capabilities.' },
        Miro: { icon: 'miro', description: 'Research, planning, and team collaboration.' },
        Jira: { icon: 'jira', description: 'Task tracking and team coordination.' },
        WidgetKit: { icon: 'apple', description: 'Widgets for at-a-glance information.' },
        Affinity: { initial: 'A', description: 'Visual design and asset creation.' },
        Procreate: { initial: 'P', description: 'Illustration and artwork.' },
        UIKit: { icon: 'apple', description: 'iOS interface components.' },
        SpriteKit: { icon: 'apple', description: '2D game scenes and interactions.' },
        EventKit: { icon: 'apple', description: 'Calendar and event integration.' },
        SwiftUI: { icon: 'swift', description: 'Building the iOS interface.' }
      };

export const featuredProjects = [
        {
          name: 'SARAS',
          tagline: 'Checkup questions, visit notes and care plans for pregnancy',
          category: 'iOS · Pregnancy assistant',
          role: 'Product & Team Collaboration',
          image: { src: '/projects/saras-home.png', alt: 'SARAS home screen and daily care plan', width: 1206, height: 2622 },
          screens: [
            { src: '/projects/saras-home.png', alt: 'SARAS home screen with a checkup reminder and daily care plan', width: 1206, height: 2622 },
            { src: '/projects/saras-consultation.png', alt: 'SARAS checkup screen with notes and consultation options', width: 1206, height: 2622 },
            { src: '/projects/saras-checkup-detail.png', alt: 'SARAS checkup detail with logged symptoms, questions for the doctor and health readings', width: 1320, height: 2868 }
          ],
          tools: ['Siri UI', 'Sketch', 'UserNotifications', 'Foundation Models', 'Miro', 'Jira', 'WidgetKit'],
          purpose: 'A pregnancy companion that helps users prepare questions for checkups, keep visit notes organized, and follow daily care plans with Siri.',
          summary: 'I contributed to problem exploration and product discussions, and helped the team revisit the experience before a user records a checkup.',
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
        },
        {
          name: 'Mori-chan',
          tagline: 'Perspective puzzle game, three chapters in ten days',
          category: 'Game Jam · Puzzle game',
          role: 'Producer & Project Support',
          image: { src: '/projects/mori-chan.jpg', alt: 'Mori-chan game opening scene', caption: 'Mori-chan opening scene', width: 552, height: 1200 },
          screens: [
            { src: '/projects/mori-chan.jpg', alt: 'Mori-chan game opening scene', width: 552, height: 1200 },
            { src: '/projects/morichan-chapter.png', alt: 'A Mori-chan level: Mori on floating platforms under a night sky, with petals to collect', width: 1206, height: 2622 },
            { src: '/projects/morichan-map.png', alt: 'Mori Journey chapter map, with Chapter IV marked coming soon', width: 1206, height: 2622 }
          ],
          tools: ['Miro', 'Affinity', 'Procreate', 'UIKit', 'SpriteKit'],
          purpose: 'A 2D perspective puzzle adventure where players move fragmented platforms to guide Mori home.',
          summary: 'I coordinated tasks, priorities, and assets, contributed to development, and tested gameplay. Our team delivered three playable chapters in about ten days.',
          release: {
            href: 'https://testflight.apple.com/join/jVG67Nu5',
            label: 'Try on TestFlight'
          },
          story: [
            { title: 'The game', text: 'Players shift perspective and connect fragmented platforms to create a path for Mori. Three chapters explore self, home, and connection across 15 levels.' },
            { title: 'The constraint', text: 'We needed to bring development, visual design, and storytelling together within a short Game Jam timeline. Our inspiration came from a 3D game, and we chose a feasible 2D puzzle format for our team.' },
            { title: 'My contribution', text: 'I helped keep task ownership and progress visible in the shared backlog, clarified asset needs, and followed up on development dependencies. I also contributed to implementation and gameplay testing.' },
            { title: 'Scope and delivery', text: 'We discussed feature priorities against technical complexity, available capacity, and the deadline. I coordinated issue resolution, TestFlight preparation, and work toward a public showcase.' },
            { title: 'Outcome and learning', text: 'The team delivered three playable chapters and presented the game at a showcase. I learned how small decisions about assets, mechanics, and dependencies shape delivery, and why scope discussions need to stay connected to the people doing the work.' }
          ]
        },
        {
          name: 'RelaOne',
          tagline: 'Volunteering picked around your schedule and interests',
          category: 'iOS · Volunteering',
          role: 'iOS Developer & Product Contributor',
          image: { src: '/projects/relaone-pilihan.jpeg', alt: 'RelaOne recommended activities screen', width: 1206, height: 2622 },
          screens: [
            { src: '/projects/relaone-pilihan.jpeg', alt: 'Recommended volunteering activities in RelaOne', width: 1206, height: 2622 },
            { src: '/projects/relaone-jelajah.jpeg', alt: 'Browse volunteering opportunities in RelaOne', width: 1206, height: 2622 },
            { src: '/projects/relaone-detail.jpeg', alt: 'Activity details and registration in RelaOne', width: 1206, height: 2622 }
          ],
          tools: ['EventKit', 'SwiftUI', 'Miro', 'Sketch'],
          purpose: 'An iOS app that recommends volunteering opportunities based on a person’s schedule and interests.',
          summary: 'I contributed to research, concept selection, and iOS development for an app that matches volunteers with opportunities based on their schedules and interests.',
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
        }
      ];
