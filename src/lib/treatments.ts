/**
 * Treatment content. General patient-education text only.
 * IMPORTANT: every entry must be reviewed and approved by the clinic's dentist
 * before launch. Set `reviewedBy` once approved (shown on the page).
 */

export type Treatment = {
  slug: string;
  name: string;
  group: "General care" | "Restorative" | "Surgical" | "Orthodontic" | "Cosmetic" | "Children";
  summary: string;
  intro: string;
  reasons: string[];
  procedure: string;
  steps: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  related: string[];
  reviewedBy?: string;
};

export const treatments: Treatment[] = [
  {
    slug: "general-dentistry",
    name: "General Dentistry",
    group: "General care",
    summary: "Check-ups, diagnosis and preventive care for the whole family.",
    intro: "Regular dental check-ups help find problems early, when treatment is simpler. Our general dentistry visits cover examination, advice and a plan that suits you.",
    reasons: ["It has been more than six months since your last check-up", "Tooth sensitivity or mild pain", "Bleeding gums while brushing", "Bad breath that does not go away", "You want a second opinion on a treatment plan"],
    procedure: "The dentist reviews your medical history, examines your teeth, gums and bite, and may advise X-rays where needed. You then receive a clear explanation of findings and options.",
    steps: [
      { title: "Consultation", text: "We listen to your concerns and review your medical history." },
      { title: "Examination", text: "Teeth, gums, bite and soft tissues are checked carefully." },
      { title: "Diagnosis", text: "X-rays or other tests are advised only when needed." },
      { title: "Your plan", text: "Options, timelines and costs are explained before any treatment." },
    ],
    faqs: [
      { q: "How often should I visit the dentist?", a: "Most people benefit from a check-up every six months. Your dentist may suggest a different interval based on your oral health." },
      { q: "Do I need X-rays at every visit?", a: "No. X-rays are advised only when the dentist needs more information to diagnose a problem." },
    ],
    related: ["dental-cleaning-and-scaling", "dental-fillings", "pediatric-dentistry"],
  },
  {
    slug: "dental-implants",
    name: "Dental Implants",
    group: "Surgical",
    summary: "A fixed, long-lasting way to replace missing teeth.",
    intro: "A dental implant replaces the root of a missing tooth and supports a crown, bridge or denture. Implants are planned carefully around your bone, gums and general health.",
    reasons: ["One or more missing teeth", "Loose or uncomfortable dentures", "Difficulty chewing because of gaps", "You prefer not to have neighbouring teeth prepared for a bridge"],
    procedure: "After a detailed assessment and imaging, the implant is placed in the jaw under local anaesthesia. Once it has bonded with the bone over a healing period, the final tooth is fitted.",
    steps: [
      { title: "Assessment", text: "Examination, imaging and a review of your health." },
      { title: "Planning", text: "Implant position, timeline and costs are explained." },
      { title: "Placement", text: "The implant is placed under local anaesthesia." },
      { title: "Healing", text: "The implant bonds with the bone over a few months." },
      { title: "Final tooth", text: "A crown, bridge or denture is attached to the implant." },
    ],
    faqs: [
      { q: "Is implant surgery painful?", a: "The procedure is done under local anaesthesia. Some soreness afterwards is common and is managed with the advice and medicines your dentist recommends." },
      { q: "Is everyone suitable for implants?", a: "Suitability depends on bone, gum health and general health. Your dentist will assess this before recommending implants." },
    ],
    related: ["dental-crowns", "dental-bridges", "dentures"],
  },
  {
    slug: "root-canal-treatment",
    name: "Root Canal Treatment",
    group: "Restorative",
    summary: "Saving a painful or infected tooth instead of removing it.",
    intro: "When the pulp inside a tooth becomes inflamed or infected, root canal treatment cleans and seals the inside of the tooth so it can be kept.",
    reasons: ["Lingering pain with hot or cold", "Pain while biting", "Swelling or a pimple on the gum", "A deep cavity or a cracked tooth", "Darkening of a tooth"],
    procedure: "Under local anaesthesia, the infected pulp is removed, the canals are cleaned and shaped, and then filled and sealed. Many teeth need a crown afterwards for strength.",
    steps: [
      { title: "Diagnosis", text: "Examination and X-ray to confirm the cause." },
      { title: "Anaesthesia", text: "The tooth is numbed for comfort." },
      { title: "Cleaning", text: "Infected pulp is removed and canals are cleaned." },
      { title: "Sealing", text: "Canals are filled and the tooth is sealed." },
      { title: "Restoration", text: "A filling or crown protects the treated tooth." },
    ],
    faqs: [
      { q: "How many visits does a root canal take?", a: "It can take one or more visits depending on the tooth and the infection. Your dentist will tell you what to expect." },
      { q: "Will I need a crown?", a: "Back teeth often need a crown after root canal treatment to prevent fracture. Your dentist will advise you." },
    ],
    related: ["dental-crowns", "dental-fillings", "general-dentistry"],
  },
  {
    slug: "teeth-whitening",
    name: "Teeth Whitening",
    group: "Cosmetic",
    summary: "A brighter smile with professionally supervised whitening.",
    intro: "Professional whitening lightens natural tooth colour safely under a dentist's supervision. A check-up first makes sure whitening is suitable for you.",
    reasons: ["Staining from tea, coffee or tobacco", "Teeth that have darkened with age", "Preparing for a special occasion"],
    procedure: "After cleaning and an examination, a whitening gel is applied in the clinic, with your gums protected. Results vary from person to person.",
    steps: [
      { title: "Check-up", text: "We make sure teeth and gums are healthy." },
      { title: "Shade record", text: "Your starting shade is recorded." },
      { title: "Whitening", text: "Gel is applied with gums protected." },
      { title: "Aftercare", text: "Advice on diet and maintenance." },
    ],
    faqs: [
      { q: "Will whitening work on crowns or fillings?", a: "No. Whitening only changes natural tooth colour; existing crowns and fillings keep their shade." },
      { q: "Does whitening cause sensitivity?", a: "Temporary sensitivity can occur. Your dentist will advise you how to manage it." },
    ],
    related: ["cosmetic-dentistry", "smile-makeover", "dental-cleaning-and-scaling"],
  },
  {
    slug: "dental-cleaning-and-scaling",
    name: "Dental Cleaning & Scaling",
    group: "General care",
    summary: "Removing plaque and tartar to keep gums healthy.",
    intro: "Tartar cannot be removed by brushing at home. Professional cleaning and scaling removes it and helps prevent gum disease.",
    reasons: ["Bleeding gums", "Visible tartar or staining", "Bad breath", "It has been a while since your last cleaning"],
    procedure: "Using ultrasonic and hand instruments, the dentist removes plaque and tartar above and just below the gum line, then polishes the teeth.",
    steps: [
      { title: "Examination", text: "Gums and tartar build-up are assessed." },
      { title: "Scaling", text: "Tartar is gently removed." },
      { title: "Polishing", text: "Surface stains are polished away." },
      { title: "Advice", text: "Brushing and flossing tips for home care." },
    ],
    faqs: [
      { q: "Does scaling damage enamel?", a: "No. Professional scaling removes tartar, not tooth structure." },
      { q: "How often should I get my teeth cleaned?", a: "Usually every six months, or as your dentist advises based on your gum health." },
    ],
    related: ["gum-treatment", "general-dentistry", "teeth-whitening"],
  },
  {
    slug: "dental-fillings",
    name: "Dental Fillings",
    group: "Restorative",
    summary: "Tooth-coloured fillings to repair decay and small fractures.",
    intro: "Fillings restore teeth damaged by decay or minor fractures. Tooth-coloured materials blend in with your natural teeth.",
    reasons: ["A visible hole or dark spot on a tooth", "Food getting stuck in a tooth", "Sensitivity to sweets or cold", "A chipped tooth"],
    procedure: "The decayed part is removed, the tooth is cleaned and the filling material is placed in layers, shaped and polished.",
    steps: [
      { title: "Diagnosis", text: "The extent of decay is checked." },
      { title: "Preparation", text: "Decay is removed and the tooth cleaned." },
      { title: "Filling", text: "Material is placed and shaped." },
      { title: "Finishing", text: "Your bite is checked and the filling polished." },
    ],
    faqs: [
      { q: "How long do fillings last?", a: "It depends on the material, the size of the filling and your oral habits. Regular check-ups help them last longer." },
      { q: "Can I eat after a filling?", a: "Your dentist will tell you when to eat, depending on the material used and whether anaesthesia was given." },
    ],
    related: ["root-canal-treatment", "dental-crowns", "general-dentistry"],
  },
  {
    slug: "dental-crowns",
    name: "Dental Crowns",
    group: "Restorative",
    summary: "Caps that protect and restore weak or damaged teeth.",
    intro: "A crown covers a weakened tooth to restore its shape, strength and appearance — often after root canal treatment or a large filling.",
    reasons: ["A tooth after root canal treatment", "A cracked or heavily filled tooth", "A badly shaped or discoloured tooth", "To cover a dental implant"],
    procedure: "The tooth is shaped, an impression or scan is taken and a temporary crown is placed. The final crown is fitted at a later visit.",
    steps: [
      { title: "Assessment", text: "The tooth and its support are checked." },
      { title: "Preparation", text: "The tooth is shaped for the crown." },
      { title: "Impression", text: "A precise impression or scan is taken." },
      { title: "Fitting", text: "The final crown is fitted and the bite adjusted." },
    ],
    faqs: [
      { q: "What are crowns made of?", a: "Common options include ceramic, zirconia and metal-ceramic. Your dentist will recommend one based on the tooth's position and your needs." },
      { q: "Will the crown look natural?", a: "Tooth-coloured crowns are matched to the shade of your neighbouring teeth." },
    ],
    related: ["root-canal-treatment", "dental-bridges", "dental-implants"],
  },
  {
    slug: "dental-bridges",
    name: "Dental Bridges",
    group: "Restorative",
    summary: "Fixed replacement for one or more missing teeth.",
    intro: "A bridge fills a gap by attaching an artificial tooth to the teeth (or implants) on either side.",
    reasons: ["A missing tooth or teeth", "Neighbouring teeth drifting into a gap", "Difficulty chewing on one side"],
    procedure: "Supporting teeth are prepared, impressions are taken and a temporary bridge is placed until the final bridge is fitted.",
    steps: [
      { title: "Assessment", text: "We check the supporting teeth and gums." },
      { title: "Preparation", text: "Supporting teeth are shaped." },
      { title: "Impression", text: "An impression or scan is taken." },
      { title: "Fitting", text: "The bridge is fitted and adjusted." },
    ],
    faqs: [
      { q: "Bridge or implant — which is better?", a: "Both have advantages. Your dentist will explain the options after examining the gap and neighbouring teeth." },
      { q: "How do I clean under a bridge?", a: "Special floss or interdental brushes help. We will show you how." },
    ],
    related: ["dental-implants", "dental-crowns", "dentures"],
  },
  {
    slug: "dentures",
    name: "Dentures",
    group: "Restorative",
    summary: "Complete and partial dentures for comfortable chewing and smiling.",
    intro: "Dentures replace several or all missing teeth. They can be removable or supported by implants for better stability.",
    reasons: ["Several or all teeth missing", "Loose or ill-fitting old dentures", "Difficulty eating or speaking"],
    procedure: "Impressions and bite records are taken, a trial set is checked for fit and appearance, and the final dentures are delivered with care instructions.",
    steps: [
      { title: "Examination", text: "Gums and remaining teeth are assessed." },
      { title: "Impressions", text: "Accurate impressions and bite records." },
      { title: "Trial", text: "A try-in to check fit, bite and look." },
      { title: "Delivery", text: "Final dentures with adjustments and care advice." },
    ],
    faqs: [
      { q: "How long does it take to get used to dentures?", a: "Most people adapt over a few weeks. Follow-up visits help adjust the fit." },
      { q: "Can implants hold my dentures in place?", a: "Yes, implant-supported dentures are an option for many patients. Your dentist will assess suitability." },
    ],
    related: ["dental-implants", "dental-bridges", "general-dentistry"],
  },
  {
    slug: "orthodontics-and-braces",
    name: "Orthodontics & Braces",
    group: "Orthodontic",
    summary: "Straightening teeth and correcting the bite.",
    intro: "Braces gradually move teeth into better positions, improving the bite, appearance and ease of cleaning.",
    reasons: ["Crowded or spaced teeth", "Protruding teeth", "Overbite, underbite or crossbite", "Difficulty cleaning between crooked teeth"],
    procedure: "After records and planning, brackets and wires are fitted and adjusted at regular visits. Retainers keep teeth in place afterwards.",
    steps: [
      { title: "Records", text: "Photos, X-rays and impressions are taken." },
      { title: "Plan", text: "Treatment length and options are explained." },
      { title: "Fitting", text: "Braces are placed." },
      { title: "Adjustments", text: "Regular visits to guide tooth movement." },
      { title: "Retention", text: "Retainers protect the result." },
    ],
    faqs: [
      { q: "Is there an age limit for braces?", a: "No. Adults as well as children can have orthodontic treatment if teeth and gums are healthy." },
      { q: "How long will I wear braces?", a: "It varies with each case. Your dentist will give an estimate after planning." },
    ],
    related: ["clear-aligners", "pediatric-dentistry", "smile-makeover"],
  },
  {
    slug: "clear-aligners",
    name: "Clear Aligners",
    group: "Orthodontic",
    summary: "Nearly invisible, removable trays to straighten teeth.",
    intro: "Clear aligners are custom trays that move teeth in small steps. They are removable for eating and cleaning.",
    reasons: ["Mild to moderate crowding or spacing", "You prefer a discreet option to braces", "Relapse after earlier orthodontic treatment"],
    procedure: "A digital plan is made from scans of your teeth. You wear each set of aligners for the advised time and visit for progress checks.",
    steps: [
      { title: "Assessment", text: "We check whether aligners suit your case." },
      { title: "Scan & plan", text: "A digital plan of tooth movement is created." },
      { title: "Wear", text: "Aligners are worn most of the day." },
      { title: "Reviews", text: "Regular check-ups track progress." },
    ],
    faqs: [
      { q: "How many hours a day must I wear aligners?", a: "Aligners work only when worn as advised — usually most of the day and night. Your dentist will give exact guidance." },
      { q: "Can aligners treat every case?", a: "Not every case. Some bite problems are better treated with braces. Your dentist will advise you." },
    ],
    related: ["orthodontics-and-braces", "smile-makeover", "teeth-whitening"],
  },
  {
    slug: "wisdom-tooth-removal",
    name: "Wisdom Tooth Removal",
    group: "Surgical",
    summary: "Careful removal of painful or impacted wisdom teeth.",
    intro: "Wisdom teeth that do not have enough room can cause pain, swelling or infection. Removal is planned by an oral surgeon after imaging.",
    reasons: ["Pain or swelling at the back of the jaw", "Repeated gum infection around a wisdom tooth", "Decay in a wisdom tooth or the tooth next to it", "Difficulty opening the mouth"],
    procedure: "After an X-ray to see the tooth's position, the tooth is removed under local anaesthesia. You receive clear aftercare instructions.",
    steps: [
      { title: "Imaging", text: "X-ray to assess the tooth's position." },
      { title: "Plan", text: "The procedure and recovery are explained." },
      { title: "Removal", text: "Done under local anaesthesia." },
      { title: "Recovery", text: "Aftercare advice and a review visit." },
    ],
    faqs: [
      { q: "Do all wisdom teeth need removal?", a: "No. Healthy, well-positioned wisdom teeth can often be kept. Removal is advised only when there is a reason." },
      { q: "How long is recovery?", a: "Most people feel better within a few days. Your dentist will advise you based on the procedure." },
    ],
    related: ["general-dentistry", "dental-implants", "gum-treatment"],
  },
  {
    slug: "pediatric-dentistry",
    name: "Pediatric Dentistry",
    group: "Children",
    summary: "Gentle dental care for children.",
    intro: "Early dental visits help children feel comfortable and keep milk teeth healthy until they are ready to fall out naturally.",
    reasons: ["Your child's first dental visit", "Cavities in milk teeth", "Thumb-sucking habits", "Crooked or crowded teeth in growing children"],
    procedure: "Visits are kept calm and friendly. Treatment may include check-ups, fluoride application, sealants and fillings, with advice for parents.",
    steps: [
      { title: "Friendly visit", text: "A relaxed introduction to the clinic." },
      { title: "Check-up", text: "Teeth, gums and growth are checked." },
      { title: "Prevention", text: "Fluoride or sealants where advised." },
      { title: "Parent advice", text: "Diet, brushing and habit guidance." },
    ],
    faqs: [
      { q: "When should my child first see a dentist?", a: "A first visit is commonly advised when the first teeth appear. Ask your dentist what is right for your child." },
      { q: "Are milk teeth important?", a: "Yes. They help with eating, speech and guiding the adult teeth into place." },
    ],
    related: ["general-dentistry", "orthodontics-and-braces", "dental-fillings"],
  },
  {
    slug: "gum-treatment",
    name: "Gum Treatment",
    group: "General care",
    summary: "Treating bleeding, swollen or receding gums.",
    intro: "Healthy gums support your teeth. Gum disease is common and often painless at first, so early treatment matters.",
    reasons: ["Bleeding while brushing", "Red or swollen gums", "Receding gums or longer-looking teeth", "Loose teeth", "Persistent bad breath"],
    procedure: "Treatment depends on the stage of gum disease and may include deep cleaning below the gum line, medicines advised by the dentist and regular maintenance visits.",
    steps: [
      { title: "Gum assessment", text: "Pocket depths and bone levels are checked." },
      { title: "Deep cleaning", text: "Plaque and tartar below the gum line are removed." },
      { title: "Review", text: "Healing is checked at a follow-up visit." },
      { title: "Maintenance", text: "Regular visits keep gums stable." },
    ],
    faqs: [
      { q: "Is gum disease reversible?", a: "Early gum disease (gingivitis) can usually be reversed with treatment and good home care. Advanced disease can be controlled." },
      { q: "Does gum disease affect general health?", a: "Research links gum health with general health. Your dentist can explain what this means for you." },
    ],
    related: ["dental-cleaning-and-scaling", "general-dentistry", "dental-implants"],
  },
  {
    slug: "cosmetic-dentistry",
    name: "Cosmetic Dentistry",
    group: "Cosmetic",
    summary: "Improving the look of your smile, naturally.",
    intro: "Cosmetic dentistry improves the colour, shape and alignment of teeth while keeping them healthy.",
    reasons: ["Chipped or uneven teeth", "Gaps between teeth", "Discoloured teeth", "You want to feel more confident smiling"],
    procedure: "Options may include whitening, tooth-coloured bonding, veneers or crowns. Your dentist recommends the most conservative option that meets your goals.",
    steps: [
      { title: "Consultation", text: "We discuss what you would like to change." },
      { title: "Assessment", text: "Teeth and gums are checked first." },
      { title: "Options", text: "Treatment choices and costs explained." },
      { title: "Treatment", text: "Carried out in planned stages." },
    ],
    faqs: [
      { q: "Is cosmetic treatment permanent?", a: "It depends on the treatment. Some, like whitening, need maintenance; others last many years with care." },
      { q: "Will I see what my smile could look like?", a: "Your dentist can explain expected results and may use photos or models to help." },
    ],
    related: ["teeth-whitening", "smile-makeover", "dental-crowns"],
  },
  {
    slug: "smile-makeover",
    name: "Smile Makeover",
    group: "Cosmetic",
    summary: "A planned combination of treatments for your ideal smile.",
    intro: "A smile makeover combines treatments — such as whitening, orthodontics, crowns or implants — in a single plan designed around your face and goals.",
    reasons: ["Several cosmetic concerns at once", "Missing, worn or uneven teeth", "Preparing for a major life event"],
    procedure: "After photos, records and a detailed discussion, your dentist designs a step-by-step plan, starting with health and moving to aesthetics.",
    steps: [
      { title: "Smile analysis", text: "Photos and records of your teeth and face." },
      { title: "Design", text: "A plan tailored to your goals." },
      { title: "Health first", text: "Any decay or gum problems are treated first." },
      { title: "Aesthetics", text: "Cosmetic treatments in planned stages." },
    ],
    faqs: [
      { q: "How long does a smile makeover take?", a: "It depends on the treatments included. Your plan will show an estimated timeline." },
      { q: "Can the plan be done in stages?", a: "Yes. Treatments can be scheduled in stages to suit your time and budget." },
    ],
    related: ["cosmetic-dentistry", "clear-aligners", "dental-implants"],
  },
];

export const treatmentBySlug = (slug: string) => treatments.find((t) => t.slug === slug);

/** Categories offered in the booking form. */
export const bookingCategories = [
  "General consultation",
  "Tooth pain / emergency",
  ...treatments.filter((t) => t.slug !== "general-dentistry").map((t) => t.name),
  "Oral & maxillofacial surgery",
  "Other",
];

/** Booking-form category for a treatment page (General Dentistry books as a general consultation). */
export const bookingCategoryFor = (t: { slug: string; name: string }) =>
  t.slug === "general-dentistry" ? "General consultation" : t.name;
