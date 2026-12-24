// Each case study is a strip of facts, then rows: a short paragraph (text) or a list of points.
// A point with a lead reads as "Lead. text", so a visitor can scan what Syahra did.
export const featuredProjects = [
        {
          name: 'SARAS',
          tagline: 'Checkup questions, visit notes and care plans for pregnancy',
          category: 'iOS · Pregnancy assistant',
          role: 'Product Manager',
          image: { src: '/projects/saras-home.png', alt: 'SARAS home screen and daily care plan', width: 1206, height: 2622 },
          screens: [
            { src: '/projects/saras-home.png', alt: 'SARAS home screen with a checkup reminder and daily care plan', width: 1206, height: 2622 },
            { src: '/projects/saras-consultation.png', alt: 'SARAS checkup screen with notes and consultation options', width: 1206, height: 2622 },
            { src: '/projects/saras-checkup-detail.png', alt: 'SARAS checkup detail with logged symptoms, questions for the doctor and health readings', width: 1320, height: 2868 }
          ],
          tools: ['Siri UI', 'HealthKit', 'Sketch', 'UserNotifications', 'Foundation Models', 'Miro', 'Jira', 'WidgetKit'],
          purpose: 'A pregnancy companion that helps users prepare questions for checkups, keep visit notes organized, and follow daily care plans with Siri.',
          release: {
            href: 'https://apps.apple.com/id/app/saras-pregnancy-companion/id6830544350',
            label: 'View on the App Store'
          },
          facts: [
            { label: 'Role', value: 'Product Manager' },
            { label: 'Timeline', value: '40 working days' },
            { label: 'Team', value: '6: 2 AI/ML developers, 2 developers, 1 designer, 1 product manager' },
            { label: 'Result', value: 'On the App Store, about 50 visitors at the showcase' }
          ],
          sections: [
            { title: 'Problem', text: 'SDG data shows that maternal deaths after childbirth are still high. We wanted to help pregnant women keep track of their health and daily care between checkups, hands-free while they are busy with other things.' },
            { title: 'My role', points: [
              { lead: 'Timeline', text: 'I managed the timeline and set when each feature had to be done.' },
              { lead: 'App flow', text: 'I led the flow decisions with the team: which menu each function lives in, and whether two functions share a menu or get their own.' },
              { lead: 'Gaps', text: 'I kept checking what was still missing before release.' },
              { lead: 'Release', text: 'I prepared the App Store content, set up CI/CD and TestFlight, and handled the submission.' },
              { lead: 'Problem framing', text: 'I proposed health problem areas and took part in the discussions that led us to pregnancy.' }
            ] },
            { title: 'How I ran delivery', points: [
              { lead: 'Daily reminders', text: 'Every feature had a due date, and each day I reminded the team what had to be finished by when.' },
              { lead: 'Re-scope with seven days left', text: 'The app relied only on screen recording, and a mentor pointed out that without a recording it could do nothing. With seven days left we rebuilt around HealthKit. I split the work by who already knew each part best, so the changes wouldn’t collide.' },
              { lead: 'Team mood', text: 'When we saw the blocker the team’s mood dropped. I suggested a short break, then we came back and talked through what was still possible.' },
              { lead: 'Quality', text: 'I followed progress by testing the app as each piece landed, and checked each build and fixed conflicts up to the night of the upload.' }
            ] },
            { title: 'Discovery', text: 'We interviewed 5 pregnant women, 2 midwives and 1 OB-GYN about what pregnancy is like day to day and where an app could actually help.' },
            { title: 'Key decisions', points: [
              { lead: 'Pregnancy', text: 'An earlier health case I proposed didn’t fit the machine learning focus the team wanted for this challenge. Pregnancy did.' },
              { lead: 'No skincare checker', text: 'Mothers trusted experience over an app for skincare and makeup, and a wrong answer there would be risky.' },
              { lead: 'No 1,000-day activity plan', text: 'It didn’t answer the problem we had found.' },
              { lead: 'HealthKit', text: 'We looked for technology that still fit the topic, and HealthKit let SARAS follow the mother’s condition without waiting for a recording. It also gave the app richer data.' },
              { lead: 'Hands-free', text: 'Siri lets a busy mother use SARAS without picking up the phone.' }
            ] },
            { title: 'Outcome', points: [
              { text: 'Released on the App Store after 40 working days.' },
              { text: 'About 50 visitors came to our showcase booth, and we collected their feedback.' },
              { text: 'Tested as a concept and with mothers who had already given birth, not yet by someone using it through a pregnancy. If you or someone you know is pregnant, I’d love to hear how it goes.' }
            ] },
            { title: 'What I learned', text: 'Come back to the goal when plans change, and look after the team’s mood so we can still deliver on time.' }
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
          release: {
            href: 'https://testflight.apple.com/join/jVG67Nu5',
            label: 'Try on TestFlight'
          },
          facts: [
            { label: 'Role', value: 'Game Director & Producer' },
            { label: 'Timeline', value: '7 days, game jam' },
            { label: 'Team', value: '6: 2 artists, 3 programmers, 1 game director' },
            { label: 'Result', value: '15th overall of 41 submissions' }
          ],
          sections: [
            { title: 'The brief', text: 'Very Disco Game Jam, the last game jam of the year at Apple Developer Academy. The theme was Compact, which we read as bringing disconnected things closer. None of us were gamers, so the goal was a game we could keep building later.' },
            { title: 'My role', points: [
              { lead: 'Game direction', text: 'I directed the screens, where players go after onboarding, the game flow and the gameplay ideas.' },
              { lead: 'Story', text: 'I set the quarter-life crisis direction for the three chapters and decided with the team how complex each one should be.' },
              { lead: 'Level design', text: 'I pushed for flowers with five or six petals, so each chapter had room to define its obstacles.' },
              { lead: 'Timeline', text: 'I set the timeline for the seven days.' },
              { lead: 'Release', text: 'I prepared TestFlight and wrote most of the itch.io page, shaped together with the team.' }
            ] },
            { title: 'How I ran delivery', points: [
              { lead: 'Daily checkpoints', text: 'We were never in one place and half the team was on leave, so we held a checkpoint every day and worked together on Discord.' },
              { lead: 'Follow-up', text: 'I asked about progress often instead of waiting to hear.' },
              { lead: 'Priorities', text: 'I chose what we could still reach within the seven days. Nothing had to be cut.' },
              { lead: 'Playtests', text: 'We playtested with friends. At first we only explained the rules and let them figure it out, but they stayed confused, so we added a tutorial for new players.' }
            ] },
            { title: 'Inspiration', text: 'A teammate who likes thinking games was playing Monument Valley, where you find the way out by changing perspective. I wanted that feeling in our game.' },
            { title: 'Key decisions', points: [
              { lead: '2D, not 3D', text: 'The inspiration was 3D and we had seven days, so I kept it 2D and looked for obstacles that work in 2D: blocks of platforms that connect.' },
              { lead: 'Three chapters', text: 'Self, home and connection, each a step in a quarter-life crisis.' },
              { lead: 'Five or six petals', text: 'Enough collectables per flower for each chapter to build its own obstacles.' },
              { lead: 'A teaser', text: 'We wanted to keep going after the jam, so I put a glimpse of the next obstacle in the last level of the final chapter.' }
            ] },
            { title: 'Outcome', points: [
              { text: 'Three playable chapters in seven days.' },
              { text: '15th overall out of 41 submissions.' },
              { text: 'Raters liked the mood and the storytelling, and one called it “a very good and complete game”.' },
              { text: 'Others found the controls awkward and sometimes unresponsive, which is the first thing I would fix.' }
            ] },
            { title: 'What I learned', text: 'We started with nothing to lose, and ideas kept coming in those Discord sessions until we wanted to see it through. Running a remote team taught me to ask about progress early.' }
          ]
        },
        {
          name: 'RelaOne',
          tagline: 'Volunteering picked around your schedule and interests',
          category: 'iOS · Volunteering',
          role: 'Project Lead & iOS Developer',
          image: { src: '/projects/relaone-pilihan.jpeg', alt: 'RelaOne recommended activities screen', width: 1206, height: 2622 },
          screens: [
            { src: '/projects/relaone-pilihan.jpeg', alt: 'Recommended volunteering activities in RelaOne', width: 1206, height: 2622 },
            { src: '/projects/relaone-jelajah.jpeg', alt: 'Browse volunteering opportunities in RelaOne', width: 1206, height: 2622 },
            { src: '/projects/relaone-detail.jpeg', alt: 'Activity details and registration in RelaOne', width: 1206, height: 2622 }
          ],
          tools: ['EventKit', 'SwiftUI', 'Miro', 'Sketch'],
          purpose: 'An iOS app that recommends volunteering opportunities based on a person’s schedule and interests.',
          release: {
            href: 'https://testflight.apple.com/join/gRmeSvpR',
            label: 'Try on TestFlight',
            demoNote: 'Demo uses dummy data.'
          },
          facts: [
            { label: 'Role', value: 'Project Lead & iOS Developer' },
            { label: 'Timeline', value: '40 days' },
            { label: 'Team', value: '6: 2 designers, 4 developers' },
            { label: 'Result', value: 'Beta on TestFlight' }
          ],
          sections: [
            { title: 'Problem', text: 'The idea started with something I kept seeing myself: children selling on the street when they should have been at school. The organisations that work with them already have regular volunteers, yet some activities get too many and others too few.' },
            { title: 'My role', points: [
              { lead: 'The idea', text: 'I brought the problem to the team, and they agreed to take it on.' },
              { lead: 'Timeline', text: 'I set the timeline, with a date for each stage.' },
              { lead: 'Research', text: 'I contacted the organisations, scheduled the interviews and connected each source with an interviewer. When I wasn’t interviewing, I observed and asked the follow-up questions that had been missed.' },
              { lead: 'iOS', text: 'I built the calendar integration with EventKit that finds a volunteer’s free time, added reminders and everything connected to them, and set up CI/CD.' }
            ] },
            { title: 'How I ran delivery', points: [
              { lead: 'Dates', text: 'Each stage, from research to TestFlight, had a date it had to be done by.' },
              { lead: 'Interviews', text: 'Interviewers rotated across the team, so I kept the schedule and was the link between sources and interviewers.' },
              { lead: 'Choosing an idea', text: 'We scored three ideas by how close they were to volunteers and whether they solved what we heard, then tested the concept with about five volunteers.' }
            ] },
            { title: 'Discovery', text: 'Asking parents directly felt too sensitive, so we went through the organisations instead. We interviewed Generation Girl, Pelita Sudut Kota, Human Initiative and Manggarai Ceria, plus about five volunteers.' },
            { title: 'Key decisions', points: [
              { lead: 'Shortages', text: 'We chose the activities that get too few volunteers.' },
              { lead: 'Not a feedback app', text: 'Volunteers return to activities where they felt comfortable, but a feedback app didn’t answer the shortage.' },
              { lead: 'Not applicant screening', text: 'One community received around 200 registrations for a space far too small and couldn’t screen them. A mentor suggested CV screening, but we judged it didn’t answer the shortage we had found.' },
              { lead: 'Reminders and location', text: 'Testing with volunteers showed they needed reminders and the activity’s location, so we added both.' },
              { lead: 'Free time first', text: 'RelaOne recommends activities only for times that are free in your calendar, and weighs how you like to take part and what you want to contribute: concepts, visual design, communication or teaching.' }
            ] },
            { title: 'Outcome', points: [
              { text: 'From the first interviews to a TestFlight build in 40 days.' },
              { text: 'Testers responded well to the core idea: recommendations only land on time that is already free.' },
              { text: 'The demo runs on dummy data, and its effect on volunteer shortages hasn’t been measured.' }
            ] },
            { title: 'What I learned', text: 'One pain point can have several fitting solutions, and the choice has to come back to the problem the research found.' }
          ]
        }
      ];
