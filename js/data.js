/* ══════════════════════════════════════════════════════════════
   SLGovTrack – data.js  (Enterprise Edition v3.0)
   Expanded dataset: 20 jobs, 14 categories, AI knowledge base,
   preparation resources, notifications, scraper sources
══════════════════════════════════════════════════════════════ */

/* ─── LIVE EXAM JOBS ─────────────────────────────────────── */
const JOBS = [
  {id:1,icon:'🏛️',title:'UPSC Civil Services (IAS/IPS) 2025',org:'Union Public Service Commission',cat:'upsc',type:'central',qual:'graduate',loc:'pan india',vac:1009,status:'closing',lastDate:'2025-06-20',posted:'2025-03-14',salary:'₹56,100–₹2,50,000/mo',views:28420,
    tags:['IAS','IPS','IFS','Group A','Civil Services'],
    overview:'The most prestigious examination in India, conducted by UPSC for recruitment to IAS, IPS, IFS and 22+ other Group A & B Central Services. Successful candidates become officers in the elite All India Services and serve at the highest levels of Indian governance.',
    elig:['Age: 21–32 years (SC/ST up to 37, OBC up to 35)','Bachelor\'s degree from any recognised university in any discipline','Indian Citizen | 6 attempts General, 9 OBC, Unlimited SC/ST till age limit','Both genders eligible, no physical standards for most services'],
    benefits:['Pay Level 10–17 (₹56,100–₹2,50,000)','Government bungalow + official vehicle + orderly staff','Medical coverage for entire family across India','Pension and gratuity | Foreign postings for IFS officers'],
    dates:{'Notification':'14 Feb 2025','Last Date':'20 Jun 2025','Prelims Exam':'25 May 2025','Mains Exam':'20 Sep 2025','Interview':'Jan–Mar 2026','Final Result':'Apr 2026'},
    steps:['Visit upsconline.nic.in and click "Online Application for Various Examinations of UPSC"','Fill Part-I registration: Name, DOB, address, nationality, contact details','Fill Part-II: Education, category, exam center preferences, photo ID','Upload passport photo (4x5cm, white background, JPG max 300KB), signature (2x7cm), photo ID proof','Pay ₹100 application fee via SBI Net Banking/Credit/Debit/UPI. SC/ST/Female/PwD/Ex-S – EXEMPTED','Review complete form, submit, and immediately download PDF confirmation. Store multiple copies.'],
    website:'https://upsc.gov.in',pdf:'https://upsc.gov.in/recruitment_notices.html'},

  {id:2,icon:'🏦',title:'SBI Clerk (Junior Associates) 2025',org:'State Bank of India',cat:'banking',type:'banking',qual:'graduate',loc:'pan india',vac:13735,status:'upcoming',lastDate:'2025-07-15',posted:'2025-04-01',salary:'₹17,900–₹47,920/mo',views:19230,
    tags:['Banking','Clerk','Customer Service','Public Sector Bank'],
    overview:'SBI Clerk recruitment for 13,735 Junior Associates (Customer Support & Sales) across all SBI circles including Ahmedabad, Bangalore, Bhopal, Chandigarh, Chennai, Kolkata, Mumbai, Delhi. Customer-facing banking role with excellent growth path.',
    elig:['Age: 20–28 years (as on 01-04-2025, category relaxation applicable)','Any graduate from recognised university with minimum aggregate','Proficiency in local state language of applied state (written + spoken)','Basic computer literacy and knowledge of common software'],
    benefits:['Basic Pay ₹17,900 + Annual increment of ₹1,000 + DA currently 50%+','Medical insurance for self, spouse, up to 2 children, and dependent parents','Provident Fund & NPS Pension Scheme','LTA every 4-year block | Subsidised home and vehicle loans'],
    dates:{'Notification':'01 Apr 2025','Last Date':'15 Jul 2025','Prelims Exam':'Sep 2025','Mains Exam':'Oct 2025','Provisional Allotment':'Jan 2026'},
    steps:['Visit sbi.co.in → Careers → Latest Announcements → Clerk 2025','Click Apply Online – register with a unique email and active mobile number','Fill personal (Aadhaar linked), educational, category details carefully','Upload photo (200x230 pixels, JPG, 20–50KB), signature (140x60px, 10–20KB)','Pay ₹750 application fee (General/OBC/EWS). SC/ST/PwD – Exempt from fee','Download final confirmation PDF – you\'ll need it for admit card and document verification'],
    website:'https://sbi.co.in/web/careers',pdf:'https://sbi.co.in'},

  {id:3,icon:'🚂',title:'RRB NTPC 2025 – 11,558 Posts',org:'Railway Recruitment Board',cat:'railways',type:'central',qual:'graduate',loc:'pan india',vac:11558,status:'upcoming',lastDate:'2025-07-30',posted:'2025-03-28',salary:'₹19,900–₹35,400/mo',views:22100,
    tags:['Railways','NTPC','Graduate Level','Non-Technical'],
    overview:'RRB NTPC (Non-Technical Popular Categories) recruitment for 11,558 posts across Graduate and Undergraduate levels. Posts include Junior Clerk, Accounts Clerk, Traffic Assistant, Goods Guard, Senior Ticket Clerk, and Junior Time Keeper across all Indian Railway zones.',
    elig:['Age: 18–33 years (category-wise relaxation as per government norms)','Graduation from recognised university for Level 2, 3, 5, 6 posts','Class 12 pass for Level 2 junior posts (Accounts Clerk, Junior Time Keeper)','Medically fit per Railway Fitness Standards (A1/B1/B2 vision category)'],
    benefits:['Pay Level 2–6 (₹19,900–₹35,400) as per 7th CPC','Free Privilege Pass for self and family for unlimited railway travel','Railway staff quarters allocation wherever available','Complete railway hospital medical facilities | Pension + DCRG'],
    dates:{'Notification':'20 Feb 2025','Last Date':'30 Jul 2025','CBT Stage 1':'Aug–Sep 2025','CBT Stage 2':'Dec 2025','Document Verification':'Mar 2026'},
    steps:['Visit your regional RRB website (rrbcdg.gov.in, rrbchennai.gov.in, etc.)','Click NTPC 2025 link → Register via Aadhaar-linked mobile OTP','Select post category preference, RRB zone of application, exam city','Upload passport photo (35x45mm white background), signature, and ID proof','Pay ₹500 (General; ₹400 fully refunded on exam attendance); SC/ST ₹250 fully refundable'],
    website:'https://www.rrbcdg.gov.in',pdf:'https://www.rrbcdg.gov.in'},

  {id:4,icon:'📋',title:'SSC CGL 2025 – 17,727 Vacancies',org:'Staff Selection Commission',cat:'ssc',type:'central',qual:'graduate',loc:'pan india',vac:17727,status:'upcoming',lastDate:'2025-07-05',posted:'2025-04-05',salary:'₹25,500–₹81,100/mo',views:31500,
    tags:['SSC','CGL','Group B','Group C','Income Tax','CBI'],
    overview:'SSC CGL 2025 offers 17,727 vacancies across 40+ prestigious posts: Income Tax Inspector, Auditor, Sub-Inspector CBI, ASO MEA, Preventive Officer, Statistical Investigator, Compiler, and more. One of the most competitive exams with highest brand value for Central Government jobs.',
    elig:['Age: 18–32 years (post-specific; refer full notification)','Bachelor\'s degree from recognised university (some posts need specific streams)','For statistical posts: B.Sc Statistics / Economics / Maths required','Physical fitness for CAPFs/Sub-Inspector posts (height, chest, eye standards)'],
    benefits:['Grade Pay 2400–4600 per post category','Central Govt pay Level 4–8 with 7th CPC benefits','HRA (8–27%), DA (50%+), TA per city classification','CGHS medical card for self + family | Pension + Gratuity'],
    dates:{'Notification':'05 Apr 2025','Last Date':'05 Jul 2025','Tier I CBE':'Jun–Jul 2025','Tier II CBE':'Sep 2025','Skill Test / CPT':'Dec 2025','Final Result':'Mar 2026'},
    steps:['Register at ssc.nic.in → "Apply" section → CGL 2025 notification','Fill Part-I (one-time registration with OTP) then Part-II (job application)','Upload photo (10–40KB, 4x5cm white background), signature (10–20KB)','Select up to 4 exam centre cities of your choice (first preference honoured)','Pay ₹100 via UPI/Net Banking/Debit Card. Women/SC/ST/Ex-S/PwD – Exempt from fee'],
    website:'https://ssc.nic.in',pdf:'https://ssc.nic.in/portal/recruitment-notices'},

  {id:5,icon:'🏥',title:'AIIMS Nursing Officer 2025 – 3,500 Posts',org:'All India Institute of Medical Sciences',cat:'central',type:'central',qual:'graduate',loc:'pan india',vac:3500,status:'upcoming',lastDate:'2025-06-25',posted:'2025-03-20',salary:'₹44,900–₹1,42,400/mo',views:12800,
    tags:['Healthcare','Nursing','AIIMS','Central Govt Medical'],
    overview:'AIIMS Nursing Officer (Staff Nurse Grade-II) recruitment across all 25 AIIMS institutes in India. Level 7 Central Government pay scale with pension. The most respected and highest-paying nursing position available in the Indian public health sector.',
    elig:['Age: 18–30 years (SC/ST +5 years, OBC +3 years, PwD +10 years)','B.Sc (H) Nursing or B.Sc Nursing from recognised university or institute','Registered with Indian Nursing Council / State Nursing Council','Minimum 1 year clinical experience in a recognized hospital (preferred)'],
    benefits:['Pay Level 7 (₹44,900–₹1,42,400) – best in nursing sector','CGHS Central Govt Medical Benefits Scheme for entire family','Uniform Allowance + Washing Allowance | Night Duty Allowance','LTC (Leave Travel Concession) every 4-year block | NPS Pension'],
    dates:{'Notification':'20 Mar 2025','Last Date':'25 Jun 2025','CBT Exam':'Jul 2025','Results':'Sep 2025','Document Verification':'Oct 2025','Joining':'Nov 2025'},
    steps:['Visit aiimsexams.ac.in and register with a valid email and mobile number','Fill online application with B.Sc Nursing marks and council registration number','Upload passport photo (JPG, white background), signature, and nursing council certificate','Pay ₹3,000 General/OBC; ₹800 SC/ST/PwD application fee online','Appear for Computer Based Test at allotted AIIMS examination centre','Document verification + medical fitness examination before joining AIIMS'],
    website:'https://aiimsexams.ac.in',pdf:'https://aiimsexams.ac.in'},

  {id:6,icon:'🛡️',title:'CRPF Head Constable Ministerial 2025',org:'Central Reserve Police Force',cat:'central',type:'central',qual:'12th',loc:'pan india',vac:2025,status:'closing',lastDate:'2025-05-30',posted:'2025-03-10',salary:'₹25,500–₹81,100/mo',views:14200,
    tags:['CRPF','Paramilitary','12th Pass','Ministerial'],
    overview:'CRPF Head Constable (Ministerial) recruitment for clerical posts in Central Reserve Police Force through written examination, typing test, and physical standards verification. CRPF is India\'s largest Central Armed Police Force offering complete job security.',
    elig:['Age: 18–25 years (SC/ST +5 years, OBC +3 years, Ex-S relaxation)','Class 12 pass from any recognised State/Central Board','Hindi typing: 35 WPM | English typing: 40 WPM (for typing posts)','Physical standards: Male 170cm height, 80cm chest; Female 157cm height'],
    benefits:['Pay Level 4 (₹25,500–₹81,100) + Risk & Hardship Allowance','Ration Allowance | Free accommodation in CRPF barracks/quarters','Medical treatment at CRPF composite hospital facility','Special CRPF canteen | CSD facility | Death & disability insurance'],
    dates:{'Notification':'10 Mar 2025','Last Date':'30 May 2025','Written Test':'Jun 2025','PST/PET':'Aug 2025','Medical':'Sep 2025','Final List':'Nov 2025'},
    steps:['Visit crpf.gov.in → Recruitment → Head Constable (Ministerial) 2025','Register with Aadhaar-linked mobile number for OTP verification','Fill personal, educational, category, and physical measurement details','Upload photo and signature as per size specifications in notification','Pay ₹100 (General/OBC male); Female/SC/ST/Ex-Serviceman – completely Exempt'],
    website:'https://crpf.gov.in',pdf:'https://crpf.gov.in/recruitment.htm'},

  {id:7,icon:'⚖️',title:'Delhi High Court Jr. Judicial Assistant',org:'Delhi High Court',cat:'state',type:'state',qual:'graduate',loc:'delhi',vac:545,status:'upcoming',lastDate:'2025-06-18',posted:'2025-03-20',salary:'₹25,500–₹81,100/mo',views:8750,
    tags:['Judiciary','Delhi','Court','Clerical'],
    overview:'Delhi High Court recruitment for Junior Judicial Assistant (JJA) through computer-based written examination and skill test (typing). A prestigious judicial service position in the national capital with excellent career progression to Senior JJA and Assistant roles.',
    elig:['Age: 18–27 years (relaxation applicable per Delhi Govt norms)','Graduate from recognised university in any stream','Typing speed: 40 WPM English | 30 WPM Hindi on computer','Working knowledge of MS Office, internet, and legal software'],
    benefits:['Pay as per Delhi Govt Pay Matrix Level 4','Judicial service perquisites and special allowances','Delhi Govt medical benefits + regular DA increments','Stable government posting in the national capital with growth path'],
    dates:{'Notification':'20 Mar 2025','Last Date':'18 Jun 2025','Written Exam':'May 2025','Typing Test':'Jun 2025','Final Merit':'Aug 2025'},
    steps:['Visit delhihighcourt.nic.in → Recruitment section','Fill online application via official Delhi HC portal','Upload scanned photo, signature, and graduation certificate','Pay ₹500 application fee via online payment gateway','Download admit card one week before written examination date','Appear for objective CBT exam, then qualify typing skill test'],
    website:'https://delhihighcourt.nic.in',pdf:'https://delhihighcourt.nic.in'},

  {id:8,icon:'🏗️',title:'NHPC Junior Engineer 2025',org:'National Hydroelectric Power Corporation',cat:'central',type:'central',qual:'engineering',loc:'pan india',vac:173,status:'closed',lastDate:'2025-03-31',posted:'2025-03-01',salary:'₹30,000–₹1,20,000/mo',views:6400,
    tags:['Engineering','PSU','Hydroelectric','Navratna'],
    overview:'NHPC Limited recruitment for Junior Engineer (Civil, Electrical, Mechanical) on regular basis for its hydroelectric and solar power projects across India. Navratna Central PSU with IDA pay scale and township facilities.',
    elig:['Age: 18–30 years (SC/ST +5, OBC +3)','B.E/B.Tech in Civil/Electrical/Mechanical with minimum 60% aggregate','GATE score preferred but direct written test also conducted','Valid GATE 2024/2025 score will get direct shortlisting benefit'],
    benefits:['IDA Pay Scale 3rd revision with annual increment','Performance-related pay up to 30% of basic salary','Company township/quarters at hydroelectric project sites','Complete NHPC medical coverage for family | Contributory PF'],
    dates:{'Notification':'01 Mar 2025','Last Date':'31 Mar 2025 (CLOSED)','Written Exam':'May 2025 (for non-GATE)','Interview':'Jul 2025'},
    steps:['Applications for this cycle are CLOSED – deadline has passed.','Prepare for NHPC JE 2026 notification expected in early 2026.','Strengthen GATE preparation in Civil/Electrical/Mechanical subjects.','Target GATE 2026 for direct shortlisting advantage.'],
    website:'https://nhpc.nic.in',pdf:'https://nhpc.nic.in/content/recruitment.php'},

  {id:9,icon:'🏛️',title:'IBPS PO – Probationary Officers 2025',org:'Institute of Banking Personnel Selection',cat:'banking',type:'banking',qual:'graduate',loc:'pan india',vac:4455,status:'upcoming',lastDate:'2025-07-12',posted:'2025-04-10',salary:'₹36,000–₹63,840/mo',views:17100,
    tags:['IBPS','Banking','Probationary Officer','Public Bank'],
    overview:'IBPS PO 2025 recruitment for Probationary Officers in 11 public sector banks: Bank of Baroda, Bank of India, Bank of Maharashtra, Canara Bank, Central Bank, Indian Bank, Indian Overseas Bank, Punjab & Sind Bank, Punjab National Bank, UCO Bank, Union Bank. POs are fast-tracked for Scale II and III officer roles.',
    elig:['Age: 20–30 years (SC/ST +5, OBC +3, PwD +10)','Any graduation from a recognised university with valid degree','Computer literacy is mandatory | Basic banking and financial knowledge'],
    benefits:['Initial CTC approx ₹52,000–₹55,000 including allowances','DA, CCA, HRA as per posting city classification','Subsidised home loan (up to 75 lakh) and vehicle loan','Medical aid for family | NPS Pension | IBPS Credit Card benefits'],
    dates:{'Notification':'10 Apr 2025','Last Date':'12 Jul 2025','Prelims Exam':'Jul 2025','Mains Exam':'Sep 2025','Interview':'Nov 2025','Joining':'Jan 2026'},
    steps:['Register at ibps.in → CRP PO/MT-XV → Online Application','Fill form with graduation marks, category, preferred bank, and exam city','Upload photo (20–50KB, 200x230px) and signature (10–20KB, 140x60px)','Pay ₹850 (General/EWS/OBC); SC/ST/PwD ₹175 only via online payment','Keep IBPS CRP-PO-XV application number and registration number safe','Download and print admit card 1 week before prelims exam date'],
    website:'https://ibps.in',pdf:'https://ibps.in/resources'},

  {id:10,icon:'🌾',title:'NABARD Grade A & B Officers 2025',org:'National Bank for Agriculture & Rural Dev.',cat:'banking',type:'banking',qual:'postgraduate',loc:'pan india',vac:152,status:'upcoming',lastDate:'2025-07-08',posted:'2025-04-08',salary:'₹55,000–₹1,80,000/mo',views:9890,
    tags:['NABARD','Agriculture','Rural Development','Officer'],
    overview:'NABARD recruitment for Grade A (Assistant Manager) and Grade B (Manager) across disciplines: General, Agricultural Engineering, Agriculture, Horticulture, Forestry, Fisheries, Animal Husbandry, Food Processing, Economics, Statistics, and Computer/IT. Most reputed agricultural development bank.',
    elig:['Age: 21–30 for Grade A; 25–35 for Grade B (category relaxation applicable)','Bachelor\'s/Master\'s in relevant discipline with minimum 60% aggregate','Strong academic record throughout Class 10, 12, graduation, and post-graduation'],
    benefits:['Excellent pay scale significantly above industry average','Rural development sector leadership and nation-building exposure','Subsidised housing loans | Education allowance for children','Performance-linked pay | Annual increment | Transfer to metro cities'],
    dates:{'Notification':'08 Apr 2025','Last Date':'08 Jul 2025','Phase I CBT':'Jun 2025','Phase II':'Aug 2025','Interview':'Oct 2025','Joining':'Nov 2025'},
    steps:['Visit nabard.org → About NABARD → Careers → Current Openings','Register and fill online application form completely with all details','Pay Grade A ₹800 / Grade B ₹850 application fee via online mode','Appear for Phase 1 online objective test (English, Reasoning, Quant, Economic & Social Issues, General Awareness)','Qualify Phase 2 descriptive paper + specialist exam then appear for interview'],
    website:'https://nabard.org',pdf:'https://nabard.org/recruitment.aspx'},

  {id:11,icon:'✈️',title:'Air Force Agniveer Vayu 2025',org:'Indian Air Force',cat:'defence',type:'central',qual:'12th',loc:'pan india',vac:3500,status:'upcoming',lastDate:'2025-07-20',posted:'2025-04-15',salary:'₹30,000–₹40,000/mo',views:15700,
    tags:['Air Force','Defence','Agniveer','12th Pass'],
    overview:'Agniveer Vayu recruitment for 4-year service in Indian Air Force across Science, Arts, and Commerce streams. Roles include Airmen in various trades: Group X (technical), Group Y (non-technical). 25% retained after 4 years as permanent Airmen.',
    elig:['Age: 17.5–23 years (born between Jun 2002 – Jun 2007)','Group X: 10+2 with Physics, Maths + English with 50% aggregate','Group Y: 10+2 in any stream (Science/Arts/Commerce) with 50%','CBSE/State Board recognised certificate required'],
    benefits:['Monthly package ₹30,000–₹40,000 + all-inclusive during service','Seva Nidhi package of ₹11.71 lakh at end of 4 years (tax-free)','25% selection for permanent Airman status after 4 years','Priority in CAPF, State Police, and other Govt recruitment after service'],
    dates:{'Notification':'15 Apr 2025','Last Date':'20 Jul 2025','Online Exam':'Aug 2025','Physical Test':'Sep 2025','Medical':'Oct 2025','Training':'Jan 2026'},
    steps:['Visit agnipathvayu.cdac.in for official Agniveer Vayu application','Register with Aadhaar and valid mobile number for OTP verification','Choose Group X (technical trades) or Group Y (non-technical) based on your stream','Upload photo and signature as per specifications; no application fee required','Download admit card and appear at allotted exam center for online test'],
    website:'https://indianairforce.nic.in',pdf:'https://agnipathvayu.cdac.in'},

  {id:12,icon:'🎓',title:'KVS PGT / TGT Teacher Recruitment 2025',org:'Kendriya Vidyalaya Sangathan',cat:'teaching',type:'central',qual:'graduate',loc:'pan india',vac:13404,status:'upcoming',lastDate:'2025-08-10',posted:'2025-05-01',salary:'₹44,900–₹1,42,400/mo',views:11200,
    tags:['Teaching','KVS','Central School','PGT TGT'],
    overview:'KVS Teacher recruitment for PGT (Post Graduate Teacher, Level 8), TGT (Trained Graduate Teacher, Level 7), and Primary Teacher (PRT) posts across 1,200+ Kendriya Vidyalayas nationwide. Central Government teaching positions with best salary and perks in education sector.',
    elig:['PGT: Master\'s degree in concerned subject + B.Ed with 50% in both; Age ≤ 40 years','TGT: Graduation in concerned subject + B.Ed with 50%; Age ≤ 35 years','PRT: 12th with 50% + 2-year Diploma in Elementary Education (D.El.Ed) + CTET Paper I','CTET Paper II qualified mandatory for TGT; PGT exempted from CTET'],
    benefits:['Pay Level 7–8 (₹44,900–₹1,42,400) – best teacher salary in India','Free accommodation in KVS campus quarters (where available)','Academic environment + summer and winter school holidays','Professional development trainings + annual increment + DA'],
    dates:{'Notification':'01 May 2025','Last Date':'10 Aug 2025','Written Exam':'Oct 2025','Interview':'Jan 2026','Joining':'Mar 2026'},
    steps:['Visit kvsangathan.nic.in → "Recruitment" section','Apply online for the specific post (PGT/TGT/PRT) in your subject','Fill educational qualifications with % marks for each degree','Upload registration, B.Ed, and CTET score card documents','Pay ₹1,500 PGT / ₹1,200 TGT / ₹1,000 PRT application fee','Appear for written objective exam + interview for final selection'],
    website:'https://kvsangathan.nic.in',pdf:'https://kvsangathan.nic.in/recruitment'},

  {id:13,icon:'🔬',title:'DRDO Scientist B Recruitment 2025',org:'Defence Research & Development Org.',cat:'central',type:'central',qual:'engineering',loc:'pan india',vac:650,status:'upcoming',lastDate:'2025-07-25',posted:'2025-04-20',salary:'₹56,100–₹1,77,500/mo',views:8900,
    tags:['DRDO','Scientist','Defence Technology','Engineering'],
    overview:'DRDO Scientist B (Group A) recruitment for Electronics, Mechanical, Computer Science, Physics, Chemistry, and other branches. Entry-level scientist positions in India\'s premier defence R&D organisation working on missiles, radar, combat vehicles, and advanced systems.',
    elig:['Age: Up to 28 years (SC/ST +5, OBC +3)','B.E/B.Tech or M.Sc in relevant discipline with 60% marks','GATE 2023/2024/2025 valid score mandatory for engineering posts','For MSc posts: valid GATE/JAM score required'],
    benefits:['Level 10 Pay Scale (₹56,100–₹1,77,500) – senior scientist equivalent starting salary','Top-secret defence project exposure and national recognition','Central Govt accommodation and all allowances','R&D incentives | Technical publications support | Foreign deputation opportunities'],
    dates:{'Notification':'20 Apr 2025','Last Date':'25 Jul 2025','GATE Shortlisting':'Aug 2025','Written Test':'Sep 2025','Interview':'Nov 2025','Joining':'Jan 2026'},
    steps:['Visit rac.gov.in (Recruitment and Assessment Centre, DRDO)','Register with valid email and mobile; fill complete application form','Provide valid GATE score in your discipline for shortlisting','Upload all academic certificates, GATE scorecard, category certificates','Pay ₹100 application fee (SC/ST/Female/PwD – Exempt)','Appear for written test or GATE-based interview at allotted DRDO lab'],
    website:'https://rac.gov.in',pdf:'https://rac.gov.in/recruitment'},

  {id:14,icon:'🏙️',title:'APPSC Group I Services 2025',org:'Andhra Pradesh Public Service Commission',cat:'state',type:'state',qual:'graduate',loc:'andhra pradesh',vac:127,status:'upcoming',lastDate:'2025-06-30',posted:'2025-04-01',salary:'₹37,100–₹1,25,000/mo',views:7800,
    tags:['APPSC','Andhra Pradesh','Group I','State PSC'],
    overview:'APPSC Group I recruitment for Deputy Collector, Deputy SP, Commercial Tax Officer, District Registrar, Municipal Commissioner, and other Class I gazetted officer posts in Andhra Pradesh. Most prestigious AP state government examination.',
    elig:['Age: 18–42 years (as per AP Govt norms, relaxation for reserved categories)','Any Graduation from a recognised University (UGC approved)','Proficiency in Telugu language (reading, writing, and speaking)','Permanent resident of Andhra Pradesh or satisfying local candidature norms'],
    benefits:['Group I officers pay scale (₹37,100–₹1,25,000)','Official quarters, official vehicle for field posting','AP Govt medical benefits + paid leave + LTC','Prestige of being a gazetted Group I Andhra Pradesh officer'],
    dates:{'Notification':'01 Apr 2025','Last Date':'30 Jun 2025','Prelims':'Sep 2025','Mains':'Jan 2026','Interview':'Apr 2026'},
    steps:['Visit psc.ap.gov.in → Notifications → Group I Services 2025','Register online with your APID or Aadhaar-linked credentials','Fill Part A (personal) and Part B (educational) application forms','Upload photo, signature, graduation certificate, and Aadhaar copy','Pay ₹250 (OC/BC); SC/ST ₹150 via AP online payment portal','Download Hall Ticket and appear for Preliminary examination'],
    website:'https://psc.ap.gov.in',pdf:'https://psc.ap.gov.in'},

  {id:15,icon:'💡',title:'TSPSC Group II Services 2025',org:'Telangana State Public Service Commission',cat:'state',type:'state',qual:'graduate',loc:'telangana',vac:783,status:'upcoming',lastDate:'2025-07-10',posted:'2025-04-10',salary:'₹35,120–₹87,130/mo',views:9200,
    tags:['TSPSC','Telangana','Group II','State PSC'],
    overview:'TSPSC Group II recruitment for Assistant Section Officer, Mandal Revenue Officer, Sub-Registrar, Municipal Inspector, and other non-gazetted officers posts in Telangana State Government departments.',
    elig:['Age: 18–44 years (Telangana State relaxation norms apply)','Any graduation from a recognised university','Proficiency in Telugu / Urdu language mandatory','Telangana domicile certificate or local candidature qualification required'],
    benefits:['Telangana Govt Pay Scale (₹35,120–₹87,130 + DA)','Ts-Aarogyasri health scheme benefits for entire family','Annual salary increments + promotion opportunities','Job security + pension under NPS (Telangana)'],
    dates:{'Notification':'10 Apr 2025','Last Date':'10 Jul 2025','Screening Test':'Sep 2025','Mains':'Dec 2025','Final Merit':'Feb 2026'},
    steps:['Visit tspsc.gov.in → Recruitments → Group II 2025 notification','Register with Aadhaar-linked mobile for one-time registration','Fill application: personal, educational, domicile, category details','Upload Telangana Nativity Certificate (mandatory), photo, signature','Pay ₹200 application fee via CFMS/Net Banking/Debit Card (TS residents)','Download admit card and prepare for objective-type screening test'],
    website:'https://www.tspsc.gov.in',pdf:'https://tspsc.gov.in'},

  {id:16,icon:'🏦',title:'RBI Grade B Officer 2025',org:'Reserve Bank of India',cat:'banking',type:'banking',qual:'postgraduate',loc:'pan india',vac:294,status:'upcoming',lastDate:'2025-08-05',posted:'2025-05-10',salary:'₹55,000–₹1,09,000/mo',views:10400,
    tags:['RBI','Central Bank','Grade B','Officer'],
    overview:'RBI Grade B Direct Recruitment for Officers in General, DEPR (Department of Economic and Policy Research), and DSIM (Department of Statistics and Information Management). The most prestigious banking exam in India. RBI officers are central bank regulators with unparalleled career prestige.',
    elig:['Age: 21–30 years (SC/ST +5, OBC +3, PwD +10)','60% marks in graduation (Phase 1: any graduates)','DEPR: Master\'s in Economics/Applied Economics with 55%','DSIM: Master\'s in Statistics/Mathematics/Economics with 55%'],
    benefits:['Starting CTC approximately ₹17–18 lakh per annum including all allowances','Fully subsidised residential quarters in RBI townships (major cities)','Complete medical for self, spouse, parents, and up to 2 children','Defined Benefit Pension + Gratuity | Concessional loans | Foreign training'],
    dates:{'Notification':'10 May 2025','Last Date':'05 Aug 2025','Phase I Online':'Sep 2025','Phase II Exam':'Nov 2025','Interview':'Jan 2026','Final Result':'Mar 2026'},
    steps:['Visit rbi.org.in → Opportunities @ RBI → Current Vacancies','Register for Grade B DR (General / DEPR / DSIM) 2025','Fill complete application with academic percentage details carefully','Upload photo (between 20–100 KB), signature (between 10–40 KB)','Pay ₹850 (General/OBC/EWS); SC/ST/PwD – ₹100 only (intimation charges)','Prepare: Finance/Management/Ethics for Phase 2 Paper 3 (most critical differentiator)'],
    website:'https://rbi.org.in',pdf:'https://rbi.org.in/Scripts/Opportunities.aspx'},

  {id:17,icon:'🚔',title:'Delhi Police Constable 2025 – 6,000 Posts',org:'Delhi Police / Staff Selection Commission',cat:'central',type:'central',qual:'12th',loc:'delhi',vac:6000,status:'upcoming',lastDate:'2025-08-15',posted:'2025-05-15',salary:'₹21,700–₹69,100/mo',views:13200,
    tags:['Delhi Police','Constable','12th Pass','Defence'],
    overview:'Delhi Police Constable (Executive) male and female recruitment through SSC. Delhi Police is under Central Government with pay scale better than most state police forces. Constables serve as frontline law enforcement in the national capital with high career progression to Head Constable and ASI roles.',
    elig:['Age: 18–25 years (SC/ST +5, OBC +3, Ex-Serviceman relaxation)','Class 12 pass from recognised State/Central Board (any stream)','Male: Height 170cm (165 SC/ST/Hill), Chest 81cm (unexpanded) 85cm expanded','Female: Height 157cm (152 SC/ST); no chest requirement'],
    benefits:['Pay Level 3 (₹21,700–₹69,100) + special Delhi allowances','Delhi Police housing colony + family quarters available','CGHS medical card for full family treatment','Uniform, ration, and transport allowance | NPS pension'],
    dates:{'Notification':'15 May 2025','Last Date':'15 Aug 2025','CBT Exam':'Sep 2025','Physical Endurance':'Nov 2025','Medical':'Dec 2025','Training':'Feb 2026'},
    steps:['Visit ssc.nic.in → Apply → Delhi Police Constable (Executive) 2025','Complete one-time SSC registration if not done previously','Fill personal, educational, physical measurement details in application','Upload recent photo and signature as per specifications','Pay ₹100 fee via online mode; SC/ST/Female/Ex-S/ESM – Fully Exempt','Appear for Computer Based Test (CBT) + Physical Endurance and Measurement Test'],
    website:'https://ssc.nic.in',pdf:'https://ssc.nic.in/portal/recruitment-notices'},

  {id:18,icon:'📊',title:'SEBI Grade A Officer 2025',org:'Securities & Exchange Board of India',cat:'central',type:'central',qual:'postgraduate',loc:'pan india',vac:97,status:'upcoming',lastDate:'2025-07-28',posted:'2025-05-08',salary:'₹44,500–₹89,150/mo',views:7600,
    tags:['SEBI','Finance','Regulator','Grade A Officer'],
    overview:'SEBI (Securities and Exchange Board of India) Grade A Officer recruitment for streams: General, Legal, Information Technology, Engineering, Research, and Official Language. SEBI regulates Indian capital markets – a dream job for finance, law, and IT professionals.',
    elig:['Age: Up to 30 years (SC/ST +5, OBC +3)','General/Research: 60% in graduation (any stream) + post-graduation preferred','Legal: LLB from 5-year integrated or 3-year course with 50%','IT stream: B.E/B.Tech or MCA in relevant discipline with 60%'],
    benefits:['Grade A pay band ₹44,500 + Special Allowance + HRA + DA','SEBI quarters in financial capitals (Mumbai, Delhi, Chennai, Kolkata)','International regulatory conference deputation opportunities','Complete medical for family | NPS pension | 14% employer NPS contribution'],
    dates:{'Notification':'08 May 2025','Last Date':'28 Jul 2025','Phase I (Obj)':'Aug 2025','Phase II (Desc+Obj)':'Oct 2025','Interview':'Dec 2025'},
    steps:['Visit sebi.gov.in → About SEBI → Careers → SEBI Grade A 2025','Register and fill application for your stream (General/Legal/IT/Engineering)','Upload photo (5–100KB), signature (5–100KB), category certificates','Pay ₹1,000 General/OBC; ₹100 SC/ST/PwD application fee online','Prepare: Securities Markets Paper (Phase II) is the key differentiator for General stream'],
    website:'https://sebi.gov.in',pdf:'https://sebi.gov.in/careers.html'},

  {id:19,icon:'⚡',title:'NTPC Executive Trainee 2025 – 300+ Posts',org:'NTPC Limited (Navratna PSU)',cat:'central',type:'central',qual:'engineering',loc:'pan india',vac:310,status:'upcoming',lastDate:'2025-07-22',posted:'2025-04-25',salary:'₹40,000–₹1,40,000/mo',views:8300,
    tags:['NTPC','PSU','Engineering','Executive Trainee','Power'],
    overview:'NTPC Limited (India\'s largest power utility company) Executive Trainee recruitment for Electrical, Mechanical, Civil, Electronics, Instrumentation, and IT/CS disciplines. Selected as Executive Trainee (E-2 grade), with 1-year training before permanent placement at NTPC plants and corporate offices.',
    elig:['Age: Up to 28 years (SC/ST +5, OBC +3) on last date','B.E/B.Tech/B.Sc (Engg) in relevant discipline with minimum 65% marks','GATE 2024 or GATE 2025 valid score mandatory for shortlisting','Final year students who complete by Jul 2025 can also apply'],
    benefits:['Starting pay E-2 grade (₹40,000–₹1,40,000) + IDA scales','NTPC township accommodation at all plant sites across India','Performance pay, profit sharing, annual increment','NTPC medical for family | Provident fund | Pension | NTPC school for children'],
    dates:{'Notification':'25 Apr 2025','Last Date':'22 Jul 2025','GATE Shortlisting':'Aug 2025','Group Discussion':'Sep 2025','Personal Interview':'Oct 2025','Joining':'Jan 2026'},
    steps:['Visit ntpccareers.net or careers.ntpc.co.in for official application','Select discipline and fill complete form with GATE registration number and score','Upload photo, signature, GATE scorecard, degree certificate or provisional','Pay ₹300 application fee (SC/ST/PwD – Exempt)','GATE score determines shortlisting; prepare current topics for GD round','Appear for Group Discussion + Technical + HR interview at NTPC headquarters'],
    website:'https://careers.ntpc.co.in',pdf:'https://ntpccareers.net'},

  {id:20,icon:'🌐',title:'ISRO Scientist / Engineer SC 2025',org:'Indian Space Research Organisation',cat:'central',type:'central',qual:'engineering',loc:'pan india',vac:425,status:'upcoming',lastDate:'2025-08-12',posted:'2025-05-12',salary:'₹56,100–₹1,77,500/mo',views:11100,
    tags:['ISRO','Space','Scientist','Engineer','ICRB'],
    overview:'ISRO Scientist/Engineer (SC, Level 10) recruitment for Electronics, Mechanical, Computer Science, Electrical, Civil, Refrigeration & Air Conditioning, and Library & Information Science. Work on India\'s space missions including Chandrayaan, Gaganyaan, and Mars missions from ISRO centres like VSSC, ISAC, SAC, NRSC, URSC.',
    elig:['Age: Up to 35 years (SC/ST +5, OBC +3, PwD +10)','First class B.E/B.Tech (65% or above) in relevant discipline from recognised university','For CS: B.Tech Computer Science or MCA from recognised institutions with First Class','GATE qualification preferred but not mandatory for all posts'],
    benefits:['Level 10 Pay Scale (₹56,100–₹1,77,500) – equivalent to IAS Group A entry','ISRO township with school, hospital, bank, and shopping complex','Technical publication support and international conference travel','Space sector prestige | Defence-equivalent service protection | Complete medical'],
    dates:{'Notification':'12 May 2025','Last Date':'12 Aug 2025','Written Test (ICRB)':'Sep 2025','Interview':'Nov 2025','Medical':'Dec 2025','Joining':'Feb 2026'},
    steps:['Visit isro.gov.in → Career → Recruitment Notifications → ICRB 2025','Register on the recruitment portal with email and mobile number','Fill application: personal, educational (with % marks), and discipline details','Upload photo (5–100KB, white background), signature (5–100KB)','Pay ₹250 fee via Net Banking/Debit Card (SC/ST/Female/PwD – Exempt)','Prepare: Technical subjects (core engineering) + Aptitude + awareness about ISRO missions'],
    website:'https://www.isro.gov.in',pdf:'https://www.isro.gov.in/Careers.html'},
];

/* ─── CATEGORIES ─────────────────────────────────────────── */
const CATS = [
  {ico:'🏛️',name:'Central Government',cnt:'680+',filter:'central',pct:88,desc:'UPSC, SSC, Defence, DRDO, ISRO and all Central Ministries'},
  {ico:'🏢',name:'State Government',cnt:'940+',filter:'state',pct:95,desc:'State PSC, Revenue, Police and District-level posts'},
  {ico:'🏦',name:'Banking & Finance',cnt:'320+',filter:'banking',pct:76,desc:'SBI, IBPS, RBI, NABARD, SEBI and NBFCs'},
  {ico:'📋',name:'SSC Exams',cnt:'175+',filter:'ssc',pct:65,desc:'CGL, CHSL, CPO, GD, JE and all SSC examinations'},
  {ico:'⚖️',name:'UPSC / Civil Services',cnt:'45+',filter:'upsc',pct:52,desc:'IAS, IPS, IFS, ESE, CAPF, EPFO and UPSC exams'},
  {ico:'🚂',name:'Railways',cnt:'280+',filter:'railways',pct:80,desc:'RRB NTPC, Group D, JE, ALP and RPF'},
  {ico:'🛡️',name:'Defence & Police',cnt:'410+',filter:'defence',pct:70,desc:'Army, Navy, Air Force, Agniveer, CRPF, BSF'},
  {ico:'🏥',name:'Healthcare / Medical',cnt:'190+',filter:'healthcare',pct:58,desc:'AIIMS, ESIC, CGHS, Medical Officer, Nursing'},
  {ico:'🎓',name:'Teaching / Education',cnt:'260+',filter:'teaching',pct:62,desc:'KVS, NVS, DSSSB, TGT, PGT, CTET positions'},
  {ico:'⚡',name:'PSU / Engineering',cnt:'145+',filter:'psu',pct:48,desc:'NTPC, BHEL, ONGC, HPCL, GAIL and all PSUs'},
  {ico:'⚖️',name:'High Court / Judiciary',cnt:'88+',filter:'judiciary',pct:44,desc:'Clerk, Steno, PA and Judicial Service posts'},
  {ico:'📊',name:'Accounts / Finance',cnt:'220+',filter:'accounts',pct:60,desc:'ICAS, Auditor, Accountant, Finance Officer'},
  {ico:'🔬',name:'Science & Research',cnt:'120+',filter:'research',pct:42,desc:'DRDO, ISRO, CSIR, DAE and research labs'},
  {ico:'🌐',name:'IT & Technology',cnt:'95+',filter:'it',pct:38,desc:'NIC, CDAC, Government IT and Digital India roles'},
];

/* ─── LIVE NOTIFICATIONS TICKER ──────────────────────────── */
const NOTIFS = [
  {t:'urgent',txt:'🔴 UPSC CSE 2025: Prelims on 25 May! Admit Card released at upsconline.nic.in',time:'2h ago'},
  {t:'new',txt:'🟢 SBI Clerk 2025: 13,735 vacancies open! Last date 15 Jul 2025',time:'3h ago'},
  {t:'urgent',txt:'🔴 SSC CGL 2025: 17,727 posts – Apply before 5 Jul 2025!',time:'5h ago'},
  {t:'urgent',txt:'🔴 CRPF Head Constable: Last date 30 May – Only a few days left!',time:'6h ago'},
  {t:'new',txt:'🟢 IBPS PO 2025: Official notification live – 4,455 bank PO posts!',time:'8h ago'},
  {t:'new',txt:'🟢 AIIMS Nursing Officer: 3,500 posts announced – Apply by 25 Jun!',time:'10h ago'},
  {t:'info',txt:'ℹ️ RRB NTPC 2025: Stage 1 CBT scheduled August 2025 – prepare now',time:'1d ago'},
  {t:'urgent',txt:'🔴 Delhi HC JJA 2025: Apply before 18 Jun 2025 – 545 posts',time:'1d ago'},
  {t:'new',txt:'🟢 KVS Teacher 2025: 13,404 PGT/TGT/PRT posts – apply by 10 Aug',time:'2d ago'},
  {t:'info',txt:'ℹ️ DRDO Scientist B: GATE shortlisting begins Sep 2025 – register now',time:'2d ago'},
  {t:'new',txt:'🟢 RBI Grade B 2025: 294 officer posts – Last date 5 Aug!',time:'2d ago'},
  {t:'info',txt:'ℹ️ ISRO Scientist SC 2025: 425 posts in 8 disciplines – Apply by 12 Aug',time:'3d ago'},
  {t:'new',txt:'🟢 NTPC Executive Trainee: 310 GATE-based posts – Last date 22 Jul',time:'3d ago'},
  {t:'urgent',txt:'🔴 Air Force Agniveer 2025: Online exam in August – Apply by 20 Jul',time:'4d ago'},
  {t:'info',txt:'ℹ️ NABARD Grade A/B: 152 officer posts – Last date 8 Jul 2025',time:'5d ago'},
];

/* ─── STUDY TIPS ─────────────────────────────────────────── */
const TIPS = [
  {icon:'⏰',title:'Consistent Daily Schedule',desc:'Study 6–8 hours daily with zero exceptions. Morning: tough subjects (Maths, GS, Technical). Evening: revision + current affairs. Consistency always beats intensity over the long run – 90% of toppers simply showed up every day.'},
  {icon:'📰',title:'Current Affairs Strategy',desc:'Read The Hindu or Indian Express daily (15–20 min). Make concise one-line notes. Use GKToday.in and PIB Yearbook. Read "Yojana" and "Kurukshetra" for UPSC. 30–40% of GS questions are based on events from the last 12 months.'},
  {icon:'📝',title:'Previous Papers Are Gold',desc:'Solve last 10 years question papers for your target exam. Analyse topic weightage, difficulty trend, and question patterns. Take one full-length mock test every Sunday under real exam conditions (no phone, timed strictly).'},
  {icon:'🧠',title:'Smart Note-Making System',desc:'Short keyword-based notes for quick revision. Colour-code by subject (use 3 colours maximum). Revise notes every 7 days using spaced repetition – the forgetting curve is real and is the single biggest obstacle for most aspirants.'},
  {icon:'📚',title:'Standard Books Only Policy',desc:'NCERT 6–12 for UPSC GS. Lucent GK for SSC. R.S. Aggarwal for Quantitative Aptitude. Wren & Martin for English Grammar. Never switch books mid-preparation. Two books finished thoroughly > ten books half-read.'},
  {icon:'💪',title:'Physical & Mental Fitness',desc:'30 minutes of exercise daily improves cognitive focus by 40% (proven by neuroscience). Sleep exactly 7–8 hours – memory consolidation happens during sleep. Meditate for 10 minutes each morning. Your brain is your primary weapon.'},
  {icon:'📱',title:'Smart Technology Use',desc:'Use Anki for flashcard revision. IndiaBix for rapid practice. TestBook or Gradeup for mock tests. Disable social media 9am–6pm using app blockers. Turn off all notifications except calls during study time. Use the Pomodoro technique (25 min study + 5 min break).'},
  {icon:'👥',title:'Build a Study Network',desc:'Join one dedicated Telegram study group per exam. Find 2–3 serious study partners. Teach concepts to friends – Feynman technique: if you can\'t teach it simply, you don\'t understand it. Attend UPSC optional subject sessions or coaching for weak subjects only.'},
];

/* ─── SYLLABUS DATA ───────────────────────────────────────── */
const SYLLABUS = [
  {exam:'SSC CGL Tier 1',topics:['Quantitative Aptitude (Number System, SI/CI, Time & Work, Algebra, Trigonometry, Geometry)','English Language (Fill in Blanks, Error Spotting, Cloze Test, RC, Para Jumbles)','General Intelligence & Reasoning (Analogy, Classification, Matrix, Coding-Decoding)','General Awareness (History, Polity, Geography, Science, Current Affairs, Sports, Books)']},
  {exam:'UPSC Prelims GS 1',topics:['History: Ancient, Medieval, and Modern Indian History (Independence Movement focus)','Indian Geography: Physical, Economic, Demographic (Rivers, Mountains, Climate)','Indian Polity & Constitution (Articles, Amendments, Constitutional Bodies)','Economy: Indian Economy basics, Budget, Planning, Poverty, Agriculture','Science & Technology: Space, Defence, Nuclear Energy, Bio-Technology','Environment & Ecology: Biodiversity, Climate Change, Conventions, Protected Areas','Current Affairs: National and International events of past 12–18 months']},
  {exam:'IBPS PO Prelims',topics:['English Language: RC, Cloze Test, Para Jumbles, Error Detection, Fill Blanks (30 questions)','Quantitative Aptitude: Data Interpretation, Simplification, Quadratic Equations, Arithmetic (35 questions)','Reasoning Ability: Puzzles, Seating Arrangement, Inequalities, Syllogism (35 questions)']},
  {exam:'RRB NTPC Stage 1',topics:['Mathematics: Number System, BODMAS, Fractions, LCM/HCF, Ratio, Percentage, S&T, SI/CI, Area, Volume','General Intelligence & Reasoning: Analogies, Alphabetical Series, Coding-Decoding, Jumbling, Venn Diagrams','General Awareness: Indian Economy, History, Games & Sports, Art & Culture, Geography, Science & Technology, Polity']},
  {exam:'UPSC Mains GS Papers',topics:['GS 1: Indian Heritage & Culture, History, Geography of the World and Society','GS 2: Governance, Constitution, Polity, Social Justice and International Relations','GS 3: Technology, Economic Development, Bio-Diversity, Environment, Security and Disaster Management','GS 4: Ethics, Integrity and Aptitude (6 major themes including Case Studies)','Essay Paper: Two essays from different categories (250 marks each)']},
  {exam:'Banking Mains (IBPS/SBI)',topics:['Reasoning & Computer Aptitude (High-Level, 45 questions)','Quantitative Aptitude (DI heavy, 35 questions)','English Language (RC, Error, Editing, 35 questions)','General / Economy / Banking Awareness (GK + Banking, 40 questions)','Descriptive: Letter Writing + Essay (50 marks)']},
];

/* ─── PREVIOUS PAPERS ────────────────────────────────────── */
const PAPERS = [
  {ico:'📋',t:'UPSC Prelims 2024 – GS Paper 1',m:'100 questions, 200 marks each paper | CSAT included'},
  {ico:'📋',t:'SSC CGL Tier 1 2024 – All Shifts',m:'100 questions, 60 min | All 4 shifts available'},
  {ico:'📋',t:'IBPS PO Prelims 2024',m:'100 questions, 60 min: Reasoning + Quant + English'},
  {ico:'📋',t:'RRB NTPC CBT 1 2024',m:'100 Questions, 90 Minutes | 3 shifts available'},
  {ico:'📋',t:'UPSC Mains 2024 – GS 1 to 4',m:'All 4 GS papers + Essay | Official question PDFs'},
  {ico:'📋',t:'SBI PO Prelims + Mains 2024',m:'Prelims + Mains + Descriptive paper all shifts'},
  {ico:'📋',t:'SSC CHSL Tier 1 2024',m:'All shifts – LDC / PA / DEO level questions'},
  {ico:'📋',t:'UPSC Prelims 2023 – Official',m:'GS Paper 1 + CSAT Paper 2 official question set'},
  {ico:'📋',t:'IBPS Clerk Prelims 2024',m:'Reasoning 35 + English 30 + Numerical 35 questions'},
  {ico:'📋',t:'RRB Group D Stage 1 2024',m:'100 questions, 90 min: Maths + GI + Science + GK'},
];

/* ─── HOW TO APPLY STEPS ─────────────────────────────────── */
const APPLY_STEPS = [
  {title:'Read Full Official Notification',icon:'📄',desc:'Before applying, download and read the complete official notification PDF from the recruiting organization\'s website. Every notification contains exam pattern, eligibility criteria, age relaxation, pay scale, selection process, and critical dates that differ from exam to exam.',tip:'Save the notification PDF in a dedicated folder named with the exam and year. Read it thrice – once for eligibility check, once for dates, once for application process.'},
  {title:'Visit ONLY the Official Website',icon:'🌐',desc:'Always apply through the official government website listed in the notification. Verify the URL in your browser address bar. Beware of phishing sites that copy official portals – they steal your personal and payment data. Never trust third-party application links.',tip:'Bookmark upsc.gov.in, ssc.nic.in, ibps.in, rrbcdg.gov.in, sbi.co.in/careers as your verified safe portals. Cross-check the SSL certificate (padlock icon).'},
  {title:'Register / Create Login ID',icon:'📧',desc:'Register with your active personal email (not a college/company email) and your own mobile number. An OTP is sent to both for verification. Your registration ID and password will be used for all future logins, admit cards, and result checks for this exam cycle.',tip:'Use a permanent Gmail or Yahoo email. Write down: Registration Number, Password, Date of Application, and transaction ID in a physical notebook. You\'ll need these 1–2 years later.'},
  {title:'Fill Application Form Carefully',icon:'📝',desc:'Fill personal details (name exactly as in Class 10 certificate), date of birth, educational qualifications with exact percentage, category (General/OBC/SC/ST/EWS/PwD), preferred exam centres, and mobile/email. Double-check every field. Most portals do NOT allow corrections after submission.',tip:'Cross-verify your name spelling with 10th marksheet. Category misrepresentation leads to permanent disqualification. If OBC, check that your certificate is not older than 6 months for some exams.'},
  {title:'Upload Required Documents',icon:'📎',desc:'Upload passport-size photo (white or light background, front-facing, recent within 3 months), signature on white paper, and ID proof. Each document has strict file size limits (usually photo: 20–50KB, signature: 10–20KB) and format requirements (JPG/JPEG) that vary by exam.',tip:'Scan documents at 200–300 DPI. Use a free online compressor (iloveimg.com) to resize. Crop the image to exact dimensions required. Always preview uploads before submission.'},
  {title:'Pay Application Fee',icon:'💳',desc:'Pay via Net Banking, Debit Card, Credit Card or UPI (BHIM/Google Pay/PhonePe). SC/ST, Female, PwD, and Ex-Servicemen categories are often completely exempt or pay reduced fee. Always wait for payment confirmation page before closing browser. Screenshot the confirmation.',tip:'UPI is the fastest and most reliable payment method. Save your bank transaction reference number as additional proof. Application fee is almost always non-refundable regardless of exam cancellation.'},
  {title:'Submit & Download Confirmation',icon:'✅',desc:'Review every detail of the filled application one final time before clicking "Submit". After successful submission, the portal generates a unique application number. Immediately download the complete application PDF and print 3 physical copies – one for examination, one for document verification, one as backup.',tip:'Store the application PDF in Google Drive AND email it to yourself. Set a calendar reminder with application number for exam dates. You will need this exact PDF during document verification which may happen 12–18 months later.'},
];

/* ─── DOCUMENTS CHECKLIST ────────────────────────────────── */
const DOCS = [
  {icon:'🪪',title:'Photo Identity Proof (Any 1)',items:['Aadhaar Card (most widely accepted by all exams)','Voter ID Card (EPIC)','Passport (International acceptance)','PAN Card (for banking exams especially)','Driving Licence (with photo, government-issued)']},
  {icon:'📜',title:'Educational Certificates',items:['Class 10 Marksheet & Passing Certificate','Class 12 Marksheet & Certificate','Graduation Degree / Provisional Certificate','Post Graduation (for posts requiring PG)','Professional Degree (B.Ed, B.Sc Nursing, B.Tech, LLB etc.)']},
  {icon:'📸',title:'Photograph Standards',items:['Passport size 3.5cm × 4.5cm white/light background','Front-facing, no cap/spectacles (unless prescribed)','Printed, not scanned from older documents','Not older than 3 months from application date','Digital copy: JPG, 20–50KB as per exam specifications']},
  {icon:'📋',title:'Category / Special Certificates',items:['Caste Certificate (OBC Non-Creamy Layer / SC / ST)','Economically Weaker Section (EWS) certificate','PwD Certificate from authorised Medical Board','Ex-Serviceman Discharge Certificate','Domicile Certificate (for state government exams)']},
];

/* ─── AI CHATBOT KNOWLEDGE BASE ──────────────────────────── */
const AI_KB = {
  btech: 'B.Tech / Engineering Graduates — Top Government Opportunities:\n\n🏆 UPSC ESE (Engineering Services): IRS, CWC, CEA officers – Salary ₹56,100+\n⚡ SSC JE: 14,000+ posts in Civil/Elect/Mech – Quick join, 6 months prep\n🚂 RRB JE: Railway Junior Engineer, 7,000+ posts, good stability\n🔬 DRDO Scientist B: Defence R&D, GATE-based, ₹56,100 Level 10 pay\n🌐 ISRO Scientist SC: Space missions, 425 posts, prestigious Level 10\n⚡ NTPC/BHEL/ONGC/IOCL via GATE: PSU salary ₹40,000–₹80,000+\n\n💡 Strategy: Start with SSC JE (most accessible), then target GATE + DRDO/ISRO/PSU simultaneously. GATE score is valid 3 years – best investment for engineers.',

  ssc: 'SSC Exams Complete Guide 2025:\n\n✅ SSC CGL: Graduates only | 17,727 posts | Apply by 5 Jul 2025!\nIncome Tax Inspector, Sub-Inspector CBI, ASO MEA, Auditor\nSalary: ₹25,500–₹81,100 | Prestige: Highest in SSC\n\n✅ SSC CHSL: 12th Pass | LDC, DEO, Postal Assistant\nSalary: ₹19,900–₹63,200\n\n✅ SSC CPO: Graduate, Sub-Inspector Delhi Police / BSF / CISF\n\n✅ SSC GD: 10+2 | Constable in CRPF/BSF/CISF – 1 lakh+ posts\n\n✅ SSC JE: Engineers | Junior Engineer in CPWD/PWD\n\n📌 CGL 2025 is OPEN NOW – 17,727 vacancies, Last date: 5 Jul 2025!',

  banking: 'Banking Exams 2025 — Complete Overview:\n\n🏦 SBI Clerk: 13,735 posts, Last date 15 Jul 2025 ✅ OPEN!\n🏦 IBPS PO: 4,455 posts in 11 banks, Last date 12 Jul ✅ OPEN!\n🏦 NABARD Grade A/B: 152 posts, Last date 8 Jul ✅ OPEN!\n🏦 RBI Grade B: 294 elite posts, Last date 5 Aug ✅ OPEN!\n🏦 SEBI Grade A: 97 posts (Finance, IT, Legal), Last date 28 Jul\n🏦 IBPS Clerk: Expected Oct 2025 notification\n🏦 SBI PO: Expected Jun–Jul 2025 notification\n\n📚 Preparation: Focus on Quantitative Aptitude + Reasoning + English + Banking Awareness. 3 months for PO, 2 months for Clerk level. Use Bankersadda for daily practice.',

  upsc: 'UPSC Exam Guide 2025:\n\n🏛️ Civil Services (IAS/IPS): 1,009 posts | Prelims 25 May 2025!\nAge 21–32 | Any Graduate | 3-stage: Prelims → Mains → Interview\nSalary: ₹56,100–₹2,50,000 | Most prestigious exam in India\n\n⚙️ UPSC ESE (Engineering Services): IRS, CWC, CEA\n\n🚔 CAPF AC: Central Armed Police Forces, Assistant Commandant\n\n💰 EPFO EO/AO: Provident Fund Organisation, good salary\n\n🩺 UPSC CMS: Medical Officers in Central Health Services\n\n📚 For IAS: Study 8–10 hours/day for minimum 12 months.\nNCERT 6–12 is your foundation. Start with Laxmikanth (Polity), then Bipan Chandra (Modern History), then Shankar IAS Environment.',

  railway: 'Railway Job Guide 2025:\n\n🚂 RRB NTPC: 11,558 posts | Graduate | Last date 30 Jul ✅ OPEN!\nGoods Guard, Station Master, Commercial Clerk, Accounts Clerk\nSalary: ₹19,900–₹35,400 | Free family railway pass!\n\n🔧 RRB JE: Junior Engineer | Engineering graduates | GATE preferred\n\n🚂 RRB Group D: 1 lakh+ posts expected – 10th pass eligible\n\n🚔 RPF Constable: Railway Protection Force | 12th pass | 4,000+ posts\n\n✈️ RRB ALP: Assistant Loco Pilot | ITI + Diploma in Engg.\n\n📌 NTPC deadline 30 Jul 2025 – Apply NOW before it closes!',

  '12th': '12th Pass Government Jobs Available in 2025:\n\n✅ SSC CHSL: LDC/DEO/Postal Assistant | Apply via ssc.nic.in\n✅ RRB Group D: 1 lakh+ posts expected | Pan India Railways\n✅ CRPF/BSF/CISF Constable: Paramilitary, 5,000+ posts\n✅ Army Agniveer: Soldier GD / Clerk / Nursing Assistant\n✅ Air Force Agniveer Vayu: 3,500 posts | Last date 20 Jul!\n✅ Navy Agniveer MR/SSR: Multiple batches through the year\n✅ Post Office GDS: Rural delivery | 40,000+ posts annually\n✅ Delhi Police Constable: 6,000 posts | Last date 15 Aug ✅ OPEN!\n✅ CRPF Head Constable: 2,025 posts | Last date 30 May ⚠️ URGENT!\n\n📌 Air Force Agniveer and Delhi Police Constable are currently open!',

  apply: 'Complete Step-by-Step Application Guide:\n\n1. 📄 Read complete official notification PDF (eligibility, dates, documents)\n2. 🌐 Go ONLY to official website – verify URL before entering any data\n3. 📧 Register with permanent email + your mobile number (OTP verification)\n4. 📝 Fill form: name (exactly as 10th certificate), DOB, education %, category\n5. 📎 Upload photo (white background, 20–50KB), signature (10–20KB)\n6. 💳 Pay fee via UPI/Debit Card (save transaction ID always!)\n7. ✅ Submit → immediately download confirmation PDF (store 3 copies)\n\n🔗 Go to "How to Apply" page for the complete expert guide with detailed pro tips for each step!',

  prepare: '6-Month Government Exam Preparation Plan:\n\n📅 Month 1–2: Foundation\n• Maths: NCERT 6–10 basics → RS Aggarwal\n• Reasoning: 30 core topic types\n• English: Grammar rules (Wren & Martin) + 500 vocabulary\n\n📅 Month 3–4: Main Subjects\n• GK: NCERT History/Geography + Lucent GK\n• Banking Awareness (for banking exams)\n• Current Affairs: Daily newspaper habit\n\n📅 Month 5–6: Test Series\n• 50+ mock tests minimum\n• Analyse every mistake\n• Time management drills\n• Weak area focused revision\n\n📌 Visit "Preparation Hub" for exam-specific detailed study plans!',

  age: 'Government Exam Age Limits 2025:\n\n📋 SSC CGL: 18–32 years (post-specific)\n📋 SSC CHSL: 18–27 years\n🏦 SBI Clerk / IBPS PO: 20–28 / 20–30 years\n🏛️ UPSC Civil Services: 21–32 years (General)\n🚂 RRB NTPC: 18–33 years (category relaxation)\n🛡️ Defence Agniveer: 17.5–23 years\n🔬 DRDO/ISRO Scientist: up to 28/35 years\n\nAge Relaxation (universal across most exams):\n• OBC (Non-Creamy Layer): +3 years extra\n• SC/ST: +5 years extra\n• PwD (General): +10 years extra\n• Ex-Servicemen: as per service rules\n\n⚠️ Age is ALWAYS calculated on the application CLOSING DATE.',

  salary: 'Government Salary Guide (7th Pay Commission):\n\n🏛️ IAS/IPS (UPSC): ₹56,100–₹2,50,000/month\n🔬 DRDO/ISRO Scientist B: ₹56,100–₹1,77,500/month\n🏦 RBI Grade B Officer: ₹55,000–₹1,09,000/month\n🏥 AIIMS Nursing Officer: ₹44,900–₹1,42,400/month\n🎓 KVS PGT Teacher: ₹47,600–₹1,51,100/month\n📋 SSC CGL (CBI SI): ₹25,500–₹81,100/month\n🏦 SBI PO: ₹36,000–₹63,840/month\n🚂 RRB NTPC: ₹19,900–₹35,400/month\n\n💡 Pro tip: DA (currently 50%+), HRA (8–27%), Medical benefits add effectively 40–60% extra to the base pay scale. Total compensation is significantly higher than private sector CTC comparisons suggest.',

  default: '🤖 GovTrack AI – Your Personal Government Job Guide!\n\nI can help you with:\n• 💼 Job matching based on your qualification\n• 📚 Preparation tips and study plans\n• 📝 Step-by-step application guides\n• 💰 Salary and benefits information\n• ⏰ Upcoming deadlines you must not miss\n• 🎓 Category-specific recommendations\n\nAsk me anything:\n"Jobs for B.Tech students"\n"How to prepare for UPSC?"\n"Banking jobs for graduates"\n"What 12th pass jobs are open now?"\n"What is the age limit for SSC CGL?"\n"How much salary does an IAS get?"'
};

/* ─── SEARCH SUGGESTIONS ─────────────────────────────────── */
const SUGGESTS = [
  'SSC CGL 2025 graduate jobs',
  'UPSC Civil Services IAS 2025',
  'SBI Clerk banking jobs',
  'Railway NTPC graduate level',
  'IBPS PO banking exam',
  '12th pass government jobs',
  'Engineering PSU GATE jobs',
  'Army Air Force Defence Agniveer',
  'DRDO ISRO scientist vacancy',
  'High Court judicial assistant clerk',
  'KVS TGT PGT teacher recruitment',
  'AIIMS nursing officer healthcare',
  'RBI Grade B officer finance',
  'SEBI Grade A financial regulator',
  'NTPC BHEL power sector PSU',
  'State PSC APPSC TSPSC Group I',
];

/* ─── OFFICIAL SCRAPER SOURCES (used by backend) ─────────── */
const SCRAPER_SOURCES = [
  {name:'UPSC',url:'https://upsc.gov.in/recruitment_notices.html',category:'upsc'},
  {name:'SSC',url:'https://ssc.nic.in/portal/recruitment-notices',category:'ssc'},
  {name:'IBPS',url:'https://ibps.in/resources/crps/',category:'banking'},
  {name:'SBI Careers',url:'https://sbi.co.in/web/careers',category:'banking'},
  {name:'RRB CEN',url:'https://www.rrbcdg.gov.in/',category:'railways'},
  {name:'APPSC',url:'https://psc.ap.gov.in/notifications',category:'state'},
  {name:'TSPSC',url:'https://tspsc.gov.in/notifications',category:'state'},
  {name:'DRDO RAC',url:'https://rac.gov.in/recruitment',category:'central'},
  {name:'ISRO ICRB',url:'https://www.isro.gov.in/Careers.html',category:'central'},
  {name:'NCS Portal',url:'https://www.ncs.gov.in/Pages/default.aspx',category:'central'},
];
