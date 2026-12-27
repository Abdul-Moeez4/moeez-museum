/** Who is in the museum and what they say. Portfolio facts come from the owner's brief only. */
export interface DialogueNode {
  text: string;
  choices: { label: string; next: string | null; action?: 'tour' }[];
}

export interface Look {
  shirt: string;
  trousers: string;
  hair: string;
  skin: string;
  /** Collar, tie or lanyard colour. */
  accent: string;
  outfit: 'casual' | 'suit' | 'uniform' | 'staff';
  hairStyle: 'short' | 'long' | 'bun';
  sleeves?: 'short';
  hat?: string;
  glasses?: boolean;
  beard?: boolean;
}

export interface Character {
  id: string;
  name: string;
  look: Look;
  /** Where they start. */
  home: [number, number];
  /** Places they walk between, in order. Empty for people who stay put. */
  stops: [number, number][];
  /** Direction faced when standing, in radians; 0 faces south. */
  facing: number;
  /** Can be talked to across a desk. */
  behindDesk?: boolean;
  /** Hidden on the Low graphics setting. */
  extra?: boolean;
  dialogue: Record<string, DialogueNode>;
}

const bye = { label: 'Goodbye', next: null };
const back = { label: 'Ask something else', next: 'start' };

/** A question, its answer, and any follow-up questions. */
type Topic = [question: string, answer: string, followUps?: Topic[]];

function talk(greeting: string, topics: Topic[]): Record<string, DialogueNode> {
  const nodes: Record<string, DialogueNode> = {};
  const add = (id: string, text: string, followUps: Topic[], isStart = false) => {
    const choices: DialogueNode['choices'] = followUps.map(([label], i) => ({
      label,
      next: `${id}.${i}`,
    }));
    if (!isStart) choices.push(back);
    choices.push(bye);
    nodes[id] = { text, choices };
    followUps.forEach(([, answer, more], i) => add(`${id}.${i}`, answer, more ?? []));
  };
  add('start', greeting, topics, true);
  return nodes;
}

function withTour(nodes: Record<string, DialogueNode>): Record<string, DialogueNode> {
  nodes.start!.choices.unshift({ label: 'Take me on a tour', next: null, action: 'tour' });
  return nodes;
}

const visitor = (
  id: string,
  look: Look,
  stops: [number, number][],
  greeting: string,
): Character => ({
  id,
  name: 'Visitor',
  look,
  home: stops[0]!,
  stops: [...stops.slice(1), stops[0]!],
  facing: 0,
  extra: true,
  dialogue: talk(greeting, [
    ['Where are you headed?', 'Just wandering from room to room.'],
    [
      'Seen anything good?',
      'The wallet with 57 security tests. I counted twice.',
      [['Anything else?', 'The DDoS analyzer. Millions of packets is a lot of packets.']],
    ],
  ]),
});

export const CHARACTERS: readonly Character[] = [
  {
    id: 'guide',
    name: 'Museum Guide',
    look: {
      shirt: '#1b2a4a',
      trousers: '#232733',
      hair: '#2a1b12',
      skin: '#c68e6a',
      accent: '#d4a94e',
      outfit: 'staff',
      hairStyle: 'short',
      beard: true,
    },
    home: [2.4, -3.2],
    stops: [],
    facing: 0,
    dialogue: withTour(
      talk('Welcome to the Moeez Museum! I can walk you round, or point you the right way.', [
        [
          'Who is Moeez?',
          'A cyber security graduate from FAST NUCES, now doing an MS there. He likes defending things and then writing down how.',
          [
            [
              'What does he enjoy?',
              'Judging by these walls: security operations, network security and clear technical writing.',
            ],
            [
              'How can I reach him?',
              'LinkedIn or Medium. Open any exhibit and the links are at the bottom.',
            ],
          ],
        ],
        [
          'What should I see first?',
          'AuditX and J.A.T Wallet, in Projects to the west.',
          [
            [
              'Why those two?',
              'One audits networks against real standards. The other is a wallet backed by 57 automated security tests.',
            ],
            [
              'And after that?',
              'Experience, to the east. The SOC work at ITSOLERA is a good story.',
            ],
          ],
        ],
        [
          'How do the exhibits work?',
          'Stand in front of a picture and press E. The full story opens up.',
        ],
      ]),
    ),
  },
  {
    id: 'guard-door',
    name: 'Security Guard',
    look: {
      shirt: '#2c3440',
      trousers: '#171a20',
      hair: '#111111',
      skin: '#9c6b4b',
      accent: '#111318',
      outfit: 'uniform',
      hairStyle: 'short',
      hat: '#141821',
    },
    home: [3.5, 3.9],
    stops: [],
    facing: 0,
    dialogue: talk('Good day. The entrance is open, head right in.', [
      [
        'Any rules?',
        'Walk anywhere you like. Shift if you are in a hurry.',
        [
          [
            'Can I touch the exhibits?',
            'Look, read and press E. That is all the touching they need.',
          ],
        ],
      ],
      ['Quiet shift?', 'So far. In a security museum I expect someone to test me.'],
    ]),
  },
  {
    id: 'guard-hall',
    name: 'Security Guard',
    look: {
      shirt: '#2c3440',
      trousers: '#171a20',
      hair: '#3a2a1c',
      skin: '#e0ac85',
      accent: '#111318',
      outfit: 'uniform',
      hairStyle: 'short',
      hat: '#141821',
      beard: true,
    },
    home: [6.2, -11],
    stops: [],
    facing: -Math.PI / 2,
    dialogue: talk('All quiet in here.', [
      [
        'What do you guard?',
        'Mostly the frames. Partly the spinning sculpture.',
        [['Is that sculpture valuable?', 'It has never been stolen, so my record is perfect.']],
      ],
      ["What's in the far room?", 'The Technical Lab, past Writing and Certificates.'],
    ]),
  },
  {
    id: 'recruiter',
    name: 'Recruiter',
    look: {
      shirt: '#4a2330',
      trousers: '#2a2a32',
      hair: '#4a2f1d',
      skin: '#d9a47e',
      accent: '#b89b5e',
      outfit: 'suit',
      hairStyle: 'bun',
      glasses: true,
    },
    home: [15, -10.8],
    stops: [
      [20.5, -11],
      [19, -3],
      [13, -18],
      [15, -10.8],
    ],
    facing: Math.PI,
    dialogue: talk("I'm looking through the experience on these walls.", [
      [
        'What stands out?',
        'Hands-on security operations: Wazuh monitoring, alert triage and malware investigations at ITSOLERA.',
        [
          [
            'Anything with automation?',
            'Yes, a pipeline joining Wazuh to n8n so that manual triage steps go away.',
          ],
          [
            'Anything with development?',
            'At Telenor Shared Services he built an access-approval system with Angular and Spring Boot.',
          ],
        ],
      ],
      [
        'Can he explain his work?',
        'He writes on Medium, wrote awareness content for National CERT, and is a teaching assistant.',
      ],
      ['How would I contact him?', 'LinkedIn. You will find the link under any exhibit.'],
    ]),
  },
  {
    id: 'student',
    name: 'Student',
    look: {
      shirt: '#2f7f86',
      trousers: '#3b4a6b',
      hair: '#171210',
      skin: '#b87f5b',
      accent: '#f2eadb',
      outfit: 'casual',
      hairStyle: 'short',
      sleeves: 'short',
      glasses: true,
    },
    home: [-10.5, -18.6],
    stops: [
      [-13, -20.3],
      [-3, -30],
      [-10.5, -18.6],
    ],
    facing: -0.6,
    dialogue: talk("Hi! I'm reading up on the write-ups.", [
      [
        'Which should I start with?',
        'SOC Chronicles, if you are new. It goes from installing Wazuh to incident response planning.',
        [
          [
            'And if I want a puzzle?',
            'The Blue Team Labs: BlackEnergy, Reveal, BRabbit and The Crime.',
          ],
          ['What about forensics?', 'The Windows Forensics series digs into browser artifacts.'],
        ],
      ],
      ['Studying here too?', 'Just visiting. Though an MS in Cyber Security does sound tempting.'],
    ]),
  },
  {
    id: 'visitor-projects',
    name: 'Visitor',
    look: {
      shirt: '#c08a3e',
      trousers: '#4b443c',
      hair: '#6b4a2b',
      skin: '#e3b592',
      accent: '#7a5424',
      outfit: 'casual',
      hairStyle: 'long',
    },
    home: [-23.5, -10.5],
    stops: [
      [-14.5, -11.5],
      [-11, -3],
      [-3, -10],
      [-23, -3],
    ],
    facing: 0,
    dialogue: talk('I am doing a slow lap of the projects.', [
      [
        'Which one do you like?',
        'AuditX. A network that gets audited automatically? Yes please.',
        [
          [
            'How does it help?',
            'You can ask it questions, get fix suggestions and see which risks matter first.',
          ],
        ],
      ],
    ]),
  },
  {
    id: 'visitor-certificates',
    name: 'Visitor',
    look: {
      shirt: '#59724a',
      trousers: '#2f3138',
      hair: '#8a8580',
      skin: '#a9744f',
      accent: '#3d5032',
      outfit: 'casual',
      hairStyle: 'short',
      beard: true,
    },
    home: [3, -17],
    stops: [
      [13, -23.5],
      [13.5, -3.5],
      [3, -10],
      [8, -23.5],
    ],
    facing: 0,
    dialogue: talk('Lots on these certificate cards.', [
      [
        'What is up there?',
        'ISO 27001, Cisco networking, AWS Academy, forensics training and more.',
      ],
    ]),
  },
  {
    id: 'desk',
    name: 'Information Desk',
    look: {
      shirt: '#274a57',
      trousers: '#232733',
      hair: '#1c1210',
      skin: '#d2996f',
      accent: '#48c6d9',
      outfit: 'staff',
      hairStyle: 'long',
      glasses: true,
    },
    home: [-5, -4.5],
    stops: [],
    facing: 0,
    behindDesk: true,
    dialogue: talk('Hello, this is the information desk. What do you need?', [
      [
        'How do I get a tour?',
        'Talk to the Museum Guide, just across the hall, and choose "Take me on a tour".',
      ],
      [
        'Where is everything?',
        'West for Projects, east for Experience. Writing and Certificates are ahead, then the Technical Lab.',
        [['Where are the degrees?', 'In Certificates, on the Education card.']],
      ],
      ['How do I read an exhibit?', 'Walk up to it, look at it and press E.'],
      ['Is there a map?', 'Top right of your screen. Press M, or tap it, to make it bigger.'],
    ]),
  },
  visitor(
    'visitor-a',
    {
      shirt: '#8a3b46',
      trousers: '#2b2f3d',
      hair: '#20140f',
      skin: '#c98f68',
      accent: '#e8d8c0',
      outfit: 'casual',
      hairStyle: 'long',
      sleeves: 'short',
    },
    [
      [-4, -11],
      [-6, -22],
      [-4, -33],
      [5, -22],
    ],
    'Lovely building, isn’t it?',
  ),
  visitor(
    'visitor-b',
    {
      shirt: '#44516e',
      trousers: '#5a5146',
      hair: '#b7905a',
      skin: '#ecc4a4',
      accent: '#c9d3e8',
      outfit: 'casual',
      hairStyle: 'short',
      glasses: true,
    },
    [
      [20, -5],
      [12, -20],
      [4, -30],
      [4, -5],
    ],
    'I started with Experience. Lots of rooms to see.',
  ),
  visitor(
    'visitor-c',
    {
      shirt: '#6d5a86',
      trousers: '#26262c',
      hair: '#3b2416',
      skin: '#8d5f43',
      accent: '#e6d7f2',
      outfit: 'casual',
      hairStyle: 'bun',
    },
    [
      [-20, -11],
      [-12, -17],
      [-3, -12],
      [-10, -3],
    ],
    'I like the arches.',
  ),
  {
    id: 'pair-a',
    name: 'Cyber Student',
    look: {
      shirt: '#a3552f',
      trousers: '#2b3550',
      hair: '#120d0b',
      skin: '#c99470',
      accent: '#f2eadb',
      outfit: 'casual',
      hairStyle: 'long',
    },
    home: [-18.6, -5],
    stops: [],
    facing: Math.PI / 2,
    dialogue: talk('We are comparing notes on these projects.', [
      [
        'What is your favourite?',
        'The detection lab. Wazuh and pfSense in three virtual machines.',
      ],
    ]),
  },
  {
    id: 'pair-b',
    name: 'Developer',
    look: {
      shirt: '#33594f',
      trousers: '#3a3a40',
      hair: '#2a1a10',
      skin: '#e2b290',
      accent: '#b9d8cd',
      outfit: 'casual',
      hairStyle: 'short',
      glasses: true,
    },
    home: [-17, -5],
    stops: [],
    facing: -Math.PI / 2,
    dialogue: talk('I build things. My friend breaks them.', [
      [
        'What would you study here?',
        'Row-level locking in the wallet. Race conditions are sneaky.',
      ],
    ]),
  },
  {
    id: 'pair-c',
    name: 'Visitor',
    look: {
      shirt: '#7a6a2f',
      trousers: '#2d2d33',
      hair: '#4b2e1c',
      skin: '#a8724f',
      accent: '#efe2b0',
      outfit: 'casual',
      hairStyle: 'bun',
    },
    home: [17.2, -4.8],
    stops: [],
    facing: Math.PI / 2,
    extra: true,
    dialogue: talk('So much experience to read.', [
      ['Where did it start?', 'With ProtectLab in 2024, going by the dates.'],
    ]),
  },
  {
    id: 'pair-d',
    name: 'Analyst',
    look: {
      shirt: '#2f3f63',
      trousers: '#24262e',
      hair: '#151515',
      skin: '#d6a27c',
      accent: '#8fa8d8',
      outfit: 'suit',
      hairStyle: 'short',
      beard: true,
    },
    home: [18.8, -4.8],
    stops: [],
    facing: -Math.PI / 2,
    extra: true,
    dialogue: talk('I am reading about the SOC work.', [
      ['What is triage?', 'Sorting alerts by severity, so the real threats get attention first.'],
    ]),
  },
  {
    id: 'campus-a',
    name: 'Student',
    look: {
      shirt: '#2f6b4f',
      trousers: '#2b2f3c',
      hair: '#231a16',
      skin: '#c68e6a',
      accent: '#d4a94e',
      outfit: 'casual',
      hairStyle: 'short',
    },
    home: [-2.6, 51.8],
    stops: [],
    facing: 1.57,
    extra: true,
    dialogue: talk('Welcome to campus!', [
      [
        'What did Moeez study here?',
        'Cyber security: a BS from 2022 to 2026, and an MS since 2026.',
      ],
      ['Where is the museum?', 'Follow the timeline path north. It ends at the arch.'],
    ]),
  },
  {
    id: 'campus-b',
    name: 'Student',
    look: {
      shirt: '#a83b46',
      trousers: '#2b2f3c',
      hair: '#1c120c',
      skin: '#d9a47c',
      accent: '#d4a94e',
      outfit: 'casual',
      hairStyle: 'long',
    },
    home: [-1.2, 51.8],
    stops: [],
    facing: -1.57,
    extra: true,
    dialogue: talk('Nice day for the lawn.', [
      [
        'What did Moeez study here?',
        'Cyber security: a BS from 2022 to 2026, and an MS since 2026.',
      ],
      ['Where is the museum?', 'Follow the timeline path north. It ends at the arch.'],
    ]),
  },
];
