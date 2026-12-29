/**
 * Legal pages, transcribed verbatim from the official /privacy and /terms
 * (last updated April 10, 2026). Changes to legal wording need the
 * company's approval; see PROJECT_NOTES.md for an open question about the
 * contact form's email provider.
 */

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "contact" };

/** The company's own address block, the same on both pages, in the official wording. */
export const legalContact = [
  { label: "Email", value: "hello@codenicelystudio.com", href: "mailto:hello@codenicelystudio.com" },
  { label: "Phone", value: "+91 6263971724", href: "tel:+916263971724" },
  { label: "Address", value: "CodeNicely Office, 2nd Floor, 106/3, Avanti Vihar Rd, Geetanjali Nagar, Sector - 3, Shankar Nagar, Raipur, Chhattisgarh 492004, India" },
];

export type LegalSection = { title: string; blocks: LegalBlock[] };
export type LegalDoc = { title: string; updated: string; sections: LegalSection[] };

export const privacy: LegalDoc = {
  title: "Privacy Policy",
  updated: "April 10, 2026",
  sections: [
    {
      title: "1. Introduction",
      blocks: [
        {
          type: "p",
          text: 'CodeNicely Technologies ("CodeNicely," "we," "us," or "our") respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and safeguard your information when you visit our website at codenicelystudio.com (formerly codenicely.in) or engage with our services.',
        },
      ],
    },
    {
      title: "2. Information We Collect",
      blocks: [
        { type: "h3", text: "Information you provide" },
        {
          type: "ul",
          items: [
            "Name, email address, phone number, and company name when you fill out our contact form",
            "Project details and requirements you share with us",
            "Communication records when you correspond with us via email or phone",
          ],
        },
        { type: "h3", text: "Information collected automatically" },
        {
          type: "ul",
          items: [
            "Browser type, device information, and operating system",
            "IP address and approximate geographic location",
            "Pages visited, time spent on pages, and referral sources",
            "Cookies and similar tracking technologies (see Section 5)",
          ],
        },
      ],
    },
    {
      title: "3. How We Use Your Information",
      blocks: [
        {
          type: "ul",
          items: [
            "To respond to your inquiries and provide our services",
            "To send project updates and relevant communications",
            "To improve our website and services",
            "To analyze website usage and optimize user experience",
            "To comply with legal obligations",
          ],
        },
      ],
    },
    {
      title: "4. Third-Party Services",
      blocks: [
        { type: "p", text: "We use the following third-party services that may collect data:" },
        { type: "ul", items: [
            "Google Analytics — for website traffic analysis and conversion tracking",
            "Cal.com — for scheduling discovery calls",
            "Google Fonts — for typography (Inter and Fraunces font families)",
          ] },
        {
          type: "p",
          text: "Each third-party service operates under its own privacy policy. We encourage you to review their policies.",
        },
      ],
    },
    {
      title: "5. Cookies",
      blocks: [
        {
          type: "p",
          text: "Our website uses cookies to enhance your browsing experience and analyze website traffic. You can control cookie preferences through your browser settings. Disabling cookies may affect some website functionality.",
        },
      ],
    },
    {
      title: "6. Data Retention",
      blocks: [
        {
          type: "p",
          text: "We retain your personal data only for as long as necessary to fulfill the purposes described in this policy, unless a longer retention period is required by law. Contact form submissions are retained for the duration of our business relationship and a reasonable period thereafter.",
        },
      ],
    },
    {
      title: "7. Your Rights",
      blocks: [
        { type: "p", text: "Depending on your jurisdiction, you may have the following rights regarding your personal data:" },
        { type: "ul", items: [
            "Access — Request a copy of the personal data we hold about you",
            "Correction — Request correction of inaccurate or incomplete data",
            "Deletion — Request deletion of your personal data",
            "Portability — Request transfer of your data in a machine-readable format",
            "Objection — Object to processing of your personal data",
          ] },
        {
          type: "p",
          text: "For GDPR (EU/EEA residents) and CCPA (California residents) requests, please contact us using the details below. We will respond within 30 days.",
        },
      ],
    },
    {
      title: "8. Data Security",
      blocks: [
        {
          type: "p",
          text: "We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet is 100% secure.",
        },
      ],
    },
    {
      title: "9. Children’s Privacy",
      blocks: [
        {
          type: "p",
          text: "Our services are not directed to individuals under the age of 18. We do not knowingly collect personal data from children.",
        },
      ],
    },
    {
      title: "10. Changes to This Policy",
      blocks: [
        {
          type: "p",
          text: "We may update this privacy policy from time to time. Changes will be posted on this page with an updated revision date. We encourage you to review this policy periodically.",
        },
      ],
    },
    {
      title: "11. Contact Us",
      blocks: [
        {
          type: "p",
          text: "If you have any questions about this privacy policy or wish to exercise your rights, please contact us:",
        },
        { type: "contact" },
      ],
    },
  ],
};

export const terms: LegalDoc = {
  title: "Terms of Service",
  updated: "April 10, 2026",
  sections: [
    {
      title: "1. Agreement to Terms",
      blocks: [
        {
          type: "p",
          text: 'By accessing or using the CodeNicely website (codenicelystudio.com) and services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website or services. "CodeNicely" refers to CodeNicely Technologies, a company registered in India.',
        },
      ],
    },
    {
      title: "2. Services",
      blocks: [
        {
          type: "p",
          text: "CodeNicely provides software development services including but not limited to: web application development, mobile application development, AI/ML integration, MVP development, and enterprise digital transformation. Specific project terms, deliverables, timelines, and pricing are governed by individual service agreements executed between CodeNicely and the client.",
        },
      ],
    },
    {
      title: "3. Intellectual Property",
      blocks: [
        {
          type: "p",
          text: "All content on the CodeNicely website, including but not limited to text, graphics, logos, images, and software, is the property of CodeNicely Technologies and is protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works from this content without our written permission.",
        },
        {
          type: "p",
          text: "Intellectual property rights for client projects are governed by the individual service agreement between CodeNicely and the client.",
        },
      ],
    },
    {
      title: "4. Use of Website",
      blocks: [
        { type: "p", text: "You agree to use our website only for lawful purposes and in a way that does not:" },
        {
          type: "ul",
          items: [
            "Infringe the rights of, or restrict or inhibit the use of this website by any third party",
            "Attempt to gain unauthorized access to any part of the website or its systems",
            "Introduce any viruses, malware, or harmful code",
            "Scrape, crawl, or collect data from the website without permission",
          ],
        },
      ],
    },
    {
      title: "5. Confidentiality",
      blocks: [
        {
          type: "p",
          text: "Any information shared between CodeNicely and prospective or existing clients during discussions, proposals, or engagements is treated as confidential. Specific confidentiality obligations are outlined in individual service agreements and non-disclosure agreements where applicable.",
        },
      ],
    },
    {
      title: "6. Disclaimer of Warranties",
      blocks: [
        {
          type: "p",
          text: 'The website and its content are provided "as is" without warranties of any kind, either express or implied. CodeNicely does not warrant that the website will be uninterrupted, error-free, or free of harmful components. While we strive to keep information on the website accurate and current, we make no guarantees regarding completeness or accuracy.',
        },
      ],
    },
    {
      title: "7. Limitation of Liability",
      blocks: [
        {
          type: "p",
          text: "To the maximum extent permitted by applicable law, CodeNicely shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to your use of the website or services. Our total liability for any claim arising from the use of the website shall not exceed the amount you paid to CodeNicely for services in the preceding 12 months.",
        },
      ],
    },
    {
      title: "8. Third-Party Links",
      blocks: [
        {
          type: "p",
          text: "Our website may contain links to third-party websites or services that are not owned or controlled by CodeNicely. We are not responsible for the content, privacy policies, or practices of any third-party websites.",
        },
      ],
    },
    {
      title: "9. Governing Law",
      blocks: [
        {
          type: "p",
          text: "These terms shall be governed by and construed in accordance with the laws of India. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts in Raipur, Chhattisgarh, India.",
        },
      ],
    },
    {
      title: "10. Changes to Terms",
      blocks: [
        {
          type: "p",
          text: "We reserve the right to modify these terms at any time. Changes will be posted on this page with an updated revision date. Your continued use of the website after any changes constitutes acceptance of the updated terms.",
        },
      ],
    },
    {
      title: "11. Contact",
      blocks: [{ type: "p", text: "For any questions about these Terms of Service, please contact us:" }, { type: "contact" }],
    },
  ],
};
