import type { BriefContent, PositionBrief } from '../types/brief.ts';

interface OfflineTemplate {
  key: string;
  matchCountries: string[];
  matchKeywords: string[];
  country: string;
  committee: string;
  agenda: string;
  conferenceName: string;
  content: BriefContent;
}

const OFFLINE_TEMPLATES: OfflineTemplate[] = [
  {
    key: 'france-unsc-laws',
    matchCountries: ['france'],
    matchKeywords: ['autonomous', 'laws', 'weapon', 'ai', 'lethal'],
    country: 'France',
    committee: 'UNSC — United Nations Security Council',
    agenda: 'Governance of Lethal Autonomous Weapons Systems (LAWS)',
    conferenceName: 'Geneva Collegiate MUN',
    content: {
      stanceSummary: [
        'France favors a balanced, legally grounded framework regulating autonomous weapon systems without banning legitimate dual-use defense innovation.',
        'Paris insists that International Humanitarian Law (IHL) already applies fully to AI-enabled systems and rejects claims of a total legal vacuum.',
        'Human responsibility and chain-of-command accountability must stay clearly defined at every deployment stage.',
        'France advocates a two-tier model: prohibit fully autonomous systems unable to comply with IHL, and regulate all other systems through strict operational safeguards.',
        'As a P5 member with advanced European defense ties, France resists sweeping moratoriums that weaken deterrence while rivals continue fielding capabilities.',
        'It prefers technical norms anchored in the Convention on Certain Conventional Weapons (CCW) alongside Security Council transparency measures.',
      ],
      corePrioritiesAndRedLines: [
        {
          kind: 'priority',
          text: 'Codify a two-tier framework distinguishing prohibited uncontrollable systems from regulated military AI with human supervision.',
        },
        {
          kind: 'priority',
          text: 'Establish shared verification standards, national legal reviews under Article 36 of Additional Protocol I, and incident reporting channels.',
        },
        {
          kind: 'priority',
          text: 'Protect responsible European R&D and NATO interoperability while improving civilian protection guarantees.',
        },
        {
          kind: 'priority',
          text: 'Promote a joint political declaration reinforcing meaningful human accountability in targeting cycles.',
        },
        {
          kind: 'red_line',
          text: 'Will not accept a blanket ban covering defensive missile interception, cyber defense, or human-in-the-loop automated systems.',
        },
        {
          kind: 'red_line',
          text: 'Opposes creating an unmandated UN policing body that compromises classified defense testing architectures.',
        },
        {
          kind: 'red_line',
          text: 'Rejects text assigning criminal liability to software algorithms rather than state commanders and operators.',
        },
      ],
      policiesAndActions: [
        {
          stance: 'for',
          title: 'UN GGE Guiding Principles & Two-Tier Proposal',
          detail: 'Co-sponsored the 11 CCW Guiding Principles on LAWS and backed a European two-tier regulatory framework banning fully uncontrollable systems while regulating human-supervised capabilities.',
        },
        {
          stance: 'for',
          title: 'Joint Franco-German Political Declaration Proposals',
          detail: 'Advocated binding political commitments reinforcing human command responsibility and International Humanitarian Law compliance inside the CCW Group of Governmental Experts.',
        },
        {
          stance: 'mixed',
          title: 'Article 36 National Weapons Reviews',
          detail: 'Conducts domestic legal reviews of new defense technologies while keeping classified testing architectures outside multilateral inspection panels.',
        },
        {
          stance: 'against',
          title: 'Rejection of Blanket Lethal Autonomy Ban Treaty',
          detail: 'Opposed calls by humanitarian disarmament coalitions for an immediate sweeping ban covering defensive interception and dual-use AI research.',
        },
      ],
      naturalAllies: [
        {
          bloc: 'EU & Transatlantic Pragmatists',
          angle: 'Support two-tier IHL-based regulation paired with strict human accountability and operational testing standards.',
          countries: ['Germany', 'United Kingdom', 'Italy', 'Netherlands', 'Poland'],
        },
        {
          bloc: 'Indo-Pacific Innovation Partners',
          angle: 'Back risk-based governance that preserves deterrence and avoids sweeping moratoriums.',
          countries: ['Japan', 'Republic of Korea', 'Australia', 'Singapore'],
        },
        {
          bloc: 'Conditional Bridge-Builders',
          angle: 'Seek binding clarity on civilian harm while staying open to phased political commitments.',
          countries: ['Canada', 'Sweden', 'Switzerland'],
        },
      ],
      likelyTensions: [
        {
          country: 'United States',
          tension: 'Prefers non-binding declarations and fears premature treaty language could restrict military readiness.',
          votingAngle: 'Likely to soften binding verbs or push for CCW referral instead of Council mandates.',
        },
        {
          country: 'Russian Federation',
          tension: 'Blocks Western-backed transparency mechanisms and questions outside oversight of defense AI.',
          votingAngle: 'Likely to abstain or veto enforcement clauses tied to independent verification panels.',
        },
        {
          country: 'China',
          tension: 'Publicly endorses selective use bans while expanding autonomous development; resists invasive inspection norms.',
          votingAngle: 'May demand reciprocity provisions and limit scope strictly to battlefield deployment.',
        },
        {
          country: 'Austria',
          tension: 'Leads the coalition pushing for an immediate legally binding prohibition treaty.',
          votingAngle: 'Will press for strong ban language and view two-tier clauses as insufficient.',
        },
        {
          country: 'Costa Rica',
          tension: 'Champions humanitarian disarmament timelines similar to nuclear and cluster munition treaties.',
          votingAngle: 'Unlikely to co-sponsor unless clear prohibitions on anti-personnel autonomy remain.',
        },
      ],
      openingFraming:
        'France believes the question is not whether machines should replace conscience, but how this Council anchors emerging military autonomy firmly inside human command and international law.',
    },
  },
  {
    key: 'brazil-unep-plastics',
    matchCountries: ['brazil'],
    matchKeywords: ['plastic', 'marine', 'pollution', 'unep', 'environment', 'waste'],
    country: 'Brazil',
    committee: 'UNEP — UN Environment Assembly',
    agenda: 'Legally Binding Instrument on Plastic Pollution and Marine Litter',
    conferenceName: 'Rio Diplomatic Forum',
    content: {
      stanceSummary: [
        'Brazil strongly supports an ambitious, legally binding global treaty covering the full life cycle of plastics rather than downstream waste cleanup alone.',
        'Brasília links marine litter reduction to circular economy financing, technology transfer, and a just transition for informal waste pickers.',
        'As a major agricultural and bio-economy exporter, Brazil champions renewable, recyclable alternatives alongside domestic recycling standards.',
        'It insists developing nations must receive predictable funding before committing to strict production caps or rapid polymer phase-outs.',
        'Brazil positions itself as a diplomatic bridge between the High Ambition Coalition and Global South industrial economies.',
      ],
      corePrioritiesAndRedLines: [
        {
          kind: 'priority',
          text: 'Adopt a full life-cycle treaty addressing product design, toxic additives, extended producer responsibility, and marine recovery.',
        },
        {
          kind: 'priority',
          text: 'Integrate informal waste-picker cooperatives explicitly into national transition plans with social protections.',
        },
        {
          kind: 'priority',
          text: 'Establish a dedicated multilateral implementation fund supporting recycling infrastructure across developing regions.',
        },
        {
          kind: 'priority',
          text: 'Encourage harmonized definitions for compostable and bio-based polymers backed by transparent labeling.',
        },
        {
          kind: 'red_line',
          text: 'Opposes uniform global polymer caps that ignore common but differentiated responsibilities (CBDR).',
        },
        {
          kind: 'red_line',
          text: 'Rejects unilateral border trade bans disguised as environmental compliance rules without technical assistance.',
        },
        {
          kind: 'red_line',
          text: 'Will not endorse voluntary-only national pledges detached from binding financing commitments.',
        },
      ],
      policiesAndActions: [
        {
          stance: 'for',
          title: 'National Solid Waste Policy (PNRS)',
          detail: 'Enacted federal extended producer responsibility and legally recognized informal waste-picker cooperatives inside municipal recycling chains.',
        },
        {
          stance: 'for',
          title: 'UNEA Resolution Supporting Global Plastics Treaty',
          detail: 'Backed launching Intergovernmental Negotiating Committee (INC) talks for an international legally binding instrument covering marine and land-based plastic pollution.',
        },
        {
          stance: 'mixed',
          title: 'Bio-Economy & Industrial Transition Stance',
          detail: 'Promotes recyclable and bio-based alternatives while resisting rigid upstream production caps without dedicated multilateral transition financing.',
        },
        {
          stance: 'against',
          title: 'Opposition to Unilateral Trade Restrictions',
          detail: 'Pushed back against environmental import barriers lacking technology transfer and differentiated timelines for developing economies.',
        },
      ],
      naturalAllies: [
        {
          bloc: 'Latin America & Caribbean Bridge Group',
          angle: 'Align on just transition protections, biodiversity links, and predictable financing.',
          countries: ['Colombia', 'Chile', 'Mexico', 'Costa Rica', 'Peru'],
        },
        {
          bloc: 'High Ambition Treaty Supporters',
          angle: 'Share support for legally binding design standards and elimination of problematic single-use plastics.',
          countries: ['Norway', 'Germany', 'France', 'Kenya', 'Canada'],
        },
        {
          bloc: 'Emerging Economy Circular Partners',
          angle: 'Prioritize waste infrastructure financing and sustainable bio-economy growth.',
          countries: ['South Africa', 'Indonesia', 'Thailand'],
        },
      ],
      likelyTensions: [
        {
          country: 'Saudi Arabia',
          tension: 'Strongly resists upstream caps on primary plastic polymers tied to petrochemical exports.',
          votingAngle: 'Will push for waste-management-only focus and consensus voting rules.',
        },
        {
          country: 'Iran',
          tension: 'Opposes binding production cuts and favors nationally determined action without compliance penalties.',
          votingAngle: 'Likely to align against strict annexes restricting polymer output.',
        },
        {
          country: 'United States',
          tension: 'Favors flexible national plans over centralized mandatory production caps and new dedicated funds.',
          votingAngle: 'May condition support on existing funding channels like the Global Environment Facility.',
        },
        {
          country: 'India',
          tension: 'Shares CBDR principles but cautions against aggressive timelines that raise packaging costs for low-income markets.',
          votingAngle: 'Open to cooperation on financing and design rules, cautious on hard upstream targets.',
        },
      ],
      openingFraming:
        'Brazil calls on this Assembly to match ecological urgency with economic fairness, binding the full life cycle of plastics to financed transitions that leave neither oceans nor waste workers behind.',
    },
  },
  {
    key: 'japan-disec-space',
    matchCountries: ['japan'],
    matchKeywords: ['space', 'paros', 'satellite', 'orbit', 'debris', 'disec', 'asat'],
    country: 'Japan',
    committee: 'DISEC — UNGA First Committee',
    agenda: 'Preventing an Arms Race in Outer Space (PAROS)',
    conferenceName: 'Tokyo MUN Assembly',
    content: {
      stanceSummary: [
        'Japan treats outer space as essential critical infrastructure for disaster warning, navigation, maritime monitoring, and economic stability.',
        'Tokyo champions pragmatic, behavior-based norms of responsible space conduct over unverifiable hardware bans.',
        'Japan backs a permanent global commitment to refrain from destructive direct-ascent anti-satellite (ASAT) missile tests.',
        'It emphasizes space situational awareness (SSA) data sharing and debris mitigation guidelines as practical confidence-building steps.',
        'Working closely with allies, Japan rejects draft treaties that fail to define verifiable limits on ground-based or dual-use counter-space capabilities.',
      ],
      corePrioritiesAndRedLines: [
        {
          kind: 'priority',
          text: 'Universalize the moratorium on destructive direct-ascent ASAT missile testing that creates long-lived orbital debris.',
        },
        {
          kind: 'priority',
          text: 'Expand voluntary transparency notifications, advance launch alerts, and shared collision-avoidance telemetry.',
        },
        {
          kind: 'priority',
          text: 'Promote safe rendezvous and proximity operation rules to prevent miscalculation near critical satellites.',
        },
        {
          kind: 'priority',
          text: 'Support capacity building for emerging spacefaring states adhering to UN Long-Term Sustainability guidelines.',
        },
        {
          kind: 'red_line',
          text: 'Will not sign ambiguous treaties that leave ground-based ASAT missiles unregulated while restricting orbital defense systems.',
        },
        {
          kind: 'red_line',
          text: 'Rejects clauses limiting legitimate commercial satellite constellations or sovereign reconnaissance for self-defense.',
        },
        {
          kind: 'red_line',
          text: 'Opposes verification regimes lacking neutral technical attribution for cyber or electronic jamming events.',
        },
      ],
      policiesAndActions: [
        {
          stance: 'for',
          title: 'Commitment Against Destructive Direct-Ascent ASAT Tests',
          detail: 'Formally joined the international pledge to halt debris-generating direct-ascent anti-satellite missile tests and co-sponsored corresponding UNGA First Committee resolutions.',
        },
        {
          stance: 'for',
          title: 'Space Debris Mitigation & SSA Cooperation',
          detail: 'Operates JAXA orbital tracking partnerships and champions UN Long-Term Sustainability (LTS) guidelines for commercial and civilian satellite operators.',
        },
        {
          stance: 'mixed',
          title: 'Basic Space Law Defense Revisions',
          detail: 'Maintains peaceful-use principles while expanding dual-use satellite capabilities for maritime awareness, disaster warning, and alliance deterrence.',
        },
        {
          stance: 'against',
          title: 'Votes Against the Draft PPWT Placement Treaty',
          detail: 'Opposed Russo-Chinese treaty drafts in DISEC and the CD on grounds they fail to verify or cover ground-based counter-space missiles.',
        },
      ],
      naturalAllies: [
        {
          bloc: 'Responsible Space Behaviors Coalition',
          angle: 'Advocate ASAT testing bans, debris mitigation, and operational norms of conduct.',
          countries: ['United States', 'Australia', 'United Kingdom', 'Canada', 'Republic of Korea'],
        },
        {
          bloc: 'European Space Governance Group',
          angle: 'Back structured transparency measures, UN sustainability rules, and predictable orbital access.',
          countries: ['France', 'Germany', 'Italy', 'Sweden', 'Finland'],
        },
        {
          bloc: 'Asia-Pacific Disaster & Satellite Users',
          angle: 'Depend on interference-free civilian satellites for weather, maritime, and telecommunications resilience.',
          countries: ['Philippines', 'Singapore', 'Indonesia', 'New Zealand'],
        },
      ],
      likelyTensions: [
        {
          country: 'Russian Federation',
          tension: 'Promotes the PPWT draft treaty prohibiting weapon placement in orbit while opposing Western behavioral norm frameworks.',
          votingAngle: 'Likely to vote against norm-first resolutions and press for binding placement bans.',
        },
        {
          country: 'China',
          tension: 'Pairs support for space treaties with concern over allied orbital defense cooperation and missile-tracking constellations.',
          votingAngle: 'Likely to insist on no-first-placement language and question Western SSA sharing terms.',
        },
        {
          country: 'India',
          tension: 'Values strategic autonomy after its own 2019 ASAT demonstration and resists permanent restrictions lacking parity.',
          votingAngle: 'May abstain on binding ASAT moratoria while backing debris mitigation best practices.',
        },
        {
          country: 'Brazil',
          tension: 'Seeks equitable orbital slots and worries major-power security blocs marginalize developing space users.',
          votingAngle: 'Supports disarmament in principle but demands non-discriminatory technology access.',
        },
      ],
      openingFraming:
        'For Japan, preserving a stable orbit begins with observable conduct—halting debris-generating tests and building transparent rules that protect every nation’s access to space.',
    },
  },
  {
    key: 'india-who-pandemic',
    matchCountries: ['india'],
    matchKeywords: ['who', 'pandemic', 'health', 'vaccine', 'medicine', 'supply', 'medical'],
    country: 'India',
    committee: 'WHO — World Health Organization',
    agenda: 'Equitable Access to Medical Countermeasures and Pandemic Preparedness',
    conferenceName: 'New Delhi Youth Summit',
    content: {
      stanceSummary: [
        'India leverages its role as a major global producer of vaccines and generic medicines to advocate affordable, diversified manufacturing.',
        'New Delhi stresses that health emergencies require resilient regional supply hubs across the Global South, not concentration in a few exporters.',
        'India supports faster pathogen-sharing paired explicitly with guaranteed benefit-sharing of resulting diagnostics, therapeutics, and vaccines.',
        'It favors strengthening domestic surveillance and cold-chain logistics through concessional financing and technical partnerships.',
        'India carefully balances global equity commitments with sovereign control over national public health procurement and regulatory review.',
      ],
      corePrioritiesAndRedLines: [
        {
          kind: 'priority',
          text: 'Link Pathogen Access and Benefit-Sharing (PABS) frameworks directly to affordable reserve allocations during declared emergencies.',
        },
        {
          kind: 'priority',
          text: 'Expand regional manufacturing hubs and voluntary technology licensing for vaccines, diagnostics, and active pharmaceutical ingredients.',
        },
        {
          kind: 'priority',
          text: 'Reduce trade bottlenecks on raw materials and medical precursors during cross-border outbreaks.',
        },
        {
          kind: 'priority',
          text: 'Scale interoperable digital health surveillance while honoring national data privacy statutes.',
        },
        {
          kind: 'red_line',
          text: 'Opposes unconditional pathogen data sharing unless equitable, time-bound access to finished countermeasures is guaranteed.',
        },
        {
          kind: 'red_line',
          text: 'Rejects punitive export restrictions that disrupt global generic supply chains relied upon by low-income states.',
        },
        {
          kind: 'red_line',
          text: 'Will not surrender sovereign emergency authorization authority to an external compliance committee.',
        },
      ],
      policiesAndActions: [
        {
          stance: 'for',
          title: 'Vaccine Maitri Global Supply Initiative',
          detail: 'Exported and donated tens of millions of vaccine doses alongside low-cost generic therapeutics to partner nations across Asia, Africa, and Latin America.',
        },
        {
          stance: 'for',
          title: 'WTO TRIPS Waiver Proposal',
          detail: 'Co-sponsored proposals with South Africa advocating temporary intellectual property flexibilities to expand pandemic medical countermeasure production.',
        },
        {
          stance: 'mixed',
          title: 'Temporary Pandemic Export Restrictions',
          detail: 'Halted certain vaccine exports during acute domestic surges before resuming international shipments, highlighting the tension between domestic need and global supply.',
        },
        {
          stance: 'against',
          title: 'Resistance to Unconditional Pathogen Sharing',
          detail: 'Opposes binding WHO requirements to share pathogen sequence data without guaranteed, affordable benefit-sharing of resulting medicines.',
        },
      ],
      naturalAllies: [
        {
          bloc: 'Global South Health Equity Group',
          angle: 'Champion affordable access, regional production capacity, and fair pathogen benefit-sharing.',
          countries: ['South Africa', 'Brazil', 'Indonesia', 'Kenya', 'Nigeria'],
        },
        {
          bloc: 'Generic Manufacturing & Access Partners',
          angle: 'Focus on resilient API supply routes, TRIPS flexibilities, and pooled procurement.',
          countries: ['Bangladesh', 'Thailand', 'Egypt', 'Vietnam'],
        },
        {
          bloc: 'Multilateral Preparedness Donors',
          angle: 'Support cold-chain upgrades, surveillance investments, and early-warning coordination.',
          countries: ['Norway', 'Japan', 'France', 'Spain'],
        },
      ],
      likelyTensions: [
        {
          country: 'Switzerland',
          tension: 'Defends strong intellectual property protections and resists broad compulsory licensing clauses.',
          votingAngle: 'Likely to soften IP waiver language toward voluntary partnerships only.',
        },
        {
          country: 'Germany',
          tension: 'Backs multilateral preparedness funds while protecting biopharma innovation incentives.',
          votingAngle: 'May amend mandatory technology-transfer obligations into incentivized mechanisms.',
        },
        {
          country: 'United States',
          tension: 'Prefers bilateral assistance and flexible donor pledges over binding global allocation quotas.',
          votingAngle: 'Likely to resist automatic percentage reserves under WHO-managed PABS pools.',
        },
        {
          country: 'China',
          tension: 'Shares Global South rhetoric yet approaches external rapid-inspection and outbreak transparency mandates cautiously.',
          votingAngle: 'Supports manufacturing cooperation while trimming mandatory early-access verification clauses.',
        },
      ],
      openingFraming:
        'India urges this Assembly to replace charity-driven crisis response with permanent regional manufacturing and fair benefit-sharing, because pandemic resilience is indivisible.',
    },
  },
  {
    key: 'afghanistan-csw-women',
    matchCountries: ['afghanistan'],
    matchKeywords: ['women', 'girl', 'gender', 'csw', 'education', 'rights'],
    country: 'Afghanistan',
    committee: 'CSW — Commission on the Status of Women',
    agenda: 'Protecting Access to Education and Public Participation for Women and Girls',
    conferenceName: 'Geneva Collegiate MUN',
    content: {
      stanceSummary: [
        'On a heavily criticized portfolio like this, do not back down or apologize out of character—polarization is key to controlling the floor.',
        'Because opposing blocs will target your stance from minute one, holding a firm, sharply framed line forces the room to react to you instead of sidelining your delegation.',
        'Center your argument on sovereign jurisdiction, UN Charter Article 2(7) non-interference, and the failure of punitive sanctions to improve daily conditions on the ground.',
        'Expose perceived double standards by demanding consistent scrutiny across all regions rather than singling out Afghanistan for symbolic condemnation.',
        'Frame dialogue as contingent on unfreezing national reserves, restoring development aid, and respecting domestic institutional authority rather than external ultimatums.',
        'Use firm parliamentary discipline: invite Points of Information, answer attacks calmly with counter-questions on sanction harm, and keep debate orbiting your framing.',
      ],
      corePrioritiesAndRedLines: [
        {
          kind: 'priority',
          text: 'Use strategic polarization early in the General Speakers List to define the debate as sovereignty and humanitarian reality versus coercive external lecturing.',
        },
        {
          kind: 'priority',
          text: 'Demand the immediate lifting of asset freezes and unilateral sanctions that worsen poverty, healthcare access, and household stability.',
        },
        {
          kind: 'priority',
          text: 'Push opposing delegations onto the defensive by asking what tangible material aid their condemnatory resolutions deliver without direct engagement.',
        },
        {
          kind: 'priority',
          text: 'Keep every response poised and strictly parliamentary so your firmness reads as commanding floor control rather than emotional deflection.',
        },
        {
          kind: 'red_line',
          text: 'Do not concede ground by endorsing externally drafted condemnatory clauses, apologies, or compliance tribunals that erode character.',
        },
        {
          kind: 'red_line',
          text: 'Reject intrusive monitoring mandates, naming-and-shaming annexes, or aid conditionality dictated without domestic consent.',
        },
        {
          kind: 'red_line',
          text: 'Refuse language that treats non-engagement and diplomatic isolation as viable policy tools.',
        },
      ],
      policiesAndActions: [
        {
          stance: 'against',
          title: 'Restrictions on Girls’ Secondary & University Education',
          detail: 'De facto authorities suspended girls’ secondary schooling and barred women from universities, drawing condemnation in UNGA, HRC, and CSW debates.',
        },
        {
          stance: 'against',
          title: 'Limits on Women’s Employment & NGO Participation',
          detail: 'Issued decrees restricting Afghan women from working with local and international NGOs and limiting participation in public offices and public spaces.',
        },
        {
          stance: 'mixed',
          title: 'Participation in UN-Led Humanitarian Access Talks',
          detail: 'Engaged selectively on technical humanitarian delivery, counter-narcotics, and Doha-process discussions while rejecting political recognition conditions.',
        },
        {
          stance: 'mixed',
          title: 'Historical CEDAW Ratification vs. Current Enforcement',
          detail: 'Afghanistan ratified CEDAW without reservations in 2003, creating a sharp contrast that opposing blocs regularly cite against current domestic decrees.',
        },
      ],
      naturalAllies: [
        {
          bloc: 'Non-Interference & Sovereignty Advocates',
          angle: 'Resist politicized country-specific mandates and external enforcement clauses even when they disagree on domestic policy.',
          countries: ['Russian Federation', 'China', 'Iran'],
        },
        {
          bloc: 'Pragmatic Regional Engagement Partners',
          angle: 'Favor quiet diplomacy, border stability, and uninterrupted humanitarian aid over harsh isolationist sanctions.',
          countries: ['Pakistan', 'Qatar', 'Türkiye', 'Uzbekistan'],
        },
        {
          bloc: 'Selective Abstention / Anti-Sanctions Voices',
          angle: 'Skeptical of punitive aid cuts that disproportionately harm civilians and may soften harsh operative enforcement.',
          countries: ['Egypt', 'Saudi Arabia', 'India'],
        },
      ],
      likelyTensions: [
        {
          country: 'United States',
          tension: 'Drives strict recognition conditions and financial leverage tied directly to reversing domestic restrictions.',
          votingAngle: 'Will sponsor strong condemnatory clauses; counter by pressing on the civilian cost of frozen reserves.',
        },
        {
          country: 'France',
          tension: 'Leads European calls for firm accountability mechanisms and rejects normalizing bilateral engagement.',
          votingAngle: 'Likely to rally Western co-sponsors; challenge selective focus and ask for concrete humanitarian funding.',
        },
        {
          country: 'Canada',
          tension: 'Champions explicit treaty enforcement and rights-first conditionality on all international cooperation.',
          votingAngle: 'Will resist softer engagement amendments; use POIs to force debate onto actionable outcomes.',
        },
        {
          country: 'Germany',
          tension: 'Maintains diplomatic pressure linking multilateral aid frameworks to measurable domestic policy benchmarks.',
          votingAngle: 'Strong yes vote on critical resolutions; target pragmatic swing states rather than trying to flip Berlin.',
        },
        {
          country: 'Sweden',
          tension: 'Frames gender equality as a non-negotiable core criterion across all UN subsidiary bodies.',
          votingAngle: 'Unlikely to compromise on preamble language; leverage sharp contrast to dominate moderated caucus time.',
        },
      ],
      openingFraming:
        'Afghanistan will not sit silently while nations that froze our economy lecture this Chamber from afar—if you want genuine progress for our people, replace empty condemnation and sanctions with sovereign dialogue.',
    },
  },
];

function createGenericOfflineBrief(
  country: string,
  committee: string,
  agenda: string,
): BriefContent {
  const cleanCountry = country.trim() || 'Delegate State';
  const cleanCommittee = committee.trim() || 'United Nations Committee';
  const cleanAgenda = agenda.trim() || 'International Cooperation Framework';

  return {
    stanceSummary: [
      `${cleanCountry} approaches "${cleanAgenda}" through sovereign pragmatism, treaty continuity, and measurable multilateral outcomes.`,
      `Within ${cleanCommittee}, ${cleanCountry} favors incremental, verifiable agreements over broad declarative language lacking enforcement capacity.`,
      `The delegation emphasizes fair burden-sharing, technical capacity building, and transparent reporting across participating member states.`,
      `Economic resilience and protection of core national priorities guide how ${cleanCountry} evaluates operative funding and compliance clauses.`,
      `${cleanCountry} aims to bridge regional perspectives early in moderated caucuses to remain central to draft resolution merging.`,
    ],
    corePrioritiesAndRedLines: [
      {
        kind: 'priority',
        text: `Anchor action plans for ${cleanAgenda} inside existing UN mandates and recognized legal instruments.`,
      },
      {
        kind: 'priority',
        text: 'Establish predictable financing and technical assistance channels so implementation succeeds beyond high-income states.',
      },
      {
        kind: 'priority',
        text: 'Build measurable review milestones and voluntary national progress reports to sustain diplomatic momentum.',
      },
      {
        kind: 'priority',
        text: 'Protect critical supply chains, civilian welfare, and regional stability throughout proposed policy transitions.',
      },
      {
        kind: 'red_line',
        text: 'Will not accept binding compliance penalties or external monitoring bodies that bypass sovereign consent.',
      },
      {
        kind: 'red_line',
        text: 'Opposes unfunded mandates lacking balanced financial contributions or phased timelines.',
      },
      {
        kind: 'red_line',
        text: 'Rejects language assigning unilateral blame that stalls consensus drafting in committee.',
      },
    ],
    policiesAndActions: [
      {
        stance: 'for',
        title: `Multilateral Engagement in ${cleanCommittee}`,
        detail: `${cleanCountry} participates in working groups and favors consensus-building frameworks addressing ${cleanAgenda} through existing UN mandates.`,
      },
      {
        stance: 'mixed',
        title: 'Conditional Funding & Phased Commitments',
        detail: 'Balances support for global benchmarks with domestic implementation timelines and predictable international financing.',
      },
      {
        stance: 'against',
        title: 'Resistance to Unilateral Enforcement Clauses',
        detail: 'Consistently pushes back against binding punitive penalties or external monitoring bodies adopted without sovereign consent.',
      },
    ],
    naturalAllies: [
      {
        bloc: 'Pragmatic Consensus Coalition',
        angle: 'Prefer achievable, staged commitments tied to technical cooperation and clear review periods.',
        countries: ['Japan', 'Canada', 'Norway', 'Singapore', 'Switzerland'],
      },
      {
        bloc: 'Development & Equity Partners',
        angle: 'Focus on equitable financing, technology access, and phased national implementation.',
        countries: ['Brazil', 'India', 'Indonesia', 'South Africa', 'Mexico'],
      },
      {
        bloc: 'Institutional Rule-Makers',
        angle: 'Emphasize transparency, legal continuity, and interoperable reporting frameworks.',
        countries: ['France', 'Germany', 'United Kingdom', 'Australia'],
      },
    ],
    likelyTensions: [
      {
        country: 'United States',
        tension: 'Cautious about centralized binding oversight and prefers flexible voluntary frameworks.',
        votingAngle: 'Likely to amend strict funding obligations or weaken enforcement language.',
      },
      {
        country: 'Russian Federation',
        tension: 'Strongly defends procedural sovereignty and resists third-party verification mandates.',
        votingAngle: 'Likely to abstain or vote against invasive reporting mechanisms.',
      },
      {
        country: 'China',
        tension: 'Supports multilateral framing but guards against prescriptive domestic policy clauses.',
        votingAngle: 'Seeks sovereignty safeguards and balanced burden-sharing text.',
      },
      {
        country: 'Saudi Arabia',
        tension: 'Watches closely for economic spillover clauses affecting strategic export sectors.',
        votingAngle: 'May favor consensus-only phrasing and optional national pathways.',
      },
    ],
    openingFraming: `${cleanCountry} comes to ${cleanCommittee} ready to turn ambition into practical policy—combining clear international standards with respect for sovereign implementation capacity.`,
  };
}

export function buildOfflineSampleBrief(params: {
  country: string;
  committee: string;
  agenda: string;
  conferenceName?: string;
}): PositionBrief {
  const cLower = params.country.trim().toLowerCase();
  const aLower = `${params.agenda} ${params.committee}`.toLowerCase();

  const exactMatch = OFFLINE_TEMPLATES.find(
    (tpl) =>
      tpl.matchCountries.includes(cLower) &&
      tpl.matchKeywords.some((kw) => aLower.includes(kw)),
  );

  const keywordMatch =
    exactMatch ??
    OFFLINE_TEMPLATES.find((tpl) => tpl.matchKeywords.some((kw) => aLower.includes(kw)));

  const useMatched = exactMatch ?? (params.country.trim() === '' ? OFFLINE_TEMPLATES[0] : keywordMatch);
  const rawContent = useMatched
    ? exactMatch
      ? useMatched.content
      : createGenericOfflineBrief(
          params.country || useMatched.country,
          params.committee || useMatched.committee,
          params.agenda || useMatched.agenda,
        )
    : createGenericOfflineBrief(params.country, params.committee, params.agenda);

  // Strip the delegate's own country from ally/tension lists for cleanliness
  const selfLower = (params.country || '').trim().toLowerCase();
  const content: BriefContent = {
    ...rawContent,
    naturalAllies: rawContent.naturalAllies
      .map((group) => ({
        ...group,
        countries: group.countries.filter((name) => name.toLowerCase() !== selfLower),
      }))
      .filter((group) => group.countries.length > 0),
    likelyTensions: rawContent.likelyTensions.filter(
      (entry) => entry.country.toLowerCase() !== selfLower,
    ),
  };

  const now = new Date().toISOString();
  const id = `sample-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    country: params.country.trim() || (exactMatch?.country ?? 'France'),
    committee: params.committee.trim() || (exactMatch?.committee ?? 'UNSC — United Nations Security Council'),
    agenda: params.agenda.trim() || (exactMatch?.agenda ?? 'Governance of Lethal Autonomous Weapons Systems (LAWS)'),
    conferenceName: params.conferenceName?.trim() || exactMatch?.conferenceName || undefined,
    content,
    eliminatedCountries: [],
    source: {
      mode: 'offline_sample',
      label: 'Offline Sample Brief',
    },
    createdAt: now,
    updatedAt: now,
  };
}
