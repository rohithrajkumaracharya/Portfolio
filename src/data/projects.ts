export type ProjectCategory =
  | 'all'
  | 'structural'
  | 'buildings'
  | 'industrial'
  | 'safety-mep'
  | 'survey';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  num: string;
  id: string;
  title: string;
  subtitle: string;
  location: string;
  dateStatus: string;
  client: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  role: string;
  summary: string;
  keyMetrics: ProjectMetric[];
  specs: [string, string][];
  highlights: string[];
}

export interface FilterOption {
  id: ProjectCategory;
  label: string;
}

export interface CapabilityPillar {
  index: string;
  title: string;
  description: string;
  tags: string;
}

export interface DisciplineItem {
  index: string;
  title: string;
  description: string;
}

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDiEYXWnXPX1Ee5zmq8rcxOuhWN8dtNBKP76RHksuJsx3jaoSkPf-WyKQJhhxYNjFhzI-r1qCQQyV9rWPvFgAw-FofQTLMHttfxKUI2QJAuQCGvnbbP89dBQSsdHfiaiSwcUb7GE7xf3xF8N1Yv_MMcWQ3QPf8-gXQoCqkyP8qK7JjT0Wc29yCnWD8R9byXM0QtTyieEHfArKlrSiG-tl_KvaFN4d96ZzDBEQ5HT4P2KS5uV8kosy9i1A';

export const FILTER_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All (11)' },
  { id: 'structural', label: 'Structural' },
  { id: 'buildings', label: 'Residential & Healthcare' },
  { id: 'industrial', label: 'Industrial' },
  { id: 'safety-mep', label: 'Fire & MEP' },
  { id: 'survey', label: 'Survey' },
];

export const CAPABILITIES: CapabilityPillar[] = [
  {
    index: '01 — CAPABILITY',
    title: 'Consulting & Statutory Approvals',
    description:
      'Preparation and signatory certification for Department of Factories (DDF) industrial records, hospital clinical licensing sets, and municipal compliance drawings.',
    tags: '• DDF Licensing · Fire Approvals · As-Builts',
  },
  {
    index: '02 — CAPABILITY',
    title: 'Structural Design & Steel Detailing',
    description:
      'Mono-slope trusses, hollow tube profiles (SHS/RHS), industrial warehouse framing, multi-level egress additions, and detailed RCC connection schedules.',
    tags: '• IS 800 Detailing · Base Plates · Trusses',
  },
  {
    index: '03 — CAPABILITY',
    title: 'Site Execution & Civil Survey',
    description:
      'Direct turnkey execution for stepped stone foundations, plinth beam casting, precision column alignment, reduced level surveys, and high-voltage transmission lines.',
    tags: '• Foundation Casting · RL Level Control · Total Station',
  },
];

export const DISCIPLINES: DisciplineItem[] = [
  {
    index: 'Discipline 01',
    title: 'Steel Sheds & Warehousing',
    description:
      'From 30+ meter spans to mono-slope fabrication schedules and column anchorage design.',
  },
  {
    index: 'Discipline 02',
    title: 'Hospital Fire Licences',
    description:
      'Hydrant ring geometry, bilingual and trilingual egress drawings, and life-safety compliance.',
  },
  {
    index: 'Discipline 03',
    title: 'Industrial Plant P&IDs',
    description:
      'Petroleum fuel terminals, ethanol storage retrofits, ESD safety trips, and LT power SLDs.',
  },
  {
    index: 'Discipline 04',
    title: 'Foundation Execution',
    description:
      'Stepped stone masonry, PCC bed preparation, and precise plinth beam level coordination.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    num: '11',
    id: 'project-11',
    title: 'Steel Warehouse Shed, Jigani',
    subtitle: 'Mono-Slope Structural Steel Warehouse Design & Detailing',
    location: 'Jigani, Bengaluru',
    dateStatus: '25 October 2026 · Proposed',
    client: 'Private Client (Confidential)',
    category: 'structural',
    categoryLabel: 'Structural & Steel',
    role: 'Structural design, framing detailing, cross-sections & pedestals',
    summary:
      'Structural design and detailing of a proposed 3,865 sq ft mono-slope steel warehouse shed (32\'-9" c/c span × 118\' length) engineered with tubular hollow-section trusses, SHS columns, and M25 RCC pedestals.',
    keyMetrics: [
      { label: 'Footprint', value: '3,865 sq ft' },
      { label: 'Roof Slope', value: '6° Mono-Slope' },
      { label: 'Design Codes', value: 'IS 800 · IS 456' },
    ],
    specs: [
      ['Columns', 'SHS 132 × 132 × 3.2 mm square hollow pipes (two rows of seven)'],
      ['Eave Heights', '20\'-0" high side; 16\'-4" low side'],
      ['Roof System', '6° mono-slope; 0.45 mm TCT pre-painted Galvalume sheeting'],
      ['Truss Chords', '60 × 40 × 2 mm hollow chords; SHS 30 × 30 × 1.6 mm webs'],
      ['Purlins', 'RHS 60 × 40 purlins ≤ 1200 mm c/c with ISMB 125 longitudinal girders'],
      ['Base Plates', '11" × 18" × 16 mm plates on 50 mm non-shrink grout; 4×16 mm L-bolts'],
    ],
    highlights: [
      'Drainage-led 6° single-slope roof profile simplifies truss fabrication.',
      'ISMB 125 longitudinal eaves girders carry intermediate roof trusses.',
      'Coordinated base plate, anchor bolt, and RCC pedestal margin detailing.',
    ],
  },
  {
    num: '10',
    id: 'project-10',
    title: 'Staircase & Balcony Extension',
    subtitle: 'Five-Level Structural Steel Egress & Balcony Addition',
    location: 'HSR Layout, Bengaluru',
    dateStatus: '28 October 2026 · Proposed',
    client: 'Private Client (Confidential)',
    category: 'structural',
    categoryLabel: 'Structural & Steel',
    role: 'Structural drawings: staircase & balcony plans/sections & connections',
    summary:
      "Structural design and detailing for a 48'-tall external steel emergency staircase and cantilevered/column-supported balcony extension spanning from Basement to Fourth Floor.",
    keyMetrics: [
      { label: 'Height', value: '48\'-0" (5 Levels)' },
      { label: 'Steel Sections', value: '2×ISMC 150 & 200' },
      { label: 'RCC Footings', value: 'M20 / Fe500' },
    ],
    specs: [
      ['Levels', 'Basement to GF: 8\'; GF to 4F: 10\' per floor (48\' total)'],
      ['Columns', 'Built-up pairs of ISMC 150 channels'],
      ['Stair Flights', 'Two flights per floor with mid-landing; ISMC 200 stringers'],
      ['Anchorage', '12 mm MS base plate with 4 nos. 16 mm dia. anchor bolts to RCC beam'],
    ],
    highlights: [
      'Hybrid support combining external steel columns with anchors into existing RCC frame.',
      'Repetitive modular geometry optimizes workshop fabrication and rapid site erection.',
    ],
  },
  {
    num: '09',
    id: 'project-09',
    title: 'G+1 Residence: Vastu Planning',
    subtitle: 'Two-Storey Residential Architectural Planning & Drafting',
    location: 'Sagara, Karnataka',
    dateStatus: 'Proposed Residence',
    client: 'Private Client (Confidential)',
    category: 'buildings',
    categoryLabel: 'Residential & Healthcare',
    role: 'Architectural floor planning, Vastu spatial zoning, furniture layout',
    summary:
      'Ground and first floor architectural planning for a proposed G+1 family residence (~1,325 sq ft GF), integrating Vastu spatial principles with open-flow living zones.',
    keyMetrics: [
      { label: 'Ground Floor', value: '~1,325 sq ft' },
      { label: 'Configuration', value: '3 BHK + 2 Living' },
      { label: 'Orientation', value: 'North-Facing Entry' },
    ],
    specs: [
      ['Living & Dining', 'Living 20\'-9" × 13\'-6"; Dining 10\'-6" × 11\'-6"; Sit-Out 21\'-8" × 4\'-4"'],
      ['Rooms', 'Master Bed 16\' × 11\' (SW); Bed 2 16\' × 11\' (NW); Pooja (NE)'],
      ['Kitchen', 'Kitchen 12\'-6" × 8\'-7" (SE/East); Utility 14\'-4" × 7\'-6"'],
    ],
    highlights: [
      'Strict Vastu compliance: North entry, NE Pooja, SW Master Suite, and SE kitchen.',
      'Open-flow plan paired with built-in window seating and functional utility spaces.',
    ],
  },
  {
    num: '08',
    id: 'project-08',
    title: 'Hospital Building Documentation',
    subtitle: 'Multi-Storey Clinical Facility As-Existing Architectural & Structural Set',
    location: 'Mysuru, Karnataka',
    dateStatus: 'Existing Hospital · Engineer Signatory',
    client: 'Healthcare Facility (Confidential)',
    category: 'buildings',
    categoryLabel: 'Residential & Healthcare',
    role: 'Engineer signatory on existing building plan (site plan, 5 floor plans, elevation)',
    summary:
      'Comprehensive single-sheet as-existing documentation for a five-level healthcare facility (Basement parking + Ground + 3 Upper Floors, ~17.46 m × 18.3 m floor plate).',
    keyMetrics: [
      { label: 'Configuration', value: 'Basement + G + 3 Floors' },
      { label: 'Floor Plate', value: '17.46 m × 18.30 m' },
      { label: 'Critical Care', value: 'OT · PICU · Blood Bank' },
    ],
    specs: [
      ['Floors', 'Basement parking; GF OPD; 1F Inpatient; 2F Major OT/PICU; 3F Blood Bank'],
      ['Structure', 'RCC frame with M.S. truss roof superstructure over terrace'],
    ],
    highlights: [
      'Consolidated single-sheet submission record including site plan and 5 level plans.',
      'Signed and certified by Rohith Rajkumar Acharya for statutory clinical licensing.',
    ],
  },
  {
    num: '07',
    id: 'project-07',
    title: 'Hospital Layout & Fire Safety',
    subtitle: 'Fire Department Licence Hydrant Layout & Trilingual Evacuation Maps',
    location: 'Gokulam, Mysuru',
    dateStatus: 'Statutory Fire Licence Submission',
    client: 'Healthcare Facility (Confidential)',
    category: 'safety-mep',
    categoryLabel: 'Fire Safety & MEP',
    role: 'Fire hydrant layout, trilingual evacuation route maps & building documentation',
    summary:
      'Statutory fire protection and building layout package for an existing 1,596.59 sq m hospital across Ground, First, Second, and Terrace levels.',
    keyMetrics: [
      { label: 'Total Built-Up', value: '1,596.59 sq m' },
      { label: 'Configuration', value: 'G+2+Terrace' },
      { label: 'Languages', value: 'Trilingual Posters' },
    ],
    specs: [
      ['Fire Protection', 'Single & 2-way hydrants, hose reels, sprinklers, fire alarm panels'],
      ['Evacuation', 'Trilingual (Kannada, English, Hindi) floor-wise posters with safe assembly point'],
    ],
    highlights: [
      'Integrates medical ward zoning with unobstructed staircase and ramp egress corridors.',
      'Complete hydrant ring piping and external hookup mapped for fire department approval.',
    ],
  },
  {
    num: '06',
    id: 'project-06',
    title: 'Fuel Terminal: P&ID & Fire Layout',
    subtitle: 'Ethanol & HSD Storage Modification P&IDs and Foam/Hydrant Layout',
    location: 'Karnataka',
    dateStatus: 'Operating Fuel Terminal',
    client: 'Petroleum Company (Confidential)',
    category: 'industrial',
    categoryLabel: 'Industrial & Process',
    role: 'Process P&IDs, terminal layout & fire protection layout drawings',
    summary:
      'Coordinated engineering drawing package for modifications at an operating petroleum fuel terminal, covering ethanol tank integration, HSD P&IDs, and foam/water fire protection.',
    keyMetrics: [
      { label: 'Hydrocarbons', value: 'Ethanol & HSD' },
      { label: 'Control Logic', value: 'Redundant ESD Trips' },
      { label: 'Fire Safety', value: 'Foam / Hydrant Ring' },
    ],
    specs: [
      ['Tanks', 'New ethanol storage tank modification; HSD receipt & transfer pump headers'],
      ['Safety', 'ROSOV shut-off valves, dual level transmitters, and PLC automated trips'],
    ],
    highlights: [
      'High-level overfill protection interlocked directly to pump trips and valve closure.',
      'Clear dyke containment walls and foam solution distribution lines.',
    ],
  },
  {
    num: '05',
    id: 'project-05',
    title: 'Food Factory Power SLD',
    subtitle: '1,364.7 kW LT Power Control Centre Single Line Diagram',
    location: 'Mysuru District, Karnataka',
    dateStatus: '15 May 2026 · Ready-to-Eat Plant',
    client: 'Food Manufacturing Company',
    category: 'safety-mep',
    categoryLabel: 'Fire Safety & MEP',
    role: 'LT electrical single line diagram (SLD) for block PCC & downstream boards',
    summary:
      'LT power distribution single line diagram for a food processing plant PCC (1,364.7 kW + 50 kVA load), tracing feeders from the 1600 A incomer down to process DBs and lighting.',
    keyMetrics: [
      { label: 'Total Load', value: '1,364.7 kW + 50 kVA' },
      { label: 'Main Incomer', value: '1600 A (65 kA)' },
      { label: 'Busbar Rating', value: '1250 A TPN (50 kA)' },
    ],
    specs: [
      ['Main Busbar', '415 V, 1250 A TPN, 50 kA aluminium busbar'],
      ['Downstream', 'MPDB-1 (179 kW), Process DBs 1–8 (485 kW), SLDB lighting (76 kW), UPS 50 kVA'],
    ],
    highlights: [
      'Clear source-to-destination feeder hierarchy with multifunction metering and LOTO safety.',
      'Dedicated 50 kVA UPS and independent 18.1 kW emergency lighting distribution.',
    ],
  },
  {
    num: '04',
    id: 'project-04',
    title: 'Factory Emergency Evacuation Posters',
    subtitle: 'Seven Trilingual Campus Exit Route Maps (Admin Block & Shop Floor)',
    location: 'Mysuru, Karnataka',
    dateStatus: 'Industrial Manufacturing Campus',
    client: 'Industrial Company (Confidential)',
    category: 'safety-mep',
    categoryLabel: 'Fire Safety & MEP',
    role: 'Emergency evacuation poster drafting & safety wayfinding layout',
    summary:
      'Set of seven A3 emergency exit route posters for an active manufacturing facility, covering all five levels of the Administration Block and two Assembly Shop Floor stations.',
    keyMetrics: [
      { label: 'Drawing Set', value: '7 A3 Posters' },
      { label: 'Campus Scope', value: 'Admin + Shop Floor' },
      { label: 'Signage', value: 'Trilingual Kannada/Eng/Hin' },
    ],
    specs: [
      ['Coverage', 'Basement parking through 3rd Floor Admin + 2 Shop Floor stations'],
      ['Signage', 'Trilingual instructions in Kannada, English, and Hindi'],
    ],
    highlights: [
      'Consistent layout across all seven posters ensuring instant emergency orientation.',
      "Clear 'You are here' locator and dedicated muster point routing.",
    ],
  },
  {
    num: '03',
    id: 'project-03',
    title: 'Road Works & 33 kV Monopole Survey',
    subtitle: 'Seven-Stretch Road Level Control & 33 kV Angular Deviation Survey',
    location: 'Goa',
    dateStatus: 'Site Execution & Utility Survey',
    client: 'Private Client (Confidential)',
    category: 'survey',
    categoryLabel: 'Survey & Infrastructure',
    role: 'Site execution of road design (Part A); angular deviation survey for 33 kV line (Part B)',
    summary:
      'Dual civil infrastructure assignment in Goa comprising chainage-wise reduced level control across seven road stretches (R0 to R18) and angular deviation surveys across AP 1 to AP 7 for a 33 kV line.',
    keyMetrics: [
      { label: 'Road Network', value: '7 Stretches (to 175m)' },
      { label: 'Deviation Points', value: '7 Angle Points (AP1–7)' },
      { label: 'Survey Grid', value: '10m Chainage Intervals' },
    ],
    specs: [
      ['Road Levels', 'Stage-wise RL tracking before work, on WBM, and on finished BBM top'],
      ['Monopole Shift', 'Angle of deviation and cross-arm clearance verification for double-circuit 33 kV line'],
    ],
    highlights: [
      'Precise height-of-instrument levelling for pavement thickness and quantity billing.',
      'Conductor clearance and cross-arm angle geometry plotted with exact offsets.',
    ],
  },
  {
    num: '02',
    id: 'project-02',
    title: 'Villa Foundation & Column Execution',
    subtitle: 'Stepped Stone Masonry Substructure & RCC/Steel Column Site Execution',
    location: 'Hediyala, Karnataka',
    dateStatus: '5 May 2025 · Executed on Site',
    client: 'Private Client (Confidential)',
    category: 'structural',
    categoryLabel: 'Structural & Steel',
    role: 'All foundation work and single-point site execution of foundations & columns',
    summary:
      "Single-point site execution of all foundations, plinth beams, and RCC/steel columns for a 2,687 sq ft courtyard villa planned on a 53'-7\" × 53'-7\" structural grid.",
    keyMetrics: [
      { label: 'Built-Up Footprint', value: '2,687 sq ft' },
      { label: 'Substructure', value: 'Stepped SSM + PCC' },
      { label: 'Structural Framing', value: '28 RCC + SHS SC1' },
    ],
    specs: [
      ['Substructure', '4" PCC (1:4:8) at -1\'-6"; stepped SSM foundation (2\' lower & 1\'-6" upper steps)'],
      ['Beams & Columns', 'Continuous 9" × 18" plinth beams; 28 RCC columns + SHS 100×100×6 steel column'],
    ],
    highlights: [
      "Single-point responsibility establishing true datum (+4'-0\" plinth) and grid geometry.",
      'Pre-concreting alignment and casting of steel column anchor lugs into plinth beams.',
    ],
  },
  {
    num: '01',
    id: 'project-01',
    title: 'Factory As-Built Drawings for DDF',
    subtitle: 'Five-Sheet A0 Industrial Campus & Heavy-Engineering Machinery Record',
    location: 'Karnataka (Confidential Facility)',
    dateStatus: 'August 2020 · Statutory Submission',
    client: 'Heavy-Engineering Manufacturer',
    category: 'industrial',
    categoryLabel: 'Industrial & Process',
    role: 'Preparation of five A0 as-built architectural/structural & plant layout sheets',
    summary:
      'Comprehensive building-by-building as-built record of an operating heavy-engineering factory across five A0 sheets, documenting 30 lettered blocks and steel truss sheds up to 146 m.',
    keyMetrics: [
      { label: 'Campus Scope', value: '30 Lettered Blocks' },
      { label: 'Max Shed Span', value: 'Up to 146m L × 15.7m H' },
      { label: 'Dossier Format', value: '5 A0 Sheets (1:100/200)' },
    ],
    specs: [
      ['Structures', 'Single & multi-span M.S. truss sheds, 1–3 storey RCC blocks over SSM foundations'],
      ['Plant Schedules', 'Machinery schedules, overhead cranes, substation, and statutory safety facilities'],
    ],
    highlights: [
      'Block-wise letter referencing linking every floor plan, elevation, section, and machinery entry.',
      'Approved statutory record accepted for Department of Factories (DDF) licensing.',
    ],
  },
];
