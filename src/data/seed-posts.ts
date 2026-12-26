import type { Category, Post } from "@/schemas/post";

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-constitutional",
    name: "Constitutional",
    slug: "constitutional",
    description:
      "Apex court rulings, electoral law, and constitutional interpretation.",
  },
  {
    id: "cat-corporate",
    name: "Corporate",
    slug: "corporate",
    description:
      "CAMA regulations, fintech governance, tax, and commercial practice.",
  },
  {
    id: "cat-litigation",
    name: "Litigation",
    slug: "litigation",
    description:
      "Trial advocacy, evidentiary rules, and procedural developments.",
  },
  {
    id: "cat-human-rights",
    name: "Human Rights",
    slug: "human-rights",
    description:
      "Digital privacy, civil liberties, and fundamental rights jurisprudence.",
  },
  {
    id: "cat-criminal",
    name: "Criminal",
    slug: "criminal",
    description:
      "Criminal procedure, bail jurisprudence, and cybercrime precedents.",
  },
  {
    id: "cat-intellectual-property",
    name: "Intellectual Property",
    slug: "intellectual-property",
    description:
      "Patents, trademarks, copyright, and emerging technology protection.",
  },
];

const bySlug = (slug: string): Category => {
  const found = SEED_CATEGORIES.find((c) => c.slug === slug);
  if (!found) throw new Error(`Missing seed category: ${slug}`);
  return found;
};

export const SEED_POSTS: Post[] = [
  {
    id: "post-electoral-act-2022",
    slug: "supreme-court-ruling-electoral-act-2022-2027-elections",
    title:
      "Supreme Court Ruling on Electoral Act 2022: Implications for the 2027 Elections",
    excerpt:
      "An in-depth analysis of the recent apex court decision clarifying Section 84(12) of the Electoral Act. We explore how this precedent will reshape political party primaries and the qualifications of public appointees seeking elective offices.",
    content: [
      "The Supreme Court's decision addressing Section 84(12) of the Electoral Act 2022 marks a defining moment in Nigeria's pre-election jurisprudence ahead of the 2027 general elections. By delineating the boundary between constitutional qualification criteria and statutory regulation of political party primaries, the apex court has provided much-needed doctrinal clarity.",
      "Central to the dispute was whether political appointees fall within the meaning of 'public servants' under Sections 66(1)(f), 107(1)(f), 137(1)(g), and 182(1)(g) of the 1999 Constitution (as amended). The Court underscored the settled distinction between career civil servants and discretionary political appointees holding office at the pleasure of the executive.",
      "For political parties, the ruling introduces strict compliance obligations during the conduct of congresses and primaries. Aspirants holding appointive positions must carefully assess resignation timelines well ahead of party delegate voting, as non-compliance exposes nomination outcomes to pre-election invalidation.",
      "Looking toward 2027, counsel advising parties and aspirants should prioritize documentary audit trails—stamped resignation letters, acknowledged receipts, and party screening minutes—to insulate nominations from jurisdictional and procedural challenges under Section 285(14) of the Constitution.",
    ].join("\n\n"),
    authorName: "Jude Chiedu",
    category: bySlug("constitutional"),
    coverImageUrl: null,
    coverImageAlt: null,
    mediaType: "image",
    isFeatured: true,
    featuredLabel: "Featured Insight — Constitutional Law",
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-24T09:00:00.000Z",
  },
  {
    id: "post-cama-regulations-startups",
    slug: "navigating-new-cama-regulations-tech-startups",
    title: "Navigating the New CAMA Regulations: A Guide for Tech Startups",
    excerpt:
      "A practical compliance roadmap covering Corporate Affairs Commission filings, beneficial ownership disclosures, and share capital structuring under the Companies and Allied Matters Act 2020 and accompanying regulations.",
    content: [
      "Since the enactment of the Companies and Allied Matters Act (CAMA) 2020 and the subsequent Companies Regulations, Nigerian technology startups face a modernized yet more exacting corporate governance regime.",
      "Founders raising seed and Series A capital must align their articles of association, vesting schedules, and convertible instruments with CAC filing requirements—particularly around electronic statutory registers, minimum issued share capital rules, and the Person with Significant Control (PSC) disclosure mandate.",
      "Proactive statutory housekeeping not only prevents late-filing penalties but accelerates investor legal due diligence during cross-border financing rounds.",
    ].join("\n\n"),
    authorName: "Oluwaseun Adeleke",
    category: bySlug("corporate"),
    coverImageUrl: "/images/cama-regulations.jpg",
    coverImageAlt:
      "A striking digital installation art piece featuring glowing geometric shapes in a minimalist white gallery with deep black and vibrant red accents.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-22T09:00:00.000Z",
  },
  {
    id: "post-right-to-privacy-ndpa-2023",
    slug: "right-to-privacy-digital-age-ndpa-2023",
    title: "The Right to Privacy in the Digital Age: Analyzing NDPA 2023",
    excerpt:
      "Examining data controller obligations, lawful processing bases, and constitutional remedies under the Nigeria Data Protection Act 2023 and Section 37 of the Constitution.",
    content: [
      "The Nigeria Data Protection Act (NDPA) 2023 elevates data protection from subsidiary regulatory guidance to primary federal legislation, reinforcing the fundamental right to privacy guaranteed under Section 37 of the 1999 Constitution.",
      "Data controllers and processors of major importance must establish clear lawful bases for processing personal data, conduct periodic Data Protection Impact Assessments (DPIAs), and designate qualified Data Protection Officers registered with the Nigeria Data Protection Commission (NDPC).",
      "As enforcement matures, Nigerian courts are increasingly called upon to harmonize statutory administrative remedies before the NDPC with direct fundamental rights enforcement actions.",
    ].join("\n\n"),
    authorName: "Amina Yusuf",
    category: bySlug("human-rights"),
    coverImageUrl: "/images/digital-privacy-ndpa.jpg",
    coverImageAlt:
      "A minimalist contemporary art installation symbolizing digital privacy, light, and geometric precision with red accents.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-20T09:00:00.000Z",
  },
  {
    id: "post-electronic-evidence-courts",
    slug: "electronic-evidence-nigerian-courts-admissibility-hurdles",
    title: "Electronic Evidence in Nigerian Courts: Admissibility Hurdles",
    excerpt:
      "Decoding Section 84 of the Evidence Act, the 2023 Amendment Act, and the strict foundational requirements for tendering emails, digital signatures, and cloud records at trial.",
    content: [
      "Despite legislative modernization—including the Evidence (Amendment) Act 2023—admissibility of computer-generated evidence remains one of the sharpest procedural battlegrounds in Nigerian trial litigation.",
      "Under Section 84 of the Evidence Act, counsel tendering electronic records must satisfy the cumulative conditions concerning regular use, proper operation, and authentication via a compliant certificate or oral testimony from a person occupying a responsible position.",
      "Trial lawyers should integrate digital forensics protocols and draft precise Section 84 certificates during pretrial preparation rather than relying on last-minute curative arguments on appeal.",
    ].join("\n\n"),
    authorName: "Emeka Nnamdi",
    category: bySlug("litigation"),
    coverImageUrl: "/images/electronic-evidence.jpg",
    coverImageAlt:
      "Abstract minimalist gallery piece reflecting evidentiary structure, clarity, and crimson-and-black editorial tones.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-18T12:00:00.000Z",
  },
  {
    id: "post-fiscal-federalism-lg-autonomy",
    slug: "fiscal-federalism-local-government-autonomy-supreme-court-ruling",
    title:
      "Fiscal Federalism and Local Government Autonomy: Unpacking the Supreme Court's Landmark Ruling",
    excerpt:
      "An exhaustive analysis of Attorney-General of the Federation v. Attorney-General of Abia State & 35 Ors on direct Federation Account allocations and Section 162(5) of the 1999 Constitution.",
    content: [
      "In Attorney-General of the Federation v. Attorney-General of Abia State & 35 Ors, the Supreme Court delivered a watershed pronouncement reshaping intergovernmental fiscal relations across Nigeria's three tiers of government.",
      "Interpreting Section 162(5) and Section 7 of the 1999 Constitution (as amended), the apex court affirmed that allocations standing to the credit of democratically elected local government councils must be paid directly and cannot be retained, controlled, or disbursed arbitrarily by state executives.",
      "Equally significant is the Court's condemnation of unelected caretaker committees, underscoring that only councils constituted through valid elections qualify to receive public funds from the Federation Account.",
    ].join("\n\n"),
    authorName: "Chidi Okafor, SAN",
    category: bySlug("constitutional"),
    coverImageUrl: "/images/archives/fiscal-federalism.jpg",
    coverImageAlt:
      "Architectural photograph of the Supreme Court of Nigeria exterior in Abuja framed with geometric symmetry.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-18T08:00:00.000Z",
  },
  {
    id: "post-bail-conditions-acja",
    slug: "bail-conditions-administration-criminal-justice-act",
    title: "Bail Conditions and the Administration of Criminal Justice Act",
    excerpt:
      "Balancing the presumption of innocence against judicial discretion when setting sureties, bond sums, and reporting conditions under the ACJA 2015.",
    content: [
      "Bail exists to secure the attendance of a defendant at trial without prematurely imposing punitive detention. Sections 158 to 165 of the Administration of Criminal Justice Act (ACJA) 2015 explicitly instruct courts to ensure conditions are not excessive.",
      "Nevertheless, defence counsel regularly encounter onerous property surety mandates and high monetary recognizances that effectively defeat the constitutional presumption of innocence in Section 36(5) of the Constitution.",
      "Appellate guidance encourages applications for variation of bail terms supported by concrete financial and community-tie affidavits to restore proportionality.",
    ].join("\n\n"),
    authorName: "Jude Chiedu",
    category: bySlug("criminal"),
    coverImageUrl: "/images/bail-conditions-acja.jpg",
    coverImageAlt:
      "Minimalist geometric installation art capturing precision and tension in white, black, and bold red.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-15T09:00:00.000Z",
  },
  {
    id: "post-beneficial-ownership-cama-2020",
    slug: "beneficial-ownership-disclosures-cama-2020-holding-companies",
    title:
      "Beneficial Ownership Disclosures Under CAMA 2020: Compliance Realities for Nigerian Holding Companies",
    excerpt:
      "Examining the Corporate Affairs Commission's Persons with Significant Control (PSC) regulations, statutory filing deadlines, and administrative penalties for non-disclosure.",
    content: [
      "The Corporate Affairs Commission's Persons with Significant Control (PSC) Regulations 2022 have significantly expanded transparency obligations for Nigerian holding structures, nominee shareholders, and private equity vehicles.",
      "Companies must trace ownership layers to natural persons holding at least five percent of shares or voting rights, or exercising significant influence or control, and update the public Beneficial Ownership Register within statutory timelines.",
      "Non-compliance exposes companies and officers to daily administrative penalties, restrictions on post-incorporation filings, and heightened scrutiny under anti-money laundering frameworks.",
    ].join("\n\n"),
    authorName: "Amaka Nwosu",
    category: bySlug("corporate"),
    coverImageUrl: "/images/archives/beneficial-ownership.jpg",
    coverImageAlt:
      "Minimalist editorial still life of bound corporate law volumes, fountain pen, and white legal briefs.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-12T09:00:00.000Z",
  },
  {
    id: "post-admissibility-electronic-evidence-sec-84",
    slug: "admissibility-electronic-evidence-section-84-amended",
    title:
      "Admissibility of Electronic Evidence: Navigating Section 84 of the Evidence Act (As Amended)",
    excerpt:
      "A practical guide for trial advocates on laying proper foundation for cloud-hosted records, WhatsApp correspondence, and electronic certificates of compliance.",
    content: [
      "Cloud-hosted corporate correspondence, mobile messaging exports, and digitally executed agreements now sit at the heart of commercial and electoral litigation in Nigeria.",
      "Section 84 of the Evidence Act (as amended in 2023) preserves the rigorous foundational threshold for computer-generated documents, requiring counsel to identify the device, attest to regular and proper operation, and establish an unbroken chain of custody.",
      "This brief sets out a courtroom checklist for drafting ironclad Section 84 certificates and defending electronic exhibits against objection during examination-in-chief.",
    ].join("\n\n"),
    authorName: "Tunde Adeyemi",
    category: bySlug("litigation"),
    coverImageUrl: "/images/archives/electronic-evidence-court.jpg",
    coverImageAlt:
      "Interior architectural view of a modern appellate courtroom with structured seating and crimson docket.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-05T09:00:00.000Z",
  },
  {
    id: "post-digital-privacy-state-surveillance",
    slug: "digital-privacy-state-surveillance-fundamental-rights-enforcement",
    title:
      "Digital Privacy and State Surveillance: Fundamental Rights Enforcement in the Era of Cybercrime Act Amendments",
    excerpt:
      "Evaluating the tension between national security imperatives and Section 37 privacy guarantees before the Federal High Court and ECOWAS Community Court of Justice.",
    content: [
      "Expanded lawful interception powers and data-retention mandates under amended cybercrime legislation raise acute constitutional questions around proportionality and judicial oversight.",
      "Litigants invoking the Fundamental Rights (Enforcement Procedure) Rules increasingly draw on comparative jurisprudence from the ECOWAS Community Court of Justice to challenge warrantless access to subscriber metadata and private communications.",
      "This analysis maps procedural pathways, standing requirements, and injunctive reliefs available to civil society organizations and private citizens.",
    ].join("\n\n"),
    authorName: "Zainab Bello",
    category: bySlug("human-rights"),
    coverImageUrl: "/images/archives/digital-privacy-surveillance.jpg",
    coverImageAlt:
      "Editorial photograph of a Nigerian advocate's crisp white wing collar and black gown beside the 1999 Constitution.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-09-29T09:00:00.000Z",
  },
  {
    id: "post-plea-bargaining-acja",
    slug: "plea-bargaining-protocols-acja-judicial-discretion",
    title:
      "Plea Bargaining Protocols Under the Administration of Criminal Justice Act (ACJA): Judicial Discretion vs. Public Interest",
    excerpt:
      "Reviewing recent Court of Appeal decisions clarifying when trial judges may reject negotiated plea agreements in white-collar and economic crime prosecutions.",
    content: [
      "Section 270 of the Administration of Criminal Justice Act 2015 codifies plea bargaining as a tool for expediting criminal adjudication and securing restitution in economic crime prosecutions.",
      "However, recent appellate decisions affirm that trial courts are not mere rubber stamps: judges retain residual discretion to evaluate whether the proposed sentence reflects the gravity of the offence, victim compensation, and the broader public interest.",
      "Prosecutors and defence counsel negotiating agreements must document compliance with Section 270's procedural safeguards, including voluntary consent and victim consultation.",
    ].join("\n\n"),
    authorName: "Emeka Eze",
    category: bySlug("criminal"),
    coverImageUrl: "/images/archives/plea-bargaining-acja.jpg",
    coverImageAlt:
      "Minimalist composition of a classic brass gavel resting on a white marble block beside a crimson-bordered case file.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-09-21T09:00:00.000Z",
  },
  {
    id: "post-cross-border-fintech-licensing-cbn",
    slug: "cross-border-fintech-licensing-cbn-regulatory-sandboxes",
    title:
      "Cross-Border Fintech Licensing and CBN Regulatory Sandboxes: 2024 Compliance Benchmarks",
    excerpt:
      "A structured breakdown of Payment Service Holding Company (PSHC) capital requirements, anti-money laundering obligations, and data localization mandates.",
    content: [
      "Nigeria's fintech ecosystem continues to attract regional and international operators navigating the Central Bank of Nigeria's tiered licensing framework and Regulatory Sandbox cohorts.",
      "Firms offering switching, payment solution services, or cross-border remittance corridors must coordinate licensing obligations across the CBN, SEC, and FCCPC while meeting minimum unimpaired shareholders' funds.",
      "This brief synthesizes the 2024 compliance benchmarks for corporate counsel structuring multi-license fintech groups in Lagos and abroad.",
    ].join("\n\n"),
    authorName: "Folashade Ogunleye",
    category: bySlug("corporate"),
    coverImageUrl: "/images/archives/fintech-licensing-cbn.jpg",
    coverImageAlt:
      "Architectural photograph of modern glass and concrete commercial towers in Victoria Island, Lagos.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-09-14T09:00:00.000Z",
  },
  {
    id: "post-cbn-naira-redesign",
    slug: "cbn-naira-redesign-policy-legal-retrospective",
    title: "The CBN Naira Redesign Policy: A Legal Retrospective",
    excerpt:
      "Revisiting the Supreme Court's original jurisdiction and executive compliance obligations arising from the 2023 currency redesign directive.",
    content: [
      "The Naira redesign litigation remains a landmark study in federal constitutionalism, intergovernmental disputes, and the invocation of the Supreme Court's original jurisdiction under Section 232(1) of the 1999 Constitution.",
      "Beyond monetary policy, the case tested how executive agencies must exercise statutory powers under Section 20(3) of the CBN Act without impairing citizens' constitutional rights to property and livelihood.",
    ].join("\n\n"),
    authorName: "Jude Chiedu",
    category: bySlug("constitutional"),
    coverImageUrl: null,
    coverImageAlt: null,
    mediaType: "image",
    isFeatured: false,
    isTopBrief: true,
    topBriefRank: 1,
    publishedAt: "2024-03-15T09:00:00.000Z",
  },
  {
    id: "post-tax-remote-work",
    slug: "tax-implications-remote-work-nigerian-entities",
    title: "Tax Implications of Remote Work for Nigerian Entities",
    excerpt:
      "Evaluating permanent establishment exposure, PAYE withholding obligations, and cross-border contractor classification for distributed teams.",
    content: [
      "As Nigerian companies employ talent across jurisdictions—and foreign startups engage engineers resident in Lagos, Abuja, and Enugu—tax residency and permanent establishment rules demand careful structuring.",
      "Entities should review double taxation treaty protections, payroll withholding triggers under PITA, and independent contractor agreements to mitigate retroactive assessments.",
    ].join("\n\n"),
    authorName: "Oluwaseun Adeleke",
    category: bySlug("corporate"),
    coverImageUrl: null,
    coverImageAlt: null,
    mediaType: "image",
    isFeatured: false,
    isTopBrief: true,
    topBriefRank: 2,
    publishedAt: "2024-09-12T09:00:00.000Z",
  },
  {
    id: "post-corporate-governance-code",
    slug: "implications-new-corporate-governance-code-emerging-startups",
    title:
      "The Implications of the New Corporate Governance Code on Emerging Startups",
    excerpt:
      "How the promulgated Corporate Governance Code reshapes board composition, ESG reporting, and investor readiness for emerging startups.",
    content: [
      "The recently promulgated Corporate Governance Code has introduced a paradigm shift in how emerging entities structure their boards and report operational activities. This shift, while designed to foster transparency and long-term sustainability, places a considerable initial burden on startups navigating their early growth phases.",
      "## Compliance as a Strategic Advantage",
      "Historically, compliance has been viewed through the lens of a regulatory hurdle—a necessary cost of doing business. However, the new framework demands a proactive approach. Startups that integrate these governance principles early are not merely satisfying regulatory checklists; they are signaling to institutional investors a commitment to rigorous internal controls.",
      '> "The modern advocate understands that governance is not the enemy of agility, but its necessary foundation in a complex regulatory environment."',
      "Several key provisions require immediate attention from founders and legal counsel alike:",
      "- Mandatory independent board representation for companies exceeding specified revenue thresholds.\n- Enhanced disclosure requirements regarding ESG (Environmental, Social, and Governance) impact metrics.\n- Rigorous conflict-of-interest policies extending to early-stage venture backers.",
      "---",
      "In conclusion, while the transition period may necessitate significant legal and structural recalibration, the long-term benefits of adopting the new Corporate Governance Code outweigh the initial administrative friction. Legal practitioners advising these entities must prioritize educational outreach, ensuring founders grasp the strategic implications of these regulatory changes rather than viewing them merely as administrative burdens.",
    ].join("\n\n"),
    authorName: "Dr. Amara Eze",
    category: bySlug("corporate"),
    coverImageUrl: "/images/article/corporate-governance-code.jpg",
    coverImageAlt:
      "Geometric corporate illustration of building blocks and legal documents with stark black, white, and crimson editorial accents.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-24T08:00:00.000Z",
  },
  {
    id: "post-commercial-disputes-digital-age",
    slug: "navigating-commercial-disputes-digital-age",
    title: "Navigating Commercial Disputes in the Digital Age",
    excerpt:
      "An examination of recent precedents regarding electronic evidence admissibility in high-stakes commercial litigation.",
    content: [
      "High-stakes commercial disputes increasingly turn on digital trails: automated ledger entries, cross-border email threads, and encrypted messaging records. Trial teams must prepare evidentiary foundations from the earliest stage of dispute resolution.",
      "Recent appellate precedents underscore that parties who neglect statutory authentication protocols risk exclusion of decisive records, regardless of their probative value.",
    ].join("\n\n"),
    authorName: "Emeka Nnamdi",
    category: bySlug("litigation"),
    coverImageUrl: "/images/article/related-commercial-disputes.jpg",
    coverImageAlt:
      "Minimalist photograph of an empty courtroom bench with dramatic shadows and structural clarity.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-10T09:00:00.000Z",
  },
  {
    id: "post-protecting-software-algorithms",
    slug: "protecting-software-algorithms-new-frontier",
    title: "Protecting Software Algorithms: A New Frontier",
    excerpt:
      "Strategies for securing patents for complex software architectures amidst shifting regulatory definitions.",
    content: [
      "As Nigerian technology companies export proprietary platforms globally, safeguarding underlying algorithms and system architectures demands a layered strategy spanning copyright, trade secrets, and targeted patent filings.",
      "Counsel should evaluate patent eligibility criteria across key commercial jurisdictions early in product development to avoid accidental statutory disclosure bars.",
    ].join("\n\n"),
    authorName: "Folashade Ogunleye",
    category: bySlug("intellectual-property"),
    coverImageUrl: "/images/article/related-software-ip.jpg",
    coverImageAlt:
      "Geometric visualization of intellectual property rights featuring interlocking rings and a stylized patent document.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-08T09:00:00.000Z",
  },
  {
    id: "post-ma-structuring-cross-border-tech",
    slug: "ma-structuring-cross-border-tech-acquisitions",
    title: "M&A Structuring for Cross-Border Tech Acquisitions",
    excerpt:
      "Key considerations for minimizing tax liabilities and regulatory exposure when acquiring international tech assets.",
    content: [
      "Cross-border technology acquisitions involve interlocking regulatory clearances, intellectual property assignment formalities, and careful tax structuring across holding and operating jurisdictions.",
      "Early alignment on FCCPC merger thresholds, data-transfer restrictions under the NDPA 2023, and escrow holdbacks reduces closing friction and post-merger litigation risk.",
    ].join("\n\n"),
    authorName: "Oluwaseun Adeleke",
    category: bySlug("corporate"),
    coverImageUrl: "/images/article/related-ma-structuring.jpg",
    coverImageAlt:
      "High-contrast photograph of hands signing a formal legal contract with a fountain pen.",
    mediaType: "image",
    isFeatured: false,
    isTopBrief: false,
    topBriefRank: null,
    publishedAt: "2024-10-03T09:00:00.000Z",
  },
  {
    id: "post-cybercrime-act-2015",
    slug: "cybercrime-act-2015-recent-convictions-precedents",
    title: "Cybercrime Act 2015: Recent Convictions and Precedents",
    excerpt:
      "A survey of recent judicial interpretations of the Cybercrimes (Prohibition, Prevention, etc.) Act 2015 and the 2024 Amendment.",
    content: [
      "Following the 2024 amendments to the Cybercrimes Act, courts have sharpened their scrutiny of prosecution charges, electronic attribution evidence, and sentencing proportionality.",
      "Practitioners must distinguish narrowly tailored fraud and identity-theft offences from overbroad speech-related allegations scrutinized under regional and constitutional free expression standards.",
    ].join("\n\n"),
    authorName: "Emeka Nnamdi",
    category: bySlug("criminal"),
    coverImageUrl: null,
    coverImageAlt: null,
    mediaType: "image",
    isFeatured: false,
    isTopBrief: true,
    topBriefRank: 3,
    publishedAt: "2024-08-19T09:00:00.000Z",
  },
];
