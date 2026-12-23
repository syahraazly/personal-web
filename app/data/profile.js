// Used for the live age counter in the hero (local midnight on this date).
export const birthDate = { year: 2004, month: 7, day: 4 };

export const careerLinks = {
  cv: 'https://docs.google.com/document/d/16WBpCsVoZVqSMnmklAZt-2oucue9eCLWnCKEJkc1CSg/edit?tab=t.0',
  portfolio: 'https://drive.google.com/drive/folders/1Rd8fd2ZxVLA3ZBrl6SVT6f6cs-qPhCqS?usp=sharing'
};

// Buttons in the Connect row. A link without an href (Instagram until the handle is set) is hidden.
export const connectLinks = [
  { label: 'CV', icon: 'mdi-file-document-outline', href: careerLinks.cv },
  { label: 'Email', icon: 'mdi-email-outline', href: 'mailto:syahraazly@gmail.com' },
  { label: 'LinkedIn', icon: 'mdi-linkedin', href: 'https://www.linkedin.com/in/syahraazly' },
  { label: 'GitHub', icon: 'mdi-github', href: 'https://github.com/syahraazly' },
  { label: 'Instagram', icon: 'mdi-instagram', href: 'https://www.instagram.com/syahraazly/' }
];
