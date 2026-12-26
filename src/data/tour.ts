export interface TourStop {
  x: number;
  z: number;
  /** Said one bubble at a time. The last line invites the visitor to look around. */
  say: string[];
  /** Shown if the visitor wanders off while looking around. */
  waiting: string;
}

/** The guided tour, in walking order. Portfolio facts come from the owner's CV and LinkedIn. */
export const TOUR: readonly TourStop[] = [
  {
    x: 0,
    z: -5.5,
    say: [
      "Hi, I'm your guide! This museum tells the story of Abdul Moeez Siddiqui, who studies and practises cyber security.",
      'Projects are west, Experience is east, and Writing, Certificates and the Lab are further back.',
      'Have a quick look at Reception. When you are ready, we will start with the projects.',
    ],
    waiting: "No rush. Press N when you'd like to see the projects.",
  },
  {
    x: -11,
    z: -7,
    say: [
      'These are the projects: things he built to learn by doing.',
      'AuditX is a good one to start with. Network devices have long settings files, and one wrong line can open a door. AuditX reads them and checks them against security standards.',
      'Then there is J.A.T Wallet, a money app. The clever part is defending it, so nobody can see or move what is not theirs.',
      'Take a look around. Press E at any picture for its story, and N when you want to move on.',
    ],
    waiting: "Enjoy the projects. Press N when you're ready for Experience.",
  },
  {
    x: 11,
    z: -7,
    say: [
      'This is Experience: where those skills met real work.',
      'At ITSOLERA he worked in a SOC, a Security Operations Centre. Think of it as a control room that watches computers for signs of trouble.',
      'At Telenor Shared Services he watched live operations and built an access-approval system, so the right people get in and others do not.',
      'Look around and read what catches your eye. Press N when you are ready.',
    ],
    waiting: 'Still reading? Good. Press N when you want to see the certificates.',
  },
  {
    x: 10.5,
    z: -18,
    say: [
      'Certificates and degrees live here.',
      'You will find ISO 27001, which is about managing information security properly, alongside Cisco networking, AWS cloud and forensics training.',
      'Have a look. When you are done, press N and we will visit the Lab.',
    ],
    waiting: "Take your time. Press N when you're ready for the Lab.",
  },
  {
    x: 0,
    z: -31.5,
    say: [
      'The Technical Lab shows how the pieces fit together.',
      'The alert pipeline, for example: Wazuh spots something suspicious, and n8n carries it onward automatically, so a person can act sooner.',
      'Explore the diagrams. Press N when you want the last gallery.',
    ],
    waiting: 'The diagrams are worth a look. Press N when you are ready.',
  },
  {
    x: -6,
    z: -18.5,
    say: [
      'Last gallery: Writing. Solving a lab is one thing, explaining it is another.',
      'SOC Chronicles is a hands-on series, and the Blue Team Labs are investigations, a bit like detective cases for computers.',
      'Have a browse. Press N and I will walk you back.',
    ],
    waiting: "Read as long as you like. Press N and I'll take you back.",
  },
  {
    x: 0,
    z: -5.5,
    say: [
      "Back at Reception, and that's the tour. Wander as long as you like. Thanks for visiting!",
    ],
    waiting: 'Press N to finish the tour.',
  },
];
