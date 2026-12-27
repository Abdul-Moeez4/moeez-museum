/** Small talk between two people; lines alternate. Facts match the exhibits. */
export const CHATS: Record<string, string[][]> = {
  Reception: [
    [
      'Have you taken the tour?',
      'Not yet. The guide looks friendly.',
      'Worth it. Start with Projects.',
    ],
    ['That sculpture keeps spinning.', 'Like a good log pipeline: it never stops.'],
  ],
  Projects: [
    [
      'Did you read about J.A.T Wallet?',
      '57 automated security tests!',
      'I would still try to break it.',
      'That is the spirit.',
    ],
    [
      'AuditX reads network configs for you.',
      'And checks them against CIS?',
      'Yes, and DISA STIG and ISO 27001.',
    ],
    ['A detection lab in three virtual machines.', 'My laptop is scared already.'],
  ],
  Experience: [
    [
      'SOC, telecom, research, writing, teaching.',
      'That is a lot of hats.',
      'All of them security shaped.',
    ],
    [
      'The Wazuh and n8n pipeline caught my eye.',
      'Less clicking, faster response.',
      'My favourite kind of automation.',
    ],
  ],
  Writing: [
    ['BRabbit. Is that about a rabbit?', 'Sadly, it is about ransomware.', 'Far less cuddly.'],
    ['Browsers remember a lot.', 'Please do not examine mine.'],
  ],
  Certificates: [
    ['ISO 27001, AWS, Cisco...', 'The wall is filling up.'],
    ['A BS and then an MS in Cyber Security.', 'No sign of stopping, then.'],
  ],
  'Technical Lab': [['Do these servers do anything?', 'They blink very professionally.']],
  'FAST Campus': [
    ['That dome is hard to miss.', 'Best landmark for finding your way.'],
    ['Heading to the museum?', 'Following the timeline there.', 'Walk it in order: 2022 first.'],
  ],
  Outside: [['Nice arch.', 'Wait until you see it at night.']],
};
