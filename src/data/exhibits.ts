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
}

const MEDIUM = { label: 'Read on Medium', url: 'https://medium.com/@abdulmoeezsiddiqui4' };
export const PROFILE_LINKS = [
  { label: 'LinkedIn', url: 'https://linkedin.com/in/abdul-moeez-siddiqui' },
  { label: 'Medium', url: MEDIUM.url },
];

type Extra = Partial<Pick<Exhibit, 'highlights' | 'tags' | 'links' | 'flow'>>;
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
      'Every switch, router and firewall runs on a configuration file, often hundreds of lines long. One wrong or forgotten line can leave a door open, and checking them by hand is slow. AuditX does that reading for you. It is open source, works across vendors and runs on premises, so configurations stay inside the organisation.',
      'It works in stages. TextFSM turns raw configuration text into structured data. That data is tested against audit rules written in YAML, a plain format that is easy to read and extend. Batfish then models the network to validate how it logically behaves, not only what each line says.',
      'Findings are reported against recognised standards: CIS Benchmarks, ISO 27001 and DISA STIGs. A local AI layer using retrieval-augmented generation (RAG) answers questions about the results, suggests fixes and helps rank the risks, without sending network details to an outside service.',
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
      'Moving money is where small bugs become expensive. J.A.T Wallet is a full-stack fintech application that handles wallet-to-wallet transfers, transaction history, account management, one-time-code multi-factor authentication and security event logging.',
      'Moeez developed core frontend and backend features, from sign-in flows to wallet operations, transaction management and server-side registration checks.',
      'The team shared the security hardening. IDOR, where changing an ID in a request exposes someone else’s data, is met with JWT-based authorisation. Race conditions, where two transfers run at once and spend the same money, are met with atomic transactions, row-level locking and database constraints. Passwords are hashed with bcrypt and MFA attempts are rate limited.',
      '57 automated security tests check authorisation, token tampering, concurrent transfers and other attack scenarios.',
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
      'To learn how defenders really work, you need something to defend. This lab is a small network built from three virtual machines, joining a Wazuh SIEM to a pfSense firewall.',
      'pfSense controls which traffic is allowed through. Wazuh, the security information and event management (SIEM) system, gathers logs, raises alerts and watches the whole picture from one place.',
      'Inside the lab, malware is detected, logs are analysed, alerts are monitored and file integrity monitoring reports when files change unexpectedly. Threat intelligence adds knowledge about known bad activity.',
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
      'Moving to the cloud does not remove security work, it changes it. This AWS Academy project builds a hands-on secured environment using services such as Amazon S3, AWS KMS, EC2 and EBS.',
      'First the doors are locked: identity and access policies decide who can do what, network controls limit what can connect, storage permissions protect S3, and data at rest is encrypted with keys managed in KMS.',
      'Then comes the watching. CloudWatch monitors activity and AWS Config tracks how resources are set up, supporting incident-response and compliance controls.',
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
      'Instead of one large application, a microservices design splits the work into smaller services that can be changed and scaled on their own. This project designs and deploys a secure, multi-tier architecture of that kind on AWS.',
      'It uses EC2 for compute, RDS for the database, a VPC to separate the network and IAM to control access, with room to scale in mind.',
      'A fully automated pipeline does the releasing: CodePipeline coordinates the steps, CodeBuild builds the code and CodeDeploy rolls it out. Releases stay repeatable and versions stay under control.',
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
      'A distributed denial-of-service (DDoS) attack floods a target with so much traffic that real users cannot get through. The hard part is noticing it early, while the data is pouring in.',
      'This system uses MPI, a standard for programs that run as several cooperating processes, to split the analysis of millions of packets and work on the pieces at the same time.',
      'Statistical thresholds then flag unusually high traffic rates, giving an early warning of a likely attack.',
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
      'The padlock in a browser says a connection is encrypted, not that it is configured well. Old protocols, weak cipher suites and certificate problems can all hide behind it.',
      'This Python and Flask web tool puts three established scanners, testssl, sslscan and sslyze, behind one screen. It analyses protocol support, inspects certificates, evaluates cipher suites and looks for known vulnerabilities.',
      'The testing and report writing are automated, which cuts the manual effort of repeating the same assessment. The work ties to the CyberOps internship at ProtectLab.',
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
      'In a large network there is often more than one way from here to there, and routing protocols are how routers agree on the path.',
      'This project builds enterprise-level topologies in Cisco Packet Tracer and runs three dynamic routing protocols on them: RIP, which counts hops; OSPF, which maps the links and picks the lowest cost; and EIGRP, Cisco’s protocol that keeps backup routes ready.',
      'Comparing them shows how efficiently each one routes and how well a network scales as it grows.',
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
      'A social network can be drawn as a graph: people are points, relationships are lines, and each line carries a weight.',
      'Written in C++, this project models such a weighted graph and uses two classic algorithms to find shortest paths. Dijkstra explores outward from the start, while A* uses an estimate of the remaining distance to head towards the goal.',
      'Dynamic programming then finds the longest chains of increasing influence in real-world data, by reusing answers to smaller parts of the problem instead of working them out again.',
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
      'Long text takes time to read, and language can stand in the way. This machine learning system works on both problems.',
      'Using natural language processing (NLP), the branch of computing that deals with human language, it generates summaries of movies and translates between languages.',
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
      'Assembly is about as close to the processor as programming gets. There are no ready-made lists or game engines, so even a simple game has to be built from small instructions.',
      'This simplified Candy Crush-style game implements the grid, the tile-matching logic and score keeping in assembly.',
      'It means handling registers, the stack and memory directly, and thinking carefully about the order in which everything runs.',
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
      'Since September 2026, Moeez has been a teaching assistant for Cloud Computing at FAST NUCES in Islamabad.',
      'The role gives direct teaching support, helping students get to grips with cloud architecture, core services and hands-on lab exercises.',
      'It also means working with faculty on grading, supervising labs and supporting students one to one.',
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
      'From July to August 2026, Moeez was a SparkShip intern in Digital Operations at Telenor Shared Services, working close to a live shared-services environment.',
      'The work covered real-time monitoring of enterprise operations and incident-response workflows with PagerDuty, Prometheus, Grafana and Graylog, plus telecom security concerns: SMS firewall filtering, VLAN segmentation and fraud prevention.',
      'He also designed and delivered the Employee Portal access-approval system end to end, using Angular and Spring Boot. It has token-based email approval, manager and employee roles and secure sign-in. He built the Ops Portal login flow too.',
      'Working directly with Telenor’s European operations teams gave first-hand exposure to GDPR requirements across borders.',
    ],
    { tags: ['PagerDuty', 'Prometheus', 'Grafana', 'Graylog', 'Angular', 'Spring Boot'] },
  ),
  make(
    'experience',
    'itsolera',
    'ITSOLERA',
    'SOC Intern · Dec 2025 to Apr 2026',
    'Internship',
    'On watch in the security operations centre.',
    [
      'From December 2025 to April 2026, Moeez worked as a SOC intern at ITSOLERA. A security operations centre (SOC) is the team that watches for attacks and responds to them.',
      'He monitored events and logs across Windows and Linux with Wazuh, triaged alerts by severity and escalated confirmed threats through SOC procedures, using MITRE ATT&CK and file integrity monitoring to guide investigations.',
      'He built and deployed an automated alerting pipeline joining Wazuh to n8n, which removed manual triage steps and sped up response.',
      'He led malware investigations from first detection through log correlation to root cause, identified indicators of compromise, and wrote technical documentation and walkthroughs for handover.',
    ],
    { tags: ['Wazuh', 'n8n', 'MITRE ATT&CK', 'Incident response'] },
  ),
  make(
    'experience',
    'ncert',
    'National CERT Pakistan',
    'Cyber Security Content Writer · Jul to Aug 2025',
    'Awareness',
    'Making security make sense to everyone.',
    [
      'From July to August 2025, Moeez wrote cybersecurity content at National CERT, Pakistan, the national computer emergency response team.',
      'He researched emerging threats and safe online habits, then turned technical ideas into clear awareness content for national outreach.',
      'Good security advice only helps if people understand it, which is what this work was about.',
    ],
    { tags: ['Research', 'Awareness writing'] },
  ),
  make(
    'experience',
    'protectlab-research',
    'ProtectLab Research',
    'Cybersecurity Research Assistant · Aug to Dec 2024',
    'Research',
    'Trust nothing. Verify everything.',
    [
      'From August to December 2024, Moeez was a cybersecurity research assistant at ProtectLab.',
      'The subject was Zero Trust Network Access (ZTNA). Instead of trusting anyone already inside the network, Zero Trust checks each request for access and grants only what is needed.',
      'He researched the concepts and how they are implemented in practice, then distilled the findings into clear, organised technical documents.',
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
      'From June to July 2024, Moeez was a CyberOps intern at ProtectLab.',
      'He designed and built a web-based SSL/TLS security assessment tool in Python and Flask, combining testssl, sslscan and sslyze to check protocols, certificates and cipher suites.',
      'Automating the testing and report generation significantly reduced the manual effort of recurring security assessments. You can see the tool in the Projects gallery.',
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
      'Since June 2024, Moeez has been writing as a technical writer on Medium.',
      'The write-ups walk through CyberDefenders, TryHackMe and Hack The Box labs. Each one records the approach, the tools used and the lessons for putting things right.',
      'Writing a solution down is a good test of understanding it, and it leaves a trail that other learners can follow.',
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
      'SOC Chronicles is a series of hands-on technical walkthroughs about security operations.',
      'It covers installing Wazuh and setting up file integrity monitoring, which reports unexpected changes to files, as well as malware analysis.',
      'It also covers planning how to respond to an incident and connecting Wazuh to n8n so that routine steps run by themselves.',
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
      'Blue team means the defending side. These officially approved CyberDefenders write-ups investigate four labs: BlackEnergy, Reveal, BRabbit and The Crime.',
      'Memory forensics looks at what was running in a computer’s memory, endpoint forensics examines the evidence left on a device, and ransomware analysis studies malware that locks up files.',
      'Together the four investigations show how clues are collected and pieced into an account of what happened.',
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
      'Browsers quietly keep records: history, downloads, cookies, cached pages and more. In an investigation these are called artifacts.',
      'This series takes an in-depth look at extracting browser artifacts from Windows systems.',
      'Just as important, it works through interpreting them, turning raw records into a picture of what someone did.',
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
    [
      'BS in Cyber Security at FAST NUCES, Islamabad, from 2022 to 2026.',
      'MS in Cyber Security at the same university, from 2026 to the present.',
      'Alongside the MS, Moeez is a teaching assistant for Cloud Computing. You can read about it in the Experience gallery.',
    ],
  ),
  make(
    'certificates',
    'standards',
    'Standards & Defence',
    'Certifications',
    'Certifications',
    'Knowing the rules of good security.',
    [
      'ISO/IEC 27001:2022 Information Security Associate, from SkillFront, December 2025. ISO 27001 is the international standard for managing information security in an organisation: knowing the risks and putting controls in place to handle them.',
      'API Security in the World of DevSecOps, a 2-hour course from APIsec University, April 2026. APIs are how programs talk to each other, and DevSecOps builds security into development and operations from the start.',
      'Certified Phishing Prevention Specialist (CPPS). Phishing uses convincing messages to trick people into giving away access.',
    ],
  ),
  make(
    'certificates',
    'blue-team',
    'Blue Team & Forensics',
    'Training',
    'Training',
    'Reading the evidence.',
    [
      'SOC for Blue Teaming: the defending work of a security operations centre, where alerts are watched, checked and acted on.',
      'Foundations of Log Analysis for Cyber Defense: logs are the records that systems keep, and reading them well shows what really happened.',
      'Windows Forensics with Belkasoft, February 2025, 6 CPE credits: examining Windows systems for digital evidence.',
    ],
  ),
  make(
    'certificates',
    'cisco',
    'Cisco Networking',
    'Training',
    'Networking',
    'Know the network before you defend it.',
    [
      'Network Technician Career Path Exam, completed February 2026 through the Cisco Networking Academy program, offered by NANOTECHX.',
      'Network Security, the study of protecting networks and the traffic crossing them.',
      'In March 2026, Cisco Networking Academy also recognised Moeez with a Learner Achievement Award in its Learn-A-Thon.',
    ],
  ),
  make(
    'certificates',
    'aws',
    'AWS Academy Graduate',
    'Cloud training',
    'Cloud',
    'Building in the cloud, securely.',
    [
      'AWS Academy is Amazon Web Services’ training programme for students. The badges cover Cloud Foundations, Cloud Security, Microservices and CI/CD, IAM and Web App Builder.',
      'Cloud Security Foundations, 20 course hours, March 2026. Cloud Security Builder, 12 course hours, April 2026.',
      'Two related projects, Cloud Security Builder and Microservices & CI/CD, are on show in the Projects gallery.',
    ],
  ),
  make(
    'certificates',
    'forage',
    'Job Simulations',
    'Forage',
    'Simulations',
    'Trying the job on for size.',
    [
      'Forage job simulations are short sets of practical tasks modelled on real roles.',
      'PwC Cyber Security Consulting, October 2026: risk assessment, software development lifecycle walkthrough questions, testing the design and effectiveness of IT general controls, and a summary presentation.',
      'AIG Shields Up, August 2026: responding to a zero-day vulnerability, a flaw attackers can use before a fix exists, and a technical task on bypassing ransomware.',
      'Mastercard Cybersecurity, August 2026: designing a phishing email simulation and interpreting the results.',
    ],
  ),

  make(
    'lab',
    'lab-pipeline',
    'Alert Pipeline',
    'Wazuh and n8n, from the ITSOLERA internship',
    'How it works',
    'Let the machine do the carrying.',
    [
      'This pipeline comes from the ITSOLERA internship. Wazuh watches Windows and Linux systems and raises alerts when something looks wrong.',
      'n8n is a workflow automation tool: it receives those alerts and carries out the routine steps that a person would otherwise do by hand.',
      'Removing manual triage steps means people get to the incident sooner.',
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
      'Follow one configuration file through AuditX. First, TextFSM picks the useful details out of the device’s raw text.',
      'Next, rules written in YAML check those details, and Batfish validates how the network logically behaves.',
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
      'The lab runs on three virtual machines, computers simulated in software, so attacks can be studied without risking real systems.',
      'A pfSense firewall controls the traffic. Wazuh collects logs, tracks file changes and raises alerts, enriched with threat intelligence.',
      'Each alert is a chance to practise the defender’s routine: notice, investigate and understand.',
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
      'Security operations: Wazuh, Graylog, PagerDuty, log analysis, threat detection, alert triage and incident response.',
      'Networking: pfSense, Suricata intrusion detection and prevention, TCP/IP and network segmentation.',
      'Security: vulnerability assessment, malware analysis, web application security, threat intelligence, digital forensics and MITRE ATT&CK.',
      'Cloud and development: AWS, Docker, CI/CD, Angular, Spring Boot, Node.js, Express, PostgreSQL, REST APIs, JWT and MFA authentication and Git.',
      'Monitoring: Grafana, Prometheus and Wireshark.',
    ],
    { tags: ['Python', 'Wazuh', 'pfSense', 'AWS'] },
  ),
];
