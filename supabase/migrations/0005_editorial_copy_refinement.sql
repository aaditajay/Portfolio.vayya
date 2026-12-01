-- Phase B editorial rewrite & content consolidation across Supabase CMS draft tables.
-- Updates draft content only; preserves auth, RLS, grants, schema, resume_url, hidden
-- placeholder testimonials, and the live release (v6).

-- 1. Site settings & unified footer connect consolidation
update public.site_settings
set
  roles = array['Project Manager', 'Strategist', 'Product Builder']::text[],
  description = 'Aadit Ajay, Computer Science student, project manager, strategist and product builder. Roles, software products, events and initiatives.',
  seo_title = 'Aadit Ajay · Project Manager, Strategist & Product Builder',
  closing_eyebrow = 'Contact',
  closing_line = 'Got something that needs *doing?*',
  closing_ask = 'Projects, programmes, or teams that need clear direction. Let''s talk.';

-- 2. Home page sections
update public.page_sections
set
  title = 'Give me the moving pieces.',
  subtitle = 'I work across people, projects and technology, taking ideas from the first conversation to the point where things actually happen.'
where page_slug = 'home' and section_key = 'intro';

update public.page_sections
set
  eyebrow = 'Contact',
  title = 'Got something that needs *doing?*',
  subtitle = 'Projects, programmes, or teams that need clear direction. Let''s talk.'
where page_slug = 'home' and section_key = 'closing';

-- 3. Page copy (About, Experience, Projects, Events, Testimonials, Contact)
update public.page_copy
set
  seo_description = 'About Aadit Ajay: project management, community leadership and software product building across Kerala.',
  title = 'Between the idea and the *outcome.*',
  lede = 'Final-year Computer Science student in Kerala working across project operations, community programmes and software builds.',
  closing_line = null,
  extra = extra || jsonb_build_object(
    'openingTitle', 'I''m interested in what happens between an idea and its *execution.*',
    'openingParagraphs', jsonb_build_array(
      'I''m Aadit Ajay. I work across projects, communities and technology, often taking responsibility for making sure the different pieces come together.',
      'I enjoy figuring out what needs to happen, finding the people who can make it happen, and staying close enough to the work to see it through.'
    ),
    'openingPullQuote', 'People are the plan. The work is the proof.',
    'beliefs', jsonb_build_array(
      'Understand the problem first. Technology comes after.',
      'Good management is invisible when it works.',
      'Teams move faster when everyone knows what finished looks like.'
    ),
    'approach', jsonb_build_array(
      jsonb_build_object('title', 'Understand the goal', 'detail', 'Why does this need to happen, and what does finished actually look like?'),
      jsonb_build_object('title', 'Bring in the right people', 'detail', 'Who needs to be in the room, what tools do we have, and where are the gaps?'),
      jsonb_build_object('title', 'Build the structure', 'detail', 'Turn a loose idea into clear ownership, timelines and milestones everyone can follow.'),
      jsonb_build_object('title', 'Stay close to execution', 'detail', 'Keep people aligned, track dependencies and clear blockers before they stall the work.'),
      jsonb_build_object('title', 'Adapt early', 'detail', 'Catch drift when the plan meets reality and adjust without losing the core target.'),
      jsonb_build_object('title', 'Land the outcome', 'detail', 'Make sure the work ships cleanly and holds up after launch, not just on a checklist.')
    )
  )
where page_slug = 'about';

update public.page_copy
set
  seo_description = 'Experience across µLearn Foundation, µLearn SBC, IEEE SBCE, Assistrend AI and The Purple Movement.',
  lede = 'A record of the places I''ve worked, the roles I''ve taken on and the things I''ve helped move forward.',
  closing_line = null,
  extra = extra || jsonb_build_object('subtitle', 'Different organisations. Different responsibilities.')
where page_slug = 'experience';

update public.page_copy
set
  seo_description = 'Selected software builds by Aadit Ajay: Dark Netra, Njan Aara, The Pursuit of Hiring, Being Basheer and Zindasic.',
  title = 'Things I took from idea to *reality.*',
  lede = 'Some started with a problem. Others started with curiosity. Here''s what I built, why I built it and what went into making it work.',
  closing_line = null
where page_slug = 'projects';

update public.page_copy
set
  seo_description = 'Programmes, gatherings and initiatives coordinated or delivered by Aadit Ajay across Kerala, including Elevate 2026, Amuse 2026, Beyond:80 and Inside Series.',
  title = 'Good things don''t *organise themselves.*',
  lede = 'Programmes, gatherings and initiatives I''ve helped take from planning to execution. The work behind the event matters just as much as the event itself.',
  closing_line = null
where page_slug = 'events';

update public.page_copy
set
  title = 'The people who were *there.*',
  lede = 'A little about what working together actually looked like, told by the people who experienced it.',
  closing_line = null,
  extra = extra || jsonb_build_object(
    'emptyLede',
    'What working together actually looked like, told by the people who experienced it. Real quotes are being gathered and added here directly once confirmed.'
  )
where page_slug = 'testimonials';

update public.page_copy
set
  seo_description = 'Get in touch with Aadit Ajay about a project, programme, team or idea.',
  title = 'Got something that needs *doing?*',
  lede = E'A project, a programme, a team that needs direction, or an idea that needs someone to take it forward.\n\nLet''s talk.',
  closing_line = 'Always glad to hear what you''re *working on.*'
where page_slug = 'contact';

-- 4. Experience organisations & roles
update public.organisations
set
  description = 'A Section 8 non-profit and peer-learning network connecting students across Kerala with industry mentorship, skills and proof-of-work opportunities.',
  involvement = 'Moved from managing national social channels into district-wide chapter governance and core-team project delivery at Technopark.'
where slug = 'mulearn-foundation';

update public.organisations
set
  description = 'The student µLearn chapter at Sree Buddha College of Engineering, Pattoor, built around peer-led workshops and shipped student projects.',
  involvement = 'Stepped up from co-building the chapter''s event engine in year one to leading the 25-member executive committee.'
where slug = 'mulearn-sbc';

update public.organisations
set
  description = 'The student IEEE branch at Sree Buddha College of Engineering, encompassing technical chapters including the Industry Applications Society (IAS).',
  involvement = 'Started by turning around member engagement across the branch before moving on to chair the Industry Applications Society.'
where slug = 'ieee-sbce';

update public.organisations
set
  description = 'Product engineering team building the Assistrend software platform.',
  involvement = 'Embedded on the backend team during a three-month technical internship to ship core Python services.'
where slug = 'assistrend';

update public.organisations
set
  description = 'A student-led initiative in Kerala focused on youth leadership and cross-community collaboration.',
  involvement = 'Focused on programme architecture and operational decisions rather than day-of execution support.'
where slug = 'purple-movement';

update public.roles
set points = array[
  'Own delivery schedules for 2+ concurrent initiatives using Scrum and Kanban, coordinating milestones across 5+ cross-functional teams',
  'Standardised handoff and documentation workflows, cutting coordination overhead by ~30% across a 100+ member organisation'
]::text[]
where title = 'Project Management Intern'
  and organisation_id = (select id from public.organisations where slug = 'mulearn-foundation');

update public.roles
set points = array[
  'Run chapter operations across 5+ colleges in Alappuzha, mentoring and aligning 25+ campus leads',
  'Set quarterly OKRs and review cadence to keep 100+ execom members shipping on schedule'
]::text[]
where title = 'District Lead'
  and organisation_id = (select id from public.organisations where slug = 'mulearn-foundation');

update public.roles
set points = array[
  'Planned publishing calendars and campaign rollouts across 5+ official Foundation accounts',
  'Grew @mulearnofficial to 10,000+ followers (40%+ growth) across Instagram, LinkedIn and X using performance-led content planning'
]::text[]
where title = 'Digital Marketing Intern'
  and organisation_id = (select id from public.organisations where slug = 'mulearn-foundation');

update public.roles
set points = array[
  'Direct a 25-member executive committee supporting a 100+ active student community',
  'Design recurring campus programmes and technical workshops mapped to µLearn''s national tracks'
]::text[]
where title = 'Campus Lead'
  and organisation_id = (select id from public.organisations where slug = 'mulearn-sbc');

update public.roles
set points = array[
  'Built and ran a 30+ event annual calendar, tripling active student participation (3x)',
  'Lifted campus output past 250,000+ karma points, reaching 11th place out of 100+ campuses nationally'
]::text[]
where title = 'Campus Co-Lead'
  and organisation_id = (select id from public.organisations where slug = 'mulearn-sbc');

update public.roles
set points = array[
  'Lead a 40+ member technical society, owning programme planning and speaker partnerships',
  'Organise applied engineering sessions and workshops with 10+ industry professionals'
]::text[]
where title = 'Chairman'
  and organisation_id = (select id from public.organisations where slug = 'ieee-sbce');

update public.roles
set points = array[
  'Drove a 60% year-on-year rise in membership engagement through structured onboarding and follow-ups',
  'Coordinated 10+ cross-team branch events, increasing IEEE campus participation by 45%'
]::text[]
where title = 'Membership Development Coordinator'
  and organisation_id = (select id from public.organisations where slug = 'ieee-sbce');

update public.roles
set points = array[
  'Built and maintained Python backend APIs, server-side request workflows and core application services within the engineering team'
]::text[]
where title = 'Python Development Intern'
  and organisation_id = (select id from public.organisations where slug = 'assistrend');

update public.roles
set points = array[
  'Shaped programme strategy and execution plans for Beyond:80, convening 250+ delegates',
  'Supported coordination on AI + Compassion, a 24-hour global relay connecting 200+ leaders across 10+ countries'
]::text[]
where title = 'Strategic Lead'
  and organisation_id = (select id from public.organisations where slug = 'purple-movement');

-- 5. Projects
update public.projects
set
  intro = 'Scans suspicious links before you click them, combining machine learning with live threat intelligence.',
  problem = 'Phishing URLs look ordinary at a glance, and most people have no fast way to inspect a link beyond trusting a hunch.',
  what = 'A FastAPI service that extracts 20+ structural URL and HTML signals (subdomains, redirects, JavaScript behaviour and phishing patterns), classifies links into Safe, Suspicious or Malicious via XGBoost, and scores them alongside Google Safe Browsing and VirusTotal.',
  contribution = 'Architected the multi-layer feature pipeline, trained the XGBoost classifier and built the hybrid scoring API.'
where slug = 'dark-netra';

update public.projects
set
  intro = 'A fast, lightweight career exploration app built for students still narrowing down where they fit.',
  problem = 'Students are pushed to pick a path long before anyone shows them what day-to-day work across different domains involves.',
  what = 'A six-step guided flow mapping strengths across 10+ career domains using Groq, deployed serverlessly on Vercel with sub-2-second loads and zero backend infrastructure cost.',
  contribution = 'Scoped, designed and shipped the complete JavaScript application, Groq prompt logic and Vercel deployment.'
where slug = 'njan-aara';

update public.projects
set
  intro = 'Reads your actual resume and runs an adaptive mock interview tailored to your target level.',
  problem = 'Standard interview prep is generic, while real interviews test the specific claims on your resume with little structured feedback afterward.',
  what = 'Parses uploaded resumes with PyMuPDF, generates role-specific questions with Groq across 3 difficulty levels and scores responses against 5+ parameters. Built with a React frontend and a FastAPI backend on Railway.',
  contribution = 'Built the React UI, PyMuPDF resume parser, FastAPI backend and adaptive interview evaluation flow.'
where slug = 'the-pursuit-of-hiring';

update public.projects
set
  intro = 'Writes original verse in English, Malayalam and Hindi, shaped for regional voice rather than translated English.',
  problem = 'Creative AI tools default to English cadence and lose the rhythm and idiom native to Malayalam and Hindi writing.',
  what = 'A Next.js web app generating trilingual poetry with Groq, secured with Supabase OTP sign-in, PostgreSQL row-level security and a real-time public poem wall.',
  contribution = 'Engineered the Next.js frontend, Groq generation prompts, Supabase OTP auth flow and PostgreSQL data layer.'
where slug = 'being-basheer';

update public.projects
set
  intro = 'An offline Flutter music player made for friends, pairing each person with one chosen song and a custom tribute card.',
  problem = 'Streaming platforms revolve around algorithmic feeds when sometimes you just want a finite, shared shelf of songs tied to real people.',
  what = 'Zindasic: Favorites'' Favorites maps one track to each friend inside an offline Android player built with Flutter, featuring dynamic queues and 10+ custom UI card components.',
  contribution = 'Designed the mobile interface and built the Flutter player, custom friend card views and offline queue logic.'
where slug = 'zindasic';

-- 6. Events & Campus Initiatives (keeping placeholders & Elevate 2026 Core Coordinator fix)
update public.events
set
  about = 'A two-day closed gathering for selected µLearn Foundation interns and interest group leads at Technopark.',
  contribution = 'Co-led planning, session pacing and on-ground operations as part of the core coordination team across both days.'
where slug = 'amuse-2026';

update public.events
set
  about = 'µLearn Foundation''s two-track presence inside Huddle Global: Tech Unplugged, pairing founders with deep-tech mentors, and AI Evolve: Beyond Borders, linking regional AI builders with industry leaders.',
  contribution = 'Coordinated schedules and stakeholder flow across both tracks, connecting participating founders, mentors, student builders and visiting leaders.'
where slug = 'huddle-global-2026';

update public.events
set
  about = 'µLearn Foundation''s annual two-day leadership sprint bringing 100+ campus leads across Kerala together to align on systems, operations and campus strategy.',
  contribution = 'Handled end-to-end execution across venue logistics, cross-functional teams and two-day run-of-show delivery.'
where slug = 'mutate-2026';

update public.events
set
  role = 'Core Coordinator',
  about = 'An HR Evolve conclave bringing HR professionals and business leaders together around the future of work, talent and applied AI.',
  contribution = 'Served as Core Coordinator, overseeing end-to-end event operations and leading a dedicated digital team covering social media, the event website, digital promotions, on-screen visual content and print creatives.'
where slug = 'elevate-2026';

update public.events
set
  about = 'A flagship gathering under The Purple Movement that convened 250+ delegates in Trivandrum.',
  contribution = 'Defined the event strategy and programme structure for the 250+ delegate gathering as the movement''s Strategic Lead.'
where slug = 'beyond-80';

update public.events
set
  about = 'A 24-hour online global relay on human-centred AI engaging 200+ speakers and leaders across 10+ countries.',
  contribution = 'Supported relay planning and coordination during my term as Strategic Lead at The Purple Movement.'
where slug = 'ai-compassion';

update public.events
set
  about = 'A campus session series bringing engineers and practitioners from companies like Amazon and UST to SBCE for candid conversations about industry work.',
  contribution = 'Managed speaker outreach, student registration funnels (145 signups and 70+ attendees for Inside Amazon) and on-campus session hosting.'
where slug = 'inside-series';

update public.initiatives
set summary = 'Campus flagship centred on student project showcases, peer feedback and hands-on challenges.'
where name = 'Audere ''26';

update public.initiatives
set summary = 'Hands-on interface design and prototyping sprint introducing students to practical UI workflows.'
where name = 'UI Forge';

update public.initiatives
set summary = 'Applied campus workshop breaking down AI agent design, tool workflows and developer stacks.'
where name = 'Agents, Unplugged';

update public.initiatives
set summary = 'Onboarding kickoff introducing incoming students to µLearn SBC teams and project tracks.'
where name = 'µDawn ''26';
