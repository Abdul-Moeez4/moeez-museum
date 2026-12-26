/**
 * Portfolio content, rewritten from the owner's CV and LinkedIn. Facts only: add nothing that the
 * owner has not stated. Never add a phone number.
 */
export type ExhibitRoom = 'projects' | 'experience' | 'writing' | 'certificates' | 'lab';

export interface Exhibit {
  id: string;
  room: ExhibitRoom;
  title: string;
  subtitle: string;
  category: string;
  /** The one-line hook shown on the wall. */
  hook: string;
  story: string[];
  highlights: string[];
  tags: string[];
  links: { label: string; url: string }[];
  /** Steps drawn as a diagram on the wall instead of the hook. */
  flow?: string[];
  /** Scans in `public/`, shown on the wall and in the reading panel. */
  images?: { file: string; alt: string }[];
}

const MEDIUM = { label: 'Read on Medium', url: 'https://medium.com/@abdulmoeezsiddiqui4' };
export const PROFILE_LINKS = [
  { label: 'LinkedIn', url: 'https://linkedin.com/in/abdul-moeez-siddiqui' },
  { label: 'Medium', url: MEDIUM.url },
];

type Extra = Partial<Pick<Exhibit, 'highlights' | 'tags' | 'links' | 'flow' | 'images'>>;
const make = (
  room: ExhibitRoom,
  id: string,
  title: string,
  subtitle: string,
  category: string,
  hook: string,
  story: string[],
  extra: Extra = {},
): Exhibit => ({
  room,
  id,
  title,
  subtitle,
  category,
  hook,
  story,
  highlights: extra.highlights ?? [],
  tags: extra.tags ?? [],
  links: extra.links ?? [],
  flow: extra.flow,
  images: extra.images,
});

export const EXHIBITS: readonly Exhibit[] = [
  make(
    'projects',
    'auditx',
    'AuditX',
    'Network Auditing and Compliance Tool',
    'Flagship platform',
    'What if a network could audit itself?',
    [
      'Checking device configurations by hand is slow, and one dangerous line is easy to miss. AuditX does that reading for you: an open-source, vendor-agnostic system that runs on premises.',
      'It parses device configs, tests them against static rules written in YAML and uses Batfish to validate how the network logically behaves. A local AI layer answers questions, suggests fixes and ranks the risks.',
      'A team project with Umar and Muhammad Jalil.',
    ],
    {
      highlights: [
        'Compliance with CIS Benchmarks, ISO 27001 and DISA STIGs',
        'AI help through local RAG pipelines',
      ],
      tags: ['TextFSM', 'YAML rules', 'Batfish', 'RAG'],
    },
  ),
  make(
    'projects',
    'jat-wallet',
    'J.A.T Wallet',
    'Secure Fintech Wallet',
    'Full stack',
    'A wallet built to be attacked, and to hold.',
    [
      'Moving money is where small bugs become expensive. J.A.T Wallet handles wallet-to-wallet transfers, transaction history, account management, one-time-code MFA and security event logging.',
      'Moeez developed core frontend and backend features, from sign-in flows to transactions and server-side registration checks, and shared the hardening against IDOR, race conditions and weak input validation.',
      'A team project with Jawad and Malik Touseef.',
    ],
    {
      highlights: [
        '57 automated security tests',
        'JWT authorisation, bcrypt hashing and MFA rate limiting',
        'Atomic transactions with row-level locking and database constraints',
      ],
      tags: ['Angular', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL'],
    },
  ),
  make(
    'projects',
    'detection-lab',
    'Threat Detection Lab',
    'Security Operations in three virtual machines',
    'Blue team',
    'A small network with a watchful eye.',
    [
      'To learn how defenders really work, you need something to defend. This lab joins a Wazuh SIEM to a pfSense firewall across three virtual machines.',
      'Inside it, malware is detected, logs are analysed, alerts are watched and file changes are tracked, with threat intelligence feeding the picture.',
    ],
    { highlights: [], tags: ['Wazuh', 'pfSense', 'FIM', 'Threat intelligence'] },
  ),
  make(
    'projects',
    'cloud-security',
    'Cloud Security Builder',
    'An AWS Academy project',
    'Cloud',
    'Locking the doors in the cloud, then watching them.',
    [
      'A hands-on security environment on AWS: cloud storage locked down, data encrypted at rest and the encryption keys properly managed.',
      'Then came the watching: monitoring infrastructure activity, with incident-response and compliance controls put into practice.',
    ],
    { highlights: [], tags: ['S3', 'KMS', 'CloudWatch', 'AWS Config', 'EC2', 'EBS', 'IAM', 'VPC'] },
  ),
  make(
    'projects',
    'microservices',
    'Microservices & CI/CD',
    'Multi-tier deployment on AWS',
    'DevOps',
    'From a commit to the cloud, automatically.',
    [
      'A secure, multi-tier microservices architecture on AWS, designed with networking, access control and room to scale in mind.',
      'A fully automated pipeline builds and deploys it, keeping releases streamlined and versions under control.',
    ],
    {
      highlights: [],
      tags: ['EC2', 'RDS', 'VPC', 'IAM', 'CodePipeline', 'CodeBuild', 'CodeDeploy'],
    },
  ),
  make(
    'projects',
    'ddos',
    'DDoS Traffic Analyzer',
    'Early detection of high-rate attacks with MPI',
    'Distributed computing',
    'Millions of packets, one question: is this a flood?',
    [
      'A DDoS attack hides in sheer volume. This system splits the work across processes with MPI and studies millions of packets.',
      'Statistical thresholds flag high-rate attacks early.',
      'A team project with Muhammad Umer and Muhammad Jalil.',
    ],
    { highlights: [], tags: ['MPI', 'Network traffic', 'DDoS detection'] },
  ),
  make(
    'projects',
    'ssl-scanner',
    'SSL/TLS Scanner',
    'Security testing and vulnerability scanner',
    'Security tooling',
    'Is that padlock really doing its job?',
    [
      'This web tool puts three trusted scanners behind one screen to judge how trustworthy a website’s encryption is.',
      'It analyses protocols, inspects certificates, evaluates cipher suites, looks for vulnerabilities and writes up the report. The work ties to the CyberOps internship at ProtectLab.',
      'A team project with Taha and Usman.',
    ],
    { highlights: [], tags: ['Python', 'Flask', 'testssl', 'sslscan', 'sslyze'] },
  ),
  make(
    'projects',
    'routing',
    'Network Routing Simulation',
    'Enterprise topologies in Cisco Packet Tracer',
    'Networking',
    'Which way should a packet go?',
    [
      'Enterprise-level networks, built and run inside Cisco Packet Tracer.',
      'By trying the dynamic routing protocols RIP, OSPF and EIGRP, the project compared how efficiently they route and how well a network scales.',
    ],
    { highlights: [], tags: ['Packet Tracer', 'RIP', 'OSPF', 'EIGRP'] },
  ),
  make(
    'projects',
    'social-graph',
    'Social Network Graph',
    'Shortest paths and influence chains in C++',
    'Algorithms',
    'Who is connected to whom, and how closely?',
    [
      'A weighted social network modelled as a graph, with Dijkstra and A* finding the shortest paths through it.',
      'Dynamic programming then traces the longest chains of increasing influence in real-world data.',
    ],
    { highlights: [], tags: ['C++', 'Dijkstra', 'A*', 'Dynamic programming'] },
  ),
  make(
    'projects',
    'ai-summarizer',
    'AI Summarizer & Translator',
    'Text summarization and translation system',
    'Machine learning',
    'A whole movie, in a few lines.',
    [
      'A machine learning system that writes movie summaries and translates between languages using natural language processing.',
      'A team project with Muhammad Ali.',
    ],
    { highlights: [], tags: ['NLP', 'Machine learning'] },
  ),
  make(
    'projects',
    'candy-crush',
    'Candy Crush Clone',
    'A match game in assembly language',
    'Low-level programming',
    'Sweets, one register at a time.',
    [
      'A simplified Candy Crush-style game written in assembly, where nothing comes for free.',
      'The grid, tile matching and score keeping are all handled by direct work with registers, the stack and memory.',
      'A team project with Muhammad and Ahmad.',
    ],
    { highlights: [], tags: ['Assembly', 'Registers', 'Memory'] },
  ),

  make(
    'experience',
    'ta',
    'Teaching Assistant',
    'Cloud Computing, FAST NUCES · Sep 2026 to present',
    'Teaching',
    'Passing the cloud on.',
    [
      'Helping students get to grips with cloud architecture, core services and hands-on labs.',
      'Works alongside faculty on grading, lab supervision and one-to-one support.',
    ],
    { tags: ['Cloud architecture', 'Mentoring', 'Labs'] },
  ),
  make(
    'experience',
    'telenor',
    'Telenor Shared Services',
    'SparkShip Intern, Digital Operations · Jul to Aug 2026',
    'Internship',
    'Inside the operations of a telecom.',
    [
      'Two months close to live enterprise operations: real-time monitoring, incident-response workflows and telecom security concerns such as SMS firewall filtering, VLAN segmentation and fraud prevention.',
      'Also built the Employee Portal access-approval system from end to end, with email approval by token, manager and employee roles and secure sign-in, plus the Ops Portal login flow.',
      'Working with European operations teams brought first-hand exposure to GDPR requirements.',
    ],
    {
      tags: ['PagerDuty', 'Prometheus', 'Grafana', 'Graylog', 'Angular', 'Spring Boot'],
      images: [
        {
          file: 'certificates/telenor.jpg',
          alt: 'Telenor SparkShip 2026 certificate of completion',
        },
      ],
    },
  ),
  make(
    'experience',
    'itsolera',
    'ITSOLERA',
    'SOC Intern · Dec 2025 to Apr 2026',
    'Internship',
    'On watch in the security operations centre.',
    [
      'Monitored events and logs across Windows and Linux with Wazuh, triaged alerts by severity and escalated the real threats.',
      'Built an automated alerting pipeline joining Wazuh to n8n, which removed manual triage steps and sped up response.',
      'Led malware investigations from first detection to root cause, pulled out indicators of compromise and wrote it all up for handover.',
    ],
    {
      tags: ['Wazuh', 'n8n', 'MITRE ATT&CK', 'Incident response'],
      images: [{ file: 'certificates/itsolera.jpg', alt: 'ITSOLERA certificate of internship' }],
    },
  ),
  make(
    'experience',
    'ncert',
    'National CERT Pakistan',
    'Cyber Security Content Writer · Jul to Aug 2025',
    'Awareness',
    'Making security make sense to everyone.',
    [
      'Researched emerging threats and safe habits online, then turned technical ideas into clear awareness content for a national audience.',
    ],
    {
      tags: ['Research', 'Awareness writing'],
      images: [
        { file: 'certificates/ncert.jpg', alt: 'National CERT internship completion certificate' },
      ],
    },
  ),
  make(
    'experience',
    'protectlab-research',
    'ProtectLab Research',
    'Cybersecurity Research Assistant · Aug to Dec 2024',
    'Research',
    'Trust nothing. Verify everything.',
    [
      'Researched Zero Trust Network Access: the ideas behind it and how it is put into practice.',
      'Distilled the findings into clear, organised technical documents.',
    ],
    { tags: ['Zero Trust', 'ZTNA', 'Documentation'] },
  ),
  make(
    'experience',
    'protectlab-cyberops',
    'ProtectLab CyberOps',
    'CyberOps Intern · Jun to Jul 2024',
    'Internship',
    'Where the scanner was born.',
    [
      'Designed and built a web-based SSL/TLS assessment tool in Python and Flask, and automated the testing and reporting around it.',
      'You can see it in the Projects gallery.',
    ],
    { tags: ['Python', 'Flask', 'Automation'] },
  ),

  make(
    'writing',
    'medium',
    'The Writing Desk',
    'Technical writer on Medium · Jun 2024 to present',
    'Publications',
    'Solve it, then explain it.',
    [
      'A growing shelf of walkthroughs for CyberDefenders, TryHackMe and Hack The Box labs.',
      'Each one records the approach, the tools and what a defender should take away.',
    ],
    { links: [MEDIUM] },
  ),
  make(
    'writing',
    'soc-chronicles',
    'SOC Chronicles',
    'A hands-on series',
    'Series',
    'Field notes from the security operations desk.',
    [
      'Practical walkthroughs covering Wazuh installation and file integrity monitoring, malware analysis, incident response planning and connecting Wazuh to n8n.',
    ],
    { tags: ['Wazuh', 'FIM', 'n8n', 'Malware analysis'], links: [MEDIUM] },
  ),
  make(
    'writing',
    'blue-team-labs',
    'Blue Team Labs',
    'CyberDefenders write-ups, officially approved',
    'Investigations',
    'Every attack leaves a trail.',
    [
      'Four investigations: BlackEnergy, Reveal, BRabbit and The Crime.',
      'Together they dig through memory forensics, ransomware and endpoint evidence.',
    ],
    { tags: ['Memory forensics', 'Ransomware', 'Endpoint forensics'], links: [MEDIUM] },
  ),
  make(
    'writing',
    'windows-forensics',
    'Windows Forensics',
    'A series on browser artifacts',
    'Series',
    'Your browser remembers more than you think.',
    [
      'An in-depth look at pulling browser artifacts from Windows systems and working out what they mean.',
    ],
    { tags: ['Windows', 'Browser artifacts', 'Forensics'], links: [MEDIUM] },
  ),

  make(
    'certificates',
    'education',
    'Education',
    'FAST NUCES, Islamabad',
    'Degrees',
    'Cyber Security, then more Cyber Security.',
    ['BS Cyber Security, 2022 to 2026.', 'MS Cyber Security, 2026 to present.'],
  ),
  make(
    'certificates',
    'standards',
    'Standards & Defence',
    'Certifications',
    'Certifications',
    'Knowing the rules of good security.',
    [
      'ISO/IEC 27001:2022 Information Security Associate.',
      'Certified Phishing Prevention Specialist (CPPS).',
      'API Security in the World of DevSecOps, APIsec University.',
    ],
    {
      images: [
        {
          file: 'certificates/iso-27001.jpg',
          alt: 'SkillFront ISO/IEC 27001:2022 Information Security Associate certificate',
        },
        {
          file: 'certificates/apisec.jpg',
          alt: 'APIsec University certificate, API Security in the World of DevSecOps',
        },
      ],
    },
  ),
  make(
    'certificates',
    'blue-team',
    'Blue Team & Forensics',
    'Training',
    'Training',
    'Reading the evidence.',
    [
      'SOC for Blue Teaming.',
      'Foundations of Log Analysis for Cyber Defense.',
      'BelkaSoft Windows Forensics.',
    ],
    {
      images: [
        {
          file: 'certificates/belkasoft.jpg',
          alt: 'Belkasoft Windows Forensics certificate of completion',
        },
      ],
    },
  ),
  make(
    'certificates',
    'cisco',
    'Cisco Networking',
    'Training',
    'Networking',
    'Know the network before you defend it.',
    [
      'Network Technician Career Path.',
      'Network Security.',
      'Learner Achievement Award, Networking Academy Learn-A-Thon 2026.',
    ],
    {
      images: [
        {
          file: 'certificates/cisco-network-technician.jpg',
          alt: 'Cisco Networking Academy Network Technician Career Path Exam certificate',
        },
        {
          file: 'certificates/cisco-learnathon.jpg',
          alt: 'Cisco Networking Academy Learn-A-Thon 2026 Learner Achievement Award',
        },
      ],
    },
  ),
  make(
    'certificates',
    'aws',
    'AWS Academy Graduate',
    'Cloud training',
    'Cloud',
    'Building in the cloud, securely.',
    ['Cloud Foundations, Cloud Security, Microservices and CI/CD, IAM and Web App Builder.'],
    {
      images: [
        {
          file: 'certificates/aws-security-foundations.jpg',
          alt: 'AWS Academy Cloud Security Foundations training badge certificate',
        },
        {
          file: 'certificates/aws-security-builder.jpg',
          alt: 'AWS Academy Cloud Security Builder training badge certificate',
        },
      ],
    },
  ),
  make(
    'certificates',
    'forage',
    'Job Simulations',
    'Forage',
    'Simulations',
    'Trying the job on for size.',
    ['AIG Shields Up.', 'Mastercard Cybersecurity.', 'PwC US Cyber Security Consulting.'],
    {
      images: [
        {
          file: 'certificates/forage-pwc.jpg',
          alt: 'PwC Cyber Security Consulting Simulation certificate',
        },
        { file: 'certificates/forage-aig.jpg', alt: 'AIG Shields Up job simulation certificate' },
        {
          file: 'certificates/forage-mastercard.jpg',
          alt: 'Mastercard Cybersecurity job simulation certificate',
        },
      ],
    },
  ),

  make(
    'lab',
    'lab-pipeline',
    'Alert Pipeline',
    'Wazuh and n8n, from the ITSOLERA internship',
    'How it works',
    'Let the machine do the carrying.',
    [
      'Wazuh watches Windows and Linux systems and raises alerts. An automated pipeline hands them to n8n, which removes manual triage steps.',
      'The result: people get to the incident sooner.',
    ],
    { flow: ['Windows & Linux', 'Wazuh SIEM', 'n8n', 'Faster response'] },
  ),
  make(
    'lab',
    'lab-audit',
    'How AuditX Thinks',
    'From device configs to a compliance report',
    'How it works',
    'Read, check, explain.',
    [
      'Device configurations are parsed with TextFSM, checked against YAML rules and validated with Batfish.',
      'The findings become reports aligned with CIS, DISA STIG and ISO 27001, with a local AI layer to help explain and prioritise them.',
    ],
    { flow: ['Device configs', 'TextFSM', 'YAML + Batfish', 'Report'] },
  ),
  make(
    'lab',
    'lab-defence',
    'The Detection Lab',
    'Three virtual machines, one job',
    'How it works',
    'Watch everything that moves.',
    [
      'A pfSense firewall controls the traffic while Wazuh collects logs, tracks file changes and raises alerts, enriched with threat intelligence.',
    ],
    { flow: ['pfSense', 'Logs & files', 'Wazuh SIEM', 'Alerts'] },
  ),
  make(
    'lab',
    'lab-toolbox',
    'The Toolbox',
    'Skills from across the museum',
    'Skills',
    'Right tool, right job.',
    [
      'Programming: Python, Bash, C++, PowerShell, JavaScript and TypeScript.',
      'Security operations: Wazuh, Graylog, PagerDuty, log analysis, alert triage and incident response.',
      'Networking: pfSense, Suricata, TCP/IP and segmentation.',
      'Security: vulnerability assessment, malware analysis, web application security, threat intelligence, digital forensics and MITRE ATT&CK.',
      'Cloud and development: AWS, Docker, CI/CD, Angular, Spring Boot, Node.js, PostgreSQL, Grafana, Prometheus and Wireshark.',
    ],
    { tags: ['Python', 'Wazuh', 'pfSense', 'AWS'] },
  ),
];
