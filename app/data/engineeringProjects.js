export const engineeringProjects = [
  {
    title: 'Octomobile Portal',
    tagline: 'Approval portal behind CIMB Niaga’s Octomobile',
    context: 'CIMB Niaga · Banking operations',
    role: 'Frontend Developer · Backend support',
    summary: 'An internal control center and approval portal for operational requests and customer-facing features in Octomobile mobile banking.',
    contribution: 'Enhanced credit-card promotion management, configured card offerings, and built reporting and history views that trace requests through their workflows. I worked through requirements with QA and business analysts.',
    stack: ['Vue.js', 'Quasar', 'Spring Boot', 'Oracle DB'],
    access: 'Internal project',
    images: [{ src: '/octomobile-promotion.png', alt: 'Octomobile Portal promotion management screen', width: 1325, height: 631 }]
  },
  {
    title: 'SALMA',
    tagline: 'Material stock and distribution for Telkom projects',
    context: 'Telkomsigma · Logistics analytics',
    role: 'Fullstack Developer',
    summary: 'Analysis System and Material Report, a web application for monitoring material stock and distribution across Telkom project operations.',
    contribution: 'Created management menus and worked across the product stack to support logistics monitoring, analysis, and operational reporting. I worked through requirements with QA and business analysts.',
    stack: ['Vue.js', 'Laravel', 'REST API'],
    access: 'Internal project',
    images: [{ src: '/salma-home.png', alt: 'SALMA material monitoring home screen', width: 1325, height: 631 }]
  },
  {
    title: 'iHLD',
    tagline: 'Planning and order workflows at Telkomsigma',
    context: 'Telkomsigma · Enterprise platform',
    role: 'Fullstack Developer',
    summary: 'An internal platform supporting planning and order workflows, with dashboards, operational modules, and process improvements.',
    contribution: 'Built dashboards and modules, reshaped order flows, mapped household data, integrated external APIs, and resolved production issues. I worked through requirements with QA and business analysts.',
    stack: ['Laravel', 'MySQL', 'PostgreSQL', 'REST API'],
    access: 'Internal project',
    images: [
      { src: '/ihld-dashboard.jpeg', alt: 'iHLD dashboard screen', width: 1600, height: 911 },
      { src: '/ihld-order.jpeg', alt: 'iHLD order workflow screen', width: 1600, height: 911 },
      { src: '/ihld-planning.jpeg', alt: 'iHLD planning screen', width: 1600, height: 910 }
    ]
  },
  {
    title: 'FitChick',
    tagline: 'Walks that earn game-like rewards',
    context: 'iOS · Walking companion',
    role: 'iOS Developer · Rewards & HealthKit',
    summary: 'A walking companion that connects movement with game-like rewards and collectable progress.',
    contribution: 'Worked on the rewards experience and HealthKit integration, connecting walking activity with in-app progress and motivation.',
    stack: ['Swift', 'SwiftUI', 'HealthKit', 'TestFlight'],
    access: 'TestFlight',
    link: 'https://testflight.apple.com/join/esSGgQVj',
    images: [
      { src: '/fitchick-collect.jpeg', alt: 'FitChick collection screen', width: 588, height: 1280 },
      { src: '/projects/fitchick-home.png', alt: 'FitChick home: the chick companion above daily step goals with coins to collect', width: 1206, height: 2622 },
      { src: '/projects/fitchick-reward.png', alt: 'FitChick reward chest, opened with coins earned from walking', width: 1206, height: 2622 }
    ]
  }
];
