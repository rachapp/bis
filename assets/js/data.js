/* ==========================================================
   SLRI BIS — site content
   ----------------------------------------------------------
   Edit THIS file to update the team, projects, techniques,
   labs, gallery and knowledge base. Pages render from it,
   so routine updates need no HTML editing.

   Lines marked TODO still need real information.
   ========================================================== */

window.BIS = {
  section: {
    name: 'Beamline Instrumentation Section',
    short: 'BIS',
    tagline: 'We design, build and maintain the instruments that turn synchrotron light into measurements.',
    contact: 'pornthep',   // team member (email prefix) shown as the general contact and website admin
    phone: '+66 44 217 040',   // SLRI switchboard (from slri.or.th)
  },

  /* ---------- organisation (About page) ----------
     The Beamline Division branch of the SLRI organization chart. Each section has an id; the one whose id
     matches section.short (lower-case) is this website's own section and is highlighted.
     url: link to that section's website. Leave '' until the section has one; then the name becomes a link.
     A sister site can copy this block as it is and only change section.short.                       */
  division: {
    deputy: { name: 'Deputy Director for Operation and Beamline Utilization', nameTh: 'รองผู้อำนวยการปฏิบัติการและใช้ประโยชน์ระบบลำเลียงแสง' },
    name: 'Beamline Division', nameTh: 'ฝ่ายระบบลำเลียงแสง',
    sections: [
      { id: 'bos', name: 'Beamline Operation Section', nameTh: 'ส่วนปฏิบัติการระบบลำเลียงแสง', url: '' },
      { id: 'bis', name: 'Beamline Instrumentation Section', nameTh: 'ส่วนพัฒนาอุปกรณ์ระบบลำเลียงแสง', url: '' },
      { id: 'bmd', name: 'Beamline Measurement and Data Management Section', nameTh: 'ส่วนระบบวัดและจัดการข้อมูล', url: '' },
      { id: 'bss', name: 'Beamline Support Section', nameTh: 'ส่วนสนับสนุนระบบลำเลียงแสง', url: '' },
      { id: 'bio', name: 'Bioimaging and Spectroscopy Section', nameTh: 'ส่วนสเปกโตรสโกปีและเทคนิคภาพทางชีวภาพ', url: '' },
      { id: 'crystal', name: 'Crystal Structures Section', nameTh: 'ส่วนศึกษาโครงสร้างผลึก', url: '' },
      { id: 'nano', name: 'Nano Structures Section', nameTh: 'ส่วนศึกษาโครงสร้างนาโน', url: '' },
      { id: 'xas', name: 'X-ray Spectroscopy Section', nameTh: 'ส่วนสเปกโตรสโกปีรังสีเอกซ์', url: '' },
      { id: 'tomo', name: 'Tomography and Imaging Section', nameTh: 'ส่วนเทคนิคภาพโทโมกราฟี', url: '' },
      { id: 'surface', name: 'Surface Sciences Section', nameTh: 'ส่วนศึกษาโครงสร้างพื้นผิว', url: '' },
    ],
  },

  /* ---------- team ----------
     title: kept for reference, not shown      roles: list, the first is the main one
     group: 'staff' | 'research' (Research Assistants, research project staff) | 'student'
     placeholder: true marks an empty slot; it is shown greyed out. Delete the flag when filled.
     photo: 'assets/img/team/<firstname>.jpg' (lower-case first name, e.g. chatree.jpg). If the file is
            not there yet the card shows initials, so the path can be set before the photo arrives.
     focus: beamlines + expertise, 3–6 tags. These also build the "Who to contact" table:
            tags starting with BL go under Beamlines, the rest under Topics.
     ext: internal phone extension(s)
     optional: nameTh (Thai name), education ('PhD in Physics, University, year'),
               bio (1–2 sentences), links { orcid, scholar, researchgate, linkedin }                 */
  team: [
    { title: 'Dr.', name: 'Chatree Saiyasombat', nameTh: 'ชาตรี ไสยสมบัติ', group: 'staff', photo: 'assets/img/team/chatree.jpg',
      roles: ['Acting Chief, Beamline Division', 'Head, Beamline Instrumentation Section', 'Beamline Scientist'],   // highest position first
      focus: ['BL1.1W', 'BL7.2W', 'Beamline instrumentation', 'In-situ measurement', 'XAS', 'XRD', 'GIXRD', 'XRF', 'TXRF', 'XRR', 'Residual stress'], email: 'chatree@slri.or.th', ext: '1493',
      education: 'PhD in Materials Science and Engineering, Lehigh University, USA',
      bio: 'Leads beamline operations and instrumentation development at SLRI, including beamline design for the 3.0 GeV SPS-II project. Works on in-situ measurement systems and synchrotron X-ray characterization (XAS, XRD, GIXRD, XRF, TXRF, XRR, residual stress).',
      links: { orcid: 'https://orcid.org/0000-0001-6643-5400', scholar: 'https://scholar.google.com/citations?hl=en&user=nnOKhlIAAAAJ' } },
    { title: 'Dr.', name: 'Pornthep Pongchalee', nameTh: 'พรเทพ ป้องชาลี', group: 'staff', photo: 'assets/img/team/pornthep.jpg?v=2',
      roles: ['Beamline Scientist'], focus: ['BL1.1W', 'DCM', 'Monochromators', 'Beamline optics', 'Optical metrology', 'Simulation'], email: 'pornthep@slri.or.th', ext: '1456',
      education: 'PhD in Physics, University of Strathclyde, UK',
      bio: 'Computational physicist turned instrument developer. PhD research on free-electron laser (FEL) simulation; now develops monochromators and optical metrology systems for the beamlines. Conceived the interactive simulations and games on this site, using that computational background to show how the instruments work.',
      links: { orcid: 'https://orcid.org/0009-0000-3854-4394', scholar: 'https://scholar.google.com/citations?user=CQnF1_0AAAAJ', github: 'https://github.com/rachapp' } },
    { title: 'Dr.', name: 'Phakkhananan Pakawanit', nameTh: 'ภัคนนันท์ ภัควนิตย์', group: 'staff', photo: 'assets/img/team/phakkhananan.jpg?v=1',
      roles: ['Beamline Scientist'], focus: ['BL1.2W', 'X-ray tomography (XTM)', 'Multilayer mirrors', 'Nanogenerators', 'Geopolymers', 'Biomaterials'], email: 'phakkhananan@slri.or.th', ext: '1472, 1690',
      education: 'PhD in Materials Science, Chiang Mai University, 2015',
      bio: 'Materials scientist and beamline scientist at BL1.2W, applying synchrotron X-ray tomography and materials characterization to nanogenerators and energy materials, geopolymers and industrial-waste materials, and biomaterials such as bone, dentin and food. Also works on multilayer mirrors, scintillators and perovskites.',
      links: { scholar: 'https://scholar.google.com/citations?hl=en&user=gHVVtMIAAAAJ', researchgate: 'https://www.researchgate.net/profile/Phakkhananan-Pakawanit', linkedin: 'https://th.linkedin.com/in/phakkhananan-pakawanit-66043712b' } },
    { title: 'Dr.', name: 'Wadwan Singhapong', nameTh: 'วาดวัน สิงหพงษ์', group: 'staff', photo: 'assets/img/team/wadwan.jpg',
      roles: ['Beamline Scientist'], focus: ['DMM', 'Multilayer', 'Multilayer optics', 'Thin films', 'Monochromators', 'Residual stress'], email: 'wadwan@slri.or.th', ext: '1648',
      education: 'PhD, University of Bath, UK, 2026',
      bio: 'Recently joined SLRI after a PhD at the University of Bath. Works on the design, fabrication and characterization of multilayer thin films, monochromators and laterally graded optics for synchrotron beamlines, including thin-film residual stress.',
      links: { orcid: 'https://orcid.org/0000-0002-1834-2303', researchgate: 'https://www.researchgate.net/profile/Wadwan-Singhapong-2' } },
    { title: 'Mr.', name: 'Surachet Rattanasuporn', nameTh: 'สุรเชษฐ์ รัตนสุพร', group: 'staff', photo: 'assets/img/team/surachet.jpg',
      roles: ['Laboratory Scientist'], focus: ['BL2.2', 'Beamline utilities'], email: 'surachet@slri.or.th', ext: '1402' },
    { title: 'Mrs.', name: 'Weeraya Wongtepa', nameTh: 'วีรญา วงษ์เตปา', group: 'staff', photo: 'assets/img/team/weeraya.jpg',
      roles: ['Laboratory Scientist'], focus: ['BL2.2', 'Beamline utilities'], email: 'weeraya@slri.or.th', ext: '1404' },
    { title: 'Miss', name: 'Duangjai Srisamut', nameTh: 'ดวงใจ ศรีสมุทร', group: 'staff', photo: 'assets/img/team/duangjai.jpg',
      roles: ['Laboratory Scientist'], focus: ['BL1.3W', 'SAXS/WAXS', 'FTIR spectroscopy', 'Raman spectroscopy', 'XRF', 'Materials characterisation'],
      email: 'duangjai@slri.or.th', ext: '1668', noContact: true,   // asked not to be listed under "Who to contact"
      education: 'MEng in Defence Technology, Navaminda Kasatriyadhiraj Royal Air Force Academy, Thailand',
      bio: 'Supports synchrotron SAXS/WAXS, FTIR and XRF experiments, and contributed to the matching box and KB mirror prototype projects. Background in polymer–carbon composites.',
      links: { orcid: 'https://orcid.org/0000-0001-6419-7023' } },
    { title: 'Miss', name: 'Miskawan Sriphakdee', nameTh: 'มิสกวัน ศรีภักดี', group: 'staff', photo: 'assets/img/team/miskawan.jpg',
      roles: ['Laboratory Scientist', 'PhD student (on study leave)'], focus: ['BL1.1W', 'KB mirror', 'AKB mirrors', 'Nano-imaging', 'Mirror alignment'], email: 'miskawan@slri.or.th', ext: '1763, 1691',
      education: 'MSc in Physics, Suranaree University of Technology, Thailand',
      bio: 'On study leave as a PhD student in Precision Engineering at The University of Osaka, Japan. Develops an AKB (advanced Kirkpatrick–Baez) mirror system for nano-imaging, with a main focus on mirror alignment.' },

    // Email pattern for everyone: firstname@slri.or.th (lower case)
    // ---- Research Assistants (ลูกจ้างโครงการวิจัย): 14 slots to fill in ----
    { title: 'Mr.', name: 'Kriangkrai Wanngoen', nameTh: 'เกรียงไกร แหวนเงิน', group: 'research', photo: 'assets/img/team/kriangkrai.jpg',
      roles: ['Research Assistant'], focus: ['Mechanical design', 'Manufacturing', 'Machine design'], email: 'kriangkrai@slri.or.th', ext: '',
      education: 'MEng in Mechatronics, Suranaree University of Technology, Thailand',
      bio: 'Develops mechanisms for beamline end stations.' },
    { title: 'Mr.', name: 'Pinphong Chainakorn', nameTh: 'ปิ่นพงศ์ ไชยนคร', group: 'research', photo: 'assets/img/team/pinphong.jpg',
      roles: ['Research Assistant'], focus: ['BL8', 'Front end', 'Vacuum chambers', 'IVU magnetic testing', 'Simulation'], email: 'pinphong@slri.or.th', ext: '',
      education: 'MEng in Mechanical Engineering, Rajamangala University of Technology Isan, Thailand',
      bio: 'Designs beamline front-end prototypes and IVU magnetic-testing equipment for the 3 GeV SPS-II project; previously designed and simulated its vacuum chambers.' },
    { name: 'Khanthaphot Saksrisakul', nameTh: 'คันธพจณ์ ศักดิ์ศรีสกุล', group: 'research', photo: 'assets/img/team/khanthaphot.jpg',
      roles: ['Research Assistant'], focus: ['BL1.1W', 'DCM control software', 'Mechanical CAD & 3D printing', 'XAS/XRD support', 'Python & data analysis', 'Linux/Web systems'], email: 'khanthaphot@slri.or.th', ext: '',
      education: 'MSc in Physics, Silpakorn University, Thailand',
      bio: 'Develops DCM control software, designs custom mechanical components via CAD/3D printing, and supports XAS/XRD beamline operations.' },
    { name: 'Nonthaphat Sutthimon', nameTh: 'นนทพัทธ์ สุทธิมล', group: 'research', photo: 'assets/img/team/nonthaphat.jpg',
      roles: ['Research Assistant', 'PhD student'],
      focus: ['BL7.2W', 'BL4.1', 'In-vacuum undulators (IVU)', 'Beamline mechanical design', 'Micro-XRF / TXRF setups', 'Magnetic measurement & simulation'],
      email: 'nonthaphat@slri.or.th', ext: '',
      education: 'MEng in Mechanical and Process System Engineering, Suranaree University of Technology, Thailand',
      bio: 'Designs, builds and installs end-station instrumentation, including the Micro-XRF/TXRF setups at BL7.2W, the IR OAP-mirror matching box at BL4.1 and a mobile Cryostream stand. Develops in-vacuum undulators (IVUs) for SPS-II, from magnetic design and simulation to high-precision field measurement (Hall probe, stretched wire, Helmholtz coil). PhD student in synchrotron light source engineering (TAS scholarship, SLRI–Mahidol University).' },
    { name: 'Natthapon Aumpai', nameTh: 'ณัฏฐพล อำไพ', group: 'research', photo: 'assets/img/team/natthapon.jpg',
      roles: ['Research Assistant'], focus: ['BL8', 'Design engineering', 'Engineering simulation', 'Heat transfer'],
      email: 'natthapon@slri.or.th', ext: '',
      education: 'MEng in Mechanical Engineering, Suranaree University of Technology, Thailand',
      bio: 'Designs and develops support structures for KB mirror alignment and an experimental test station for optical systems.' },
    { name: 'Theppitak Kunok', nameTh: 'เทพพิทักษ์ กุนอก', group: 'research', photo: 'assets/img/team/theppitak.jpg',
      roles: ['Research Assistant', 'PhD student'], focus: ['BL1.1W', 'BL1.2W', 'Mechanical design', 'Manufacturing', 'Machine design'],
      email: 'theppitak@slri.or.th', ext: '',
      education: 'MEng in Mechanical and Process System Engineering',   // TODO: add university
      bio: 'Designs beamline hardware and X-ray imaging systems. PhD student working on high-throughput synchrotron X-ray tomography.' },
    { name: 'Jadsada Saetiew', nameTh: 'เจษฎา แซ่เตี้ยว', group: 'research', photo: 'assets/img/team/jadsada.jpg',
      roles: ['Research Assistant'], focus: ['BL1.1W', 'Optical design', 'Optical alignment', 'Instrument control', 'Image analysis'],
      email: 'jadsada@slri.or.th', ext: '',
      education: 'MSc in Applied Physics, Suranaree University of Technology, Thailand',
      bio: 'Develops a mirror surface slope profiler for metrology and acceptance testing of X-ray beamline mirrors.',
      links: { scholar: 'https://scholar.google.com/citations?user=8A_LDpoAAAAJ' } },
    { name: 'Noppharit Wasanbongngem', nameTh: 'นพพริษฐ์ วสันต์บ้งงึ้ม', group: 'research', photo: 'assets/img/team/noppharit.jpg',
      roles: ['Research Assistant', 'PhD student'],
      focus: ['BL1.3W', 'In-vacuum wiggler (IVW)', 'Beamline engineering', 'Magnetic design & measurement', 'Structural simulation', 'Vacuum chamber design', 'Acrylic chambers for archaeological artifacts'],
      email: 'noppharit@slri.or.th', ext: '',
      education: 'MEng in Industrial Engineering, Rajamangala University of Technology Isan, Thailand',
      bio: 'Develops in-vacuum wiggler technology for next-generation synchrotron light sources, designs SAXS/WAXS end stations for the 3 GeV SPS-II facility, and supports the design and maintenance of BL1.3W. PhD student (TAS scholarship, Mahidol University).' },
    { name: 'Apiwat Inchoo', nameTh: 'อภิวัฒน์ อินทร์ชู', group: 'research', photo: 'assets/img/team/apiwat.jpg',
      roles: ['Research Assistant'], focus: ['Beamline mechanical design', 'Manufacturing', 'Precision measuring instruments', 'Controller'],
      email: 'apiwat@slri.or.th', ext: '',
      education: 'MEng in Mechanical and Process System Engineering, Suranaree University of Technology, Thailand',
      bio: 'Designs machinery and support equipment for the beamlines.' },
    { name: 'Autthapol Chuenprakhon', nameTh: 'อรรถพล ชื่นประโคน', group: 'research', photo: 'assets/img/team/autthapol.jpg',
      roles: ['Research Assistant'], focus: ['Thin film deposition', 'DC magnetron sputtering', 'Multilayer coatings'],
      email: 'autthapol@slri.or.th', ext: '',
      education: 'MSc in Physics, Mahasarakham University, Thailand',
      bio: 'Develops a multilayer deposition system for fabricating single-layer and multilayer thin-film coatings by DC magnetron sputtering.' },
    { name: 'Firstname Lastname', group: 'research', placeholder: true, photo: '', roles: ['Research Assistant'], focus: [], email: '', ext: '' },
    { name: 'Firstname Lastname', group: 'research', placeholder: true, photo: '', roles: ['Research Assistant'], focus: [], email: '', ext: '' },
    { name: 'Firstname Lastname', group: 'research', placeholder: true, photo: '', roles: ['Research Assistant'], focus: [], email: '', ext: '' },
    { name: 'Firstname Lastname', group: 'research', placeholder: true, photo: '', roles: ['Research Assistant'], focus: [], email: '', ext: '' },
  ],

  /* ---------- projects ----------
     lab: id from `labs` below.  sim: optional link to a related simulation.
     image: optional photo path.  Summaries are generic descriptions of
     each system; replace them with the section's own text.               */
  projects: [
    { id: 'multilayer', title: 'Multilayer deposition system', lab: 'thinfilm', tags: ['Thin films', 'X-ray optics'],
      summary: 'A deposition system for multilayer coatings: stacks of alternating thin layers whose period sets which X-ray wavelength they reflect. Used to make reflective coatings for X-ray optics.' },
    { id: 'dcm', title: 'Double-crystal monochromator (DCM)', lab: 'optics', tags: ['Monochromator', 'Bragg diffraction'], sim: 'sims/bragg.html',
      summary: 'Two parallel crystals that select a single photon energy by Bragg diffraction while keeping the exit beam parallel to the incoming one. Includes mechanics, motion control and alignment.' },
    { id: 'kb', title: 'KB mirror', lab: 'optics', tags: ['Focusing', 'Grazing incidence'], sim: 'sims/beamline-3d.html',
      summary: 'A Kirkpatrick–Baez pair: two curved grazing-incidence mirrors, one focusing vertically and one horizontally, to produce a small focal spot at the sample.' },
    { id: 'diagnostics', title: 'Beamline diagnostics', lab: 'diagnostics', tags: ['Beam position', 'Flux'],
      summary: 'Instruments that tell us where the beam is, how big it is and how intense it is, such as fluorescent screens, beam position monitors and ionisation chambers.' },
    { id: 'id', title: 'Insertion devices', lab: 'diagnostics', tags: ['Undulator', 'Wiggler', 'Magnets'],
      summary: 'Periodic magnet arrays placed in straight sections of the storage ring. They make electrons wiggle and emit far more intense light than a bending magnet.' },
    { id: 'gas', title: 'Auto-gas mixing system', lab: 'automation', tags: ['Gas control', 'Automation'],
      summary: 'Automatic preparation of gas mixtures with controlled composition for beamline instruments (for example, ionisation chamber fill gases).' },   // TODO: confirm the application
    { id: 'robotics', title: 'Beamline automation and robotics', lab: 'automation', tags: ['Motion control', 'Robotics'],
      summary: 'Motorised stages, sample changers and control software that let beamlines run scans and change samples automatically.' },
    { id: 'metrology', title: 'High-precision optical metrology', lab: 'metrology', tags: ['Slope error', 'Surface shape'],
      summary: 'Measuring the shape, slope error and roughness of X-ray mirrors and optical surfaces, so optics can be accepted, corrected and aligned.' },
  ],

  /* ---------- in-house techniques (shown on the Labs page as capabilities; the section does not take user requests) ---------- */
  capabilities: [
    { id: 'xrr', name: 'X-ray reflectivity (XRR)', icon: 'xrr', lab: 'thinfilm',
      measures: ['Layer thickness', 'Density', 'Surface and interface roughness'],
      how: 'X-rays hit the sample at grazing angles and the reflected intensity is recorded while the angle is scanned. Interference between reflections from the surface and buried interfaces produces fringes (Kiessig fringes). Their spacing gives the layer thickness, the critical angle gives the density, and the fall-off gives the roughness.', },
    { id: 'stress', name: 'Residual stress', icon: 'stress', lab: 'thinfilm',
      measures: ['In-plane stress in films and coatings'],
      how: 'Residual stress is the stress left in a film or part after it is made.', },
  ],

  /* ---------- labs (draft grouping, rename as needed) ----------
     id is used in links (labs.html#id). icon: a key from BIS_ICONS      */
  labs: [
    { id: 'thinfilm', name: 'Thin Film & Multilayer Lab', icon: 'layers',
      summary: 'Deposition and characterisation of thin films and multilayer coatings for X-ray optics.' },
    { id: 'optics', name: 'X-ray Optics Lab', icon: 'optics',
      summary: 'Monochromators and focusing mirrors: design, assembly and alignment.' },
    { id: 'metrology', name: 'Optical Metrology Lab', icon: 'metrology',
      summary: 'High-precision measurement of optical surfaces in a temperature-controlled room.' },
    { id: 'diagnostics', name: 'Diagnostics & Insertion Device Lab', icon: 'detector',
      summary: 'Beam diagnostics and insertion device magnets.' },
    { id: 'automation', name: 'Automation & Robotics Lab', icon: 'motion',
      summary: 'Motion control, robotics, gas handling and control software.' },
  ],

  /* ---------- news & activities ----------
     date: 'YYYY-MM-DD'. titleTh / summaryTh optional (shown when the site is in Thai).
     image: optional photo path. link: optional URL for "Read more".
     placeholder: true marks a sample entry; delete those when real news is added.   */
  news: [
    { date: '2026-10-07', tag: 'Lab work', image: 'assets/img/gallery/2026-10-kb-mirror-assembly/04.jpg', link: 'news.html#gallery',
      title: 'KB mirror system assembled in the lab', titleTh: 'ประกอบระบบกระจก KB ในห้องปฏิบัติการ',
      summary: 'The team assembled a Kirkpatrick–Baez (KB) mirror system in the lab. A KB system uses two curved grazing-incidence mirrors to focus X-rays to a small spot. The mirror stage carries micrometer adjusters, a displacement sensor and linear encoders for adjusting and monitoring the mirror position. We used an autocollimator to align the stage axes perpendicular to each other. Alignment and testing continue in the lab.',
      summaryTh: 'ทีมประกอบระบบกระจก Kirkpatrick–Baez (KB) ในห้องปฏิบัติการ ระบบนี้ใช้กระจกโค้งสองบานที่รับรังสีเอกซ์ในมุมเฉียง (grazing incidence) เพื่อโฟกัสรังสีเอกซ์ให้เป็นจุดเล็ก ฐานกระจกติดตั้งไมโครมิเตอร์ปรับตำแหน่ง เซนเซอร์วัดระยะ และเอนโค้ดเดอร์ สำหรับปรับและติดตามตำแหน่งของกระจก และใช้ออโตคอลลิเมเตอร์ (autocollimator) ในการปรับตั้งให้แกนของฐานตั้งฉากกัน ขณะนี้กำลังปรับตั้งและทดสอบต่อในห้องปฏิบัติการ' },
  ],

  /* ---------- publications (entered by hand) ----------
     { year: 2025, title: '…', authors: 'A. Author, B. Author', venue: 'Journal name',
       volume: '12', pages: '100–110', type: 'journal' | 'conference' | 'report' | 'thesis',
       doi: '10.xxxx/…' (without https://doi.org/), members: ['Pornthep Pongchalee'] }        */
  publications: [],

  /* ---------- join us ---------- */
  openings: [],   // e.g. { title: 'Research Assistant (X-ray optics)', deadline: '2027-01-31', summary: '…', href: '' }

  /* ---------- activity gallery ----------
     src: photo path (e.g. 'assets/img/gallery/2026-03-open-house.jpg').
     Leave src empty to show a placeholder tile.
     Recommended: JPG, long side 1600 px, under 400 KB.                   */
  gallery: [
    // one folder per activity: assets/img/gallery/<yyyy-mm>-<activity>/01.jpg … (long side 1600 px, < 400 KB); originals in ../photos-original/
    { src: 'assets/img/gallery/2026-10-kb-mirror-assembly/01.jpg', caption: 'Assembling the KB mirror system', captionTh: 'ประกอบระบบกระจก KB', date: '2026-10', tag: 'Lab work' },
    { src: 'assets/img/gallery/2026-10-kb-mirror-assembly/02.jpg', caption: 'Fitting a component under the mirror stage', captionTh: 'ติดตั้งชิ้นส่วนใต้ฐานกระจก', date: '2026-10', tag: 'Lab work' },
    { src: 'assets/img/gallery/2026-10-kb-mirror-assembly/03.jpg', caption: 'Micrometer adjusters, displacement sensor and linear encoders on the KB mirror stage', captionTh: 'ไมโครมิเตอร์ปรับตำแหน่ง เซนเซอร์วัดระยะ และเอนโค้ดเดอร์บนฐานกระจก KB', date: '2026-10', tag: 'Lab work' },
    { src: 'assets/img/gallery/2026-10-kb-mirror-assembly/04.jpg', caption: 'Aligning the KB mirror assembly', captionTh: 'ปรับตั้งชุดกระจก KB', date: '2026-10', tag: 'Lab work' },
  ],

  /* ---------- knowledge base ----------
     kind: 'article' | 'manual' | 'video' | 'slides'
     href: relative link to a file under km/ or an external URL          */
  km: [
    { title: 'How a double-crystal monochromator selects energy', kind: 'article', topic: 'X-ray optics', date: '2026-10-02', href: 'sims/bragg.html', summary: 'Bragg’s law, crystal choice and harmonics, with an interactive simulation.' },
    { title: 'How electrons are steered: bending magnets', kind: 'article', topic: 'Accelerator', date: '2026-10-01', href: 'sims/module1/index.html', summary: 'Lorentz force and magnetic rigidity, explored in the Steer the electron game.' },
  ],

  /* ---------- simulations & games ---------- */
  sims: [
    { title: 'Siam Photon Source (SPS) and beamlines', href: 'sims/siam-photon.html', kind: 'Interactive · top + 3D view', icon: 'sim', thumb: 'assets/img/sims/siam-photon.jpg', credit: 'Pornthep Pongchalee', creditId: 'pornthep',
      summary: 'The 1.2 GeV Siam Photon Source (SPS) with its insertion devices (MPW, U60, SWLS) and beamlines. Light leaves each bend and travels down the beamlines. Explore it from the top or in a rotatable 3D view.' },
    { title: 'Steer the electron (Module 1)', href: 'sims/module1/index.html', kind: 'Three.js · game · Thai UI', icon: 'game', thumb: 'assets/img/sims/module1.jpg', credit: 'Pornthep Pongchalee', creditId: 'pornthep',
      summary: 'Place bending magnets to guide an electron bunch to a target, change beam energy, then close a storage ring. Real units, Boris-pusher physics.' },
    { title: 'Beamline explorer (3D)', href: 'sims/beamline-3d.html', kind: 'Three.js · WebGL', icon: 'sim', thumb: 'assets/img/sims/beamline-3d.jpg', credit: 'Pornthep Pongchalee', creditId: 'pornthep',
      summary: 'Fly along a beamline from the source to the detector. Click a component to learn what it does.' },
    { title: 'Monochromator: Bragg’s law', href: 'sims/bragg.html', kind: 'Canvas · interactive', icon: 'optics', thumb: 'assets/img/sims/bragg.jpg', credit: 'Pornthep Pongchalee', creditId: 'pornthep',
      summary: 'Rotate a Si crystal pair and see which photon energy passes, including higher harmonics.' },
    { title: 'Sample alignment challenge', href: 'sims/align-game.html', kind: 'Mini game · XRR alignment', icon: 'game', thumb: 'assets/img/sims/align-game.jpg', credit: 'Pornthep Pongchalee', creditId: 'pornthep',
      summary: 'Align a sample on a real stage stack (z_bottom lift, ±5° swivel, top_z lift and an adapter plate) from a motion controller: put the adapter on the centre of rotation, half-cut and level it, then load a sample and correct it with top_z. Ray-traced beam, step-and-dwell scans.' },
    { title: 'Slope scan simulator (autocollimator + pentaprism)', href: 'https://saetiew.github.io/slope-scan-simulator/', external: true, kind: 'Interactive · Thai UI · external site', icon: 'metrology', thumb: 'assets/img/sims/slope-scan.jpg', credit: 'Jadsada Saetiew', creditId: 'jadsada',
      summary: 'Measure the slope error of an X-ray mirror by scanning a pentaprism. Set the mirror slope profile, prism position and tilt, focal length and distances, and watch the rays and the spot on the CMOS move. Run the scan to recover the slope and height profile.' },
    { title: 'Collimator and spatial-filter calculator', href: 'https://saetiew.github.io/collimator-calculator/', external: true, kind: 'Calculator · Thai/English · external site', icon: 'optics', thumb: 'assets/img/sims/collimator.jpg', credit: 'Jadsada Saetiew', creditId: 'jadsada',
      summary: 'Choose the laser, two lenses and a pinhole, and read off the output beam size, how far it stays parallel, the waist position, Rayleigh range and a recommended pinhole size, with the equations behind each number.' },
    { title: 'Fizeau interferometer bench', href: 'https://saetiew.github.io/fizeau-simulator/', external: true, kind: 'Interactive · Thai UI · external site', icon: 'metrology', thumb: 'assets/img/sims/fizeau.jpg', credit: 'Jadsada Saetiew', creditId: 'jadsada',
      summary: 'A HeNe Fizeau bench with beam expander, beam splitter, reference flat and camera. Change the lenses, pinhole and spacing and see the fringe image, fringe visibility, coherence, and a phase-shifting surface measurement.' },
    { title: 'X-ray tomographic microscopy (XTM) bench', href: 'https://saetiew.github.io/xtm-simulator/', external: true, kind: 'Interactive · Thai UI · external site', icon: 'detector', thumb: 'assets/img/sims/xtm.jpg', credit: 'Jadsada Saetiew', creditId: 'jadsada',
      summary: 'Follow X-rays through a rotating sample onto a scintillator and camera. Swap the objective lens, scintillator thickness and sample to see the pixel size, field of view, focus, phase contrast and scan time, and the steps to redo after each change.' },
  ],
};
