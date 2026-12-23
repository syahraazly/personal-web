export const toolInfo = {
        'Siri UI': { icon: 'apple', description: 'Voice-based interaction with Siri.' },
        Sketch: { icon: 'sketch', description: 'Interface design and prototyping.' },
        UserNotifications: { icon: 'apple', description: 'Local notifications and reminders.' },
        'Foundation Models': { icon: 'apple', description: 'On-device language model capabilities.' },
        Miro: { icon: 'miro', description: 'Research, planning, and team collaboration.' },
        Jira: { icon: 'jira', description: 'Task tracking and team coordination.' },
        WidgetKit: { icon: 'apple', description: 'Widgets for at-a-glance information.' },
        HealthKit: { icon: 'apple', description: 'Health readings from the phone and watch.' },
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
          tools: ['Siri UI', 'HealthKit', 'Sketch', 'UserNotifications', 'Foundation Models', 'Miro', 'Jira', 'WidgetKit'],
          purpose: 'A pregnancy companion that helps users prepare questions for checkups, keep visit notes organized, and follow daily care plans with Siri.',
          summary: 'I helped shape the problem and the user flow, kept the team going through a hard pivot, and carried the app through TestFlight and App Store submission.',
          release: {
            href: 'https://apps.apple.com/id/app/saras-pregnancy-companion/id6830544350',
            label: 'View on the App Store'
          },
          story: [
            { title: 'Why pregnancy', text: 'Everyone on the team cared about health, so we started by putting all our health worries on the table. SDG data on maternal deaths after childbirth gave us a direction. We interviewed five pregnant women, two midwives and an OB-GYN about what pregnancy is like day to day and where an app could actually help.' },
            { title: 'Ideas we let go', text: 'An earlier health case I proposed didn’t fit the machine learning focus the team wanted for this challenge. Within pregnancy we tried two ideas before SARAS: checking whether skincare and makeup are safe, and activities for the first 1,000 days. Mothers trusted experience over an app for skincare, and a wrong answer there would be risky. The 1,000-day idea didn’t answer the problem we had found.' },
            { title: 'The pivot', text: 'The first version of SARAS turned a recorded consultation into a daily plan. Without a recording the app could do nothing, and when we saw that, the team’s mood dropped. I suggested we step away for a while, then come back and talk through what was still possible. We looked for other data the phone could offer and added HealthKit, so SARAS could follow the mother’s condition without waiting for a recording.' },
            { title: 'Running the change', text: 'A big change came late, after mentor feedback. I split the work by who already knew each part best, so the changes wouldn’t collide, and followed progress by testing the app as each piece landed. I also worked on the user flow and outreach, and set up CI/CD, TestFlight and the App Store submission, fixing conflicts up to the night of the upload.' },
            { title: 'Outcome and learning', text: 'SARAS took 40 working days from research to the App Store, and we collected feedback at the showcase. So far it has been tested as a concept and with mothers who had already given birth, not yet by someone using it through a pregnancy. If you or someone you know is pregnant, I’d love to hear how it goes. I learned to come back to the goal when plans change, and to look after the team’s mood so we could still deliver on time.' }
          ]
        },
        {
          name: 'Mori-chan',
          tagline: 'Perspective puzzle game, three chapters in seven days',
          category: 'Game Jam · Puzzle game',
          role: 'Game Director & Producer',
          image: { src: '/projects/mori-chan.jpg', alt: 'Mori-chan game opening scene', caption: 'Mori-chan opening scene', width: 552, height: 1200 },
          screens: [
            { src: '/projects/mori-chan.jpg', alt: 'Mori-chan game opening scene', width: 552, height: 1200 },
            { src: '/projects/morichan-chapter.png', alt: 'A Mori-chan level: Mori on floating platforms under a night sky, with petals to collect', width: 1206, height: 2622 },
            { src: '/projects/morichan-map.png', alt: 'Mori Journey chapter map, with Chapter IV marked coming soon', width: 1206, height: 2622 }
          ],
          tools: ['Miro', 'Affinity', 'Procreate', 'UIKit', 'SpriteKit'],
          purpose: 'A 2D perspective puzzle game about a quarter-life crisis, where players connect fragmented platforms to guide Mori home.',
          summary: 'I directed the game, from the gameplay idea and flow to the story of each chapter, and set the timeline and priorities for a team of six during a seven-day game jam.',
          release: {
            href: 'https://testflight.apple.com/join/jVG67Nu5',
            label: 'Try on TestFlight'
          },
          story: [
            { title: 'Why we joined', text: 'It was the last game jam of the year at Apple Developer Academy, and none of us were gamers. I put a team together without pushing anyone to finish. The goal was to have something we could keep building later.' },
            { title: 'The idea', text: 'The theme was Compact, which we read as bringing disconnected things closer. A teammate who likes thinking games was playing Monument Valley, where you find the way out by changing perspective. I wanted that feeling, but the inspiration was 3D and we had seven days, so I kept it 2D and looked for obstacles that work in 2D: blocks of platforms that connect.' },
            { title: 'Directing the game', text: 'There were six of us: two artists and three programmers, for the narrative, the gameplay and the ending. I directed the screens, where players go after onboarding, the game flow and the gameplay ideas. The three chapters follow a quarter-life crisis. I set that direction and decided with the team how complex each chapter should be, and pushed for flowers with five or six petals so each chapter had enough room to define its obstacles.' },
            { title: 'Working apart', text: 'We were never in one place, and half the team was on leave. We held a checkpoint every day and worked together on Discord, and I asked about progress often. I kept the timeline and chose what we could still reach in the time left.' },
            { title: 'Outcome and learning', text: 'We started with nothing to lose and finished three chapters, because ideas kept coming in those Discord sessions until we wanted to see it through. Mori-chan placed 15th overall out of 41 submissions. Raters liked the mood and the storytelling, and one called it “a very good and complete game”. Others found the controls awkward and sometimes unresponsive, which is the first thing I would fix. Running a remote team taught me to ask about progress early instead of waiting to hear.' }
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
          summary: 'I built the calendar integration and everything around reminders, and took part in the research and product decisions, from the first interviews to TestFlight in about a month and a half.',
          release: {
            href: 'https://testflight.apple.com/join/gRmeSvpR',
            label: 'Try on TestFlight',
            demoNote: 'Demo uses dummy data.'
          },
          story: [
            { title: 'Where it started', text: 'We kept seeing children selling on the street when they should have been at school. Asking parents directly felt too sensitive, so we turned to the organisations that work with these children. We interviewed Generation Girl, Pelita Sudut Kota, Human Initiative and Manggarai Ceria, plus about five volunteers.' },
            { title: 'What we found', text: 'The organisations already had regular volunteers, yet some activities had too many and others too few. We chose the shortages. RelaOne recommends activities for times that are free in your calendar, and considers how you like to take part and what you want to contribute: concepts, visual design, communication or teaching.' },
            { title: 'Ideas we weighed', text: 'Before RelaOne we proposed two other ideas to volunteers and foundation owners. One was a feedback app, because volunteers return to activities where they felt comfortable. The other was AI screening of applicants: one community received around 200 registrations for a space far too small, could not screen them, and went back to its regular volunteers. A mentor suggested CV screening, but we judged it didn’t answer the shortage we had found, so we stayed with RelaOne.' },
            { title: 'My contribution', text: 'I built the calendar integration with EventKit that finds free time, and added reminders and everything connected to them. I also took part in the research, concept selection and prototype iterations.' },
            { title: 'Outcome and learning', text: 'Testers responded well to the core idea: recommendations only land on time that is already free in the calendar. The demo runs on dummy data, and its effect on volunteer shortages hasn’t been measured. I learned that one pain point can have several fitting solutions, and that the choice has to come back to the problem the research found.' }
          ]
        }
      ];
