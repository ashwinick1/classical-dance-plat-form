/* Content for the eight classical dance forms.
   NOTE: a first editorial draft. As the project plan says, historical claims,
   dates and biographies should be reviewed by knowledgeable contributors and
   backed by credible sources before the site goes live.
   Images: public/images/dance/<slug>.png */

export const DANCE_FORMS = [
  {
    slug: "bharatanatyam",
    name: "Bharatanatyam",
    region: "South India",
    origin: "Tamil Nadu",
    tagline: "The temple dance of Tamil Nadu",
    short:
      "A precise and expressive solo form that combines rhythmic footwork, sculpted poses and storytelling.",
    music: "Carnatic",
    facts: [
      ["Origin", "Tamil Nadu"],
      ["Region", "South India"],
      ["Music tradition", "Carnatic"],
      ["Signature posture", "Araimandi (half-seated position)"],
      ["Traditionally performed", "In temples and courts, now on stage worldwide"]
    ],
    overview: [
      "Bharatanatyam is one of the oldest and most widely practised classical dance forms of India. It is known for its clean geometric lines, rhythmic footwork and a rich vocabulary of hand gestures and facial expression.",
      "A performance blends nritta (pure dance), nritya (expressive dance) and natya (dramatic storytelling), most often drawing on devotional themes, mythology and poetry."
    ],
    history: [
      "The form grew out of temple and court traditions in the Tamil region, where dancers known as devadasis performed as part of ritual and worship. Its theory is linked to the Natya Shastra and later texts such as the Abhinaya Darpana.",
      "In the 19th century, the Tanjore Quartet of Chinnayya, Ponnayya, Sivanandam and Vadivelu helped shape the repertoire used today. In the 20th century, reformers and artists, including E. Krishna Iyer and Rukmini Devi Arundale, brought the art to the concert stage and gave it its present name and institutional support."
    ],
    costume: {
      intro:
        "The costume is designed to make the lines of the body and the footwork clearly visible.",
      items: [
        "Brightly coloured silk costume with a pleated fan at the front, worn with a matching pyjama-style lower garment or a stitched saree",
        "Temple jewellery set with red and white stones: necklaces, waist belt, armlets, bangles and head ornaments",
        "Hair worn in a braid or bun, decorated with fresh flowers and ornaments",
        "Red alta on hands and feet, and ghungroo (ankle bells) tied around the ankles"
      ]
    },
    technique: [
      "Adavus: the basic units of footwork and movement that build every dance sequence",
      "Araimandi: the half-seated posture with bent knees and turned-out feet",
      "Hastas: single-hand (asamyuta) and double-hand (samyuta) gestures described in classical texts",
      "Abhinaya: expression through face, eyes and gesture to communicate emotion and narrative"
    ],
    musicInfo: {
      intro:
        "Performances are set to Carnatic music, with the dancer's rhythm guided by the nattuvanar who recites the rhythmic syllables.",
      instruments: ["Mridangam", "Violin", "Flute", "Veena", "Nattuvangam (cymbals)", "Tambura"]
    },
    repertoire: [
      "Alarippu: an invocatory opening piece",
      "Jatiswaram: pure dance set to a melodic pattern",
      "Shabdam and Varnam: the central pieces combining dance and expression",
      "Padam and Javali: expressive, lyrical items",
      "Thillana and Mangalam: a rhythmic finale and closing prayer"
    ],
    contributors: [
      { name: "Rukmini Devi Arundale", note: "Founder of Kalakshetra, central to the revival of the art form" },
      { name: "T. Balasaraswati", note: "Celebrated exponent of the devadasi tradition and abhinaya" },
      { name: "Padma Subrahmanyam", note: "Dancer, researcher and scholar of the classical texts" },
      { name: "The Tanjore Quartet", note: "19th-century brothers who systematised the performance repertoire" }
    ]
  },
  {
    slug: "kathak",
    name: "Kathak",
    region: "North India",
    origin: "North India",
    tagline: "The storytelling dance of northern India",
    short:
      "Known for fast footwork, graceful spins and storytelling, shaped by temple, court and Hindustani music traditions.",
    music: "Hindustani",
    facts: [
      ["Origin", "North India"],
      ["Region", "Uttar Pradesh, Rajasthan and neighbouring areas"],
      ["Music tradition", "Hindustani"],
      ["Gharanas", "Jaipur, Lucknow and Banaras"],
      ["Name means", "Storyteller (from katha, a story)"]
    ],
    overview: [
      "Kathak takes its name from katha, the Sanskrit word for story. It is known for brisk footwork, quick pirouettes and a close interplay between the dancer and the percussion.",
      "The form balances pure rhythmic dance with expressive storytelling, often drawing on devotional themes about Krishna as well as poetry and songs of love and longing."
    ],
    history: [
      "Kathak is traditionally linked to wandering storytellers called kathakars who narrated epics and devotional tales in temples. Over time it developed in the royal courts of northern India, where it absorbed new influences in costume, music and poetry.",
      "Distinct families of teachers and dancers formed styles known as gharanas, notably those of Jaipur, Lucknow and Banaras, each with its own emphasis on rhythm or expression."
    ],
    costume: {
      intro:
        "Kathak costumes reflect the two main strands of the tradition, and dancers may wear either.",
      items: [
        "A lehenga or saree with a dupatta, often in rich silk with zari work",
        "A long, flowing anarkali-style costume with churidar, showing court influence",
        "Jewellery including necklaces, earrings, bangles and a head ornament such as a tikka",
        "Strings of ghungroo, sometimes with a hundred bells or more, worn on each ankle"
      ]
    },
    technique: [
      "Tatkar: the foundational footwork patterns performed in several speeds",
      "Chakkars: rapid, controlled spins performed on the spot",
      "Tihai: a rhythmic phrase repeated three times to land exactly on the beat",
      "Abhinaya: expression used mainly in thumri, bhajan and storytelling pieces"
    ],
    musicInfo: {
      intro:
        "Kathak is set to Hindustani music. The dancer often engages in a playful rhythmic conversation, known as jugalbandi, with the tabla or pakhawaj player.",
      instruments: ["Tabla", "Pakhawaj", "Sarangi", "Sitar", "Harmonium", "Vocals"]
    },
    repertoire: [
      "Vandana: an opening invocation",
      "Thaat and Amad: the introduction of the rhythmic cycle and the first dance statements",
      "Tukras, Parans and Tihai: pure rhythmic compositions",
      "Gat Nikas and Gat Bhav: short mimed stories and expressive pieces",
      "Thumri, Bhajan and Tarana: lyrical and devotional items, with a rhythmic closing piece"
    ],
    contributors: [
      { name: "Pandit Birju Maharaj", note: "Leading Lucknow-gharana maestro and choreographer" },
      { name: "Pandit Shambhu Maharaj", note: "Master of expressive Kathak of the Lucknow tradition" },
      { name: "Sitara Devi", note: "Renowned Banaras-gharana dancer" },
      { name: "Kumudini Lakhia", note: "Choreographer known for modern group work in Kathak" }
    ]
  },
  {
    slug: "kuchipudi",
    name: "Kuchipudi",
    region: "South India",
    origin: "Andhra Pradesh",
    tagline: "The dance-drama of Andhra Pradesh",
    short:
      "A lively dance-drama tradition that blends graceful movement, music and dialogue with playful storytelling.",
    music: "Carnatic",
    facts: [
      ["Origin", "Kuchipudi village, Andhra Pradesh"],
      ["Region", "South India"],
      ["Music tradition", "Carnatic"],
      ["Special item", "Tarangam, performed on the rim of a brass plate"],
      ["Language", "Mostly Telugu"]
    ],
    overview: [
      "Kuchipudi is a classical dance-drama named after the village of Kuchipudi in Andhra Pradesh. It combines expressive acting, fast and fluid footwork and dance sequences set to Carnatic music.",
      "It is known for its lively, theatrical character and for items that show the dancer's skill and control, such as the Tarangam."
    ],
    history: [
      "Kuchipudi grew out of the dance-drama traditions of the Telugu-speaking region. It is traditionally associated with the 15th to 17th centuries and with the saint-poet Siddhendra Yogi, who is credited with shaping its dance-drama form.",
      "For generations the plays were performed by male dancers from families of Brahmin performers. In the 20th century, solo performance and women dancers became widely accepted, helping the form reach audiences across India and abroad."
    ],
    costume: {
      intro:
        "The look is close to Bharatanatyam, with colourful silks and expressive makeup.",
      items: [
        "A brightly coloured silk saree worn in a stitched, pleated style, with a decorative fan",
        "Light jewellery of gold or temple style, with a jada (decorated braid) and fresh flowers",
        "Expressive eye makeup and red alta on hands and feet",
        "Ghungroo tied around the ankles"
      ]
    },
    technique: [
      "Fluid movements with the body in smooth, curving lines",
      "Quick footwork with rhythmic phrases adapted from dance-drama",
      "Dialogue and character acting that sets it apart from many solo forms",
      "Tarangam: dancing on the edge of a brass plate, often while balancing a pot of water"
    ],
    musicInfo: {
      intro:
        "Kuchipudi is accompanied by Carnatic music, with songs largely in Telugu and Sanskrit.",
      instruments: ["Mridangam", "Violin", "Flute", "Veena", "Cymbals", "Tambura"]
    },
    repertoire: [
      "Dance-dramas such as Bhama Kalapam, attributed to Siddhendra Yogi",
      "Tarangam: dancing on a brass plate",
      "Jatiswaram and Shabdam: items of pure and expressive dance",
      "Padams and Thillana: expressive lyrics and a rhythmic finale"
    ],
    contributors: [
      { name: "Siddhendra Yogi", note: "Saint-poet traditionally credited with shaping the dance-drama" },
      { name: "Vempati Chinna Satyam", note: "Guru who took Kuchipudi to a wider audience" },
      { name: "Yamini Krishnamurthy", note: "Celebrated dancer of Kuchipudi and Bharatanatyam" },
      { name: "Raja and Radha Reddy", note: "Dancing couple who popularised the form in India and overseas" }
    ]
  },
  {
    slug: "odissi",
    name: "Odissi",
    region: "East India",
    origin: "Odisha",
    tagline: "The sculptural dance of Odisha",
    short:
      "A flowing, lyrical form shaped by temple sculpture, with graceful curves and the signature Tribhangi pose.",
    music: "Odissi",
    facts: [
      ["Origin", "Odisha"],
      ["Region", "East India"],
      ["Music tradition", "Odissi music"],
      ["Signature posture", "Tribhangi (three-bend pose) and Chowk"],
      ["Linked with", "Jagannath temple traditions and Gita Govinda"]
    ],
    overview: [
      "Odissi is a classical dance from Odisha known for its sculpture-like poses, soft flowing movements and rich storytelling. Its dancers often seem to step out of the carvings seen on temple walls.",
      "The form is deeply connected with devotion, especially the worship of Jagannath, and with the poetry of the Gita Govinda."
    ],
    history: [
      "Evidence of dance in the region goes back centuries, seen in sculptures of temples and in cave sites such as Udayagiri and Khandagiri. Temple dancers called maharis once performed in worship, while boy dancers known as gotipuas continued a related tradition.",
      "After a decline, the form was revived in the mid-20th century by gurus and scholars who studied the temple sculpture, texts and surviving traditions to shape the style that is taught today."
    ],
    costume: {
      intro:
        "The costume uses Odisha's traditional silk and silver jewellery.",
      items: [
        "A Sambalpuri or other traditional silk saree, pleated in the front",
        "Silver filigree jewellery, known locally as tarakasi, including necklaces, belt and armlets",
        "A distinctive head ornament, the mukut, with flowers worn in a bun",
        "Red alta on hands and feet and ghungroo around the ankles"
      ]
    },
    technique: [
      "Tribhangi: the body bends at the neck, torso and knees to create an S-shaped line",
      "Chowk: a square, balanced stance that is a basic position",
      "Mudras and expressive eye movements for storytelling",
      "Flowing movements of the torso, hips and neck combined with intricate footwork"
    ],
    musicInfo: {
      intro:
        "Odissi has its own music tradition, built on ragas and talas of the region.",
      instruments: ["Pakhawaj (mardala)", "Flute", "Sitar", "Harmonium", "Manjira (cymbals)", "Vocals"]
    },
    repertoire: [
      "Mangalacharan: an opening invocation",
      "Batu or Batu Nritya: pure dance showing the sculptural poses",
      "Pallavi: a graceful piece developing a melody through dance",
      "Abhinaya: expressive pieces, including Ashtapadis from the Gita Govinda",
      "Moksha: the concluding item, a spiritual finale"
    ],
    contributors: [
      { name: "Kelucharan Mohapatra", note: "Guru regarded as a key figure in the revival of Odissi" },
      { name: "Sanjukta Panigrahi", note: "Pioneering Odissi dancer who took the form worldwide" },
      { name: "Pankaj Charan Das", note: "Guru and early reviver of the style" },
      { name: "Priyambada Mohanty Hejmadi", note: "Dancer and teacher who spread Odissi internationally" }
    ]
  },
  {
    slug: "kathakali",
    name: "Kathakali",
    region: "South India",
    origin: "Kerala",
    tagline: "The epic dance-drama of Kerala",
    short:
      "A dramatic form known for its elaborate makeup, towering headdresses and powerful storytelling through gesture.",
    music: "Kerala temple music",
    facts: [
      ["Origin", "Kerala"],
      ["Region", "South India"],
      ["Style", "Dance-drama without spoken dialogue"],
      ["Performed", "Traditionally at night, by the light of a large oil lamp"],
      ["Stories from", "The Ramayana, Mahabharata and Puranas"]
    ],
    overview: [
      "Kathakali is a classical dance-drama from Kerala, famous for the larger-than-life look of its characters. Actors tell stories through mudras, facial expression and bold, rhythmic movement without speaking.",
      "The stories come mostly from epics and Puranic tales, showing a strong contrast between heroes, villains and divine characters."
    ],
    history: [
      "Kathakali developed in Kerala in the 17th century from earlier performing traditions such as Kutiyattam, Krishnanattam and Ramanattam, along with martial arts and folk theatre of the region.",
      "The form declined in the early 20th century, and the poet Vallathol Narayana Menon, along with Manakkulam Mukunda Raja, founded Kerala Kalamandalam in 1930 to train performers and revive the art."
    ],
    costume: {
      intro:
        "Costume and makeup show the nature of each character at a glance.",
      items: [
        "Elaborate face painting, often applied with rice paste (chutti) and bold colours",
        "Green face (pacha) for noble heroes, red-streaked faces for arrogant or violent characters, and black for demons and hunters",
        "A tall crown and large headdress, a heavy full skirt and layered jackets",
        "Long silver nail extensions and strong, ornamental jewellery"
      ]
    },
    technique: [
      "A detailed language of hand gestures, or mudras, to convey words",
      "Eye and eyebrow movements that express emotion",
      "Bold stances with the feet turned out and weight on the outer edges",
      "Years of rigorous training, including body massage and exercises"
    ],
    musicInfo: {
      intro:
        "Songs are sung by two vocalists while the actors perform. The percussion is loud and energetic.",
      instruments: ["Chenda", "Maddalam", "Chengila (gong)", "Ilathalam (cymbals)", "Vocals"]
    },
    repertoire: [
      "Kelikottu and Thodayam: the opening drum and invocation sequences",
      "Purappadu: the entry of the main characters",
      "Attakatha: plays based on stories such as Nala Charitham and Kalyanasaugandhikam",
      "The Padam: sung verses accompanying the actors' interpretation"
    ],
    contributors: [
      { name: "Vallathol Narayana Menon", note: "Poet and co-founder of Kerala Kalamandalam" },
      { name: "Guru Gopinath", note: "Dancer who helped bring Kathakali to wider audiences" },
      { name: "Kalamandalam Ramankutty Nair", note: "Eminent Kathakali actor and teacher" },
      { name: "Kottakkal Sivaraman", note: "Celebrated for his portrayal of female roles" }
    ]
  },
  {
    slug: "mohiniyattam",
    name: "Mohiniyattam",
    region: "South India",
    origin: "Kerala",
    tagline: "The dance of the enchantress",
    short:
      "A graceful, lyrical solo form with gentle swaying movements and a soft, flowing style.",
    music: "Carnatic",
    facts: [
      ["Origin", "Kerala"],
      ["Region", "South India"],
      ["Music tradition", "Carnatic, in Malayalam and Sanskrit"],
      ["Style", "Lasya (graceful, feminine)"],
      ["Name means", "Dance of the enchantress (Mohini)"]
    ],
    overview: [
      "Mohiniyattam is a classical dance from Kerala known for its soft, rounded movements and gentle expression. The dancer sways in a slow, flowing manner that suggests the movement of waves or coconut palms.",
      "It is traditionally performed as a solo by women and carries themes of devotion and love, often focused on Vishnu and Krishna."
    ],
    history: [
      "The name comes from the story of Mohini, the enchantress form of Vishnu. The dance developed in Kerala's temples and courts and was encouraged in the 19th century by the rulers of Travancore, including the composer Swathi Thirunal.",
      "In the 20th century the poet Vallathol and the Kerala Kalamandalam played a major role in reviving and teaching the art form."
    ],
    costume: {
      intro:
        "Mohiniyattam is recognised at once by its simple white and gold costume.",
      items: [
        "A white or cream saree with a gold border, known as kasavu, with a pleated fan",
        "Gold jewellery, including necklaces, a waist belt, bangles and head ornaments",
        "Hair tied in a bun at the side of the head, adorned with jasmine flowers",
        "Soft eye and face makeup, with ghungroo around the ankles"
      ]
    },
    technique: [
      "Slow, smooth movements with gentle swaying of the hips and torso",
      "Subtle use of the eyes and face for expression",
      "Rounded, curving lines of the arms, with a hand gesture vocabulary drawn from texts",
      "Footwork that is softer and less percussive than in many other forms"
    ],
    musicInfo: {
      intro:
        "Songs are in Carnatic music, sung in Malayalam and in a Malayalam-Sanskrit mix called Manipravalam.",
      instruments: ["Idakka", "Mridangam", "Veena", "Flute", "Kuzhitalam (cymbals)", "Vocals"]
    },
    repertoire: [
      "Cholkettu: the opening items of rhythmic dance",
      "Jatiswaram: pure dance to a melody",
      "Varnam: the central, longest item with dance and expression",
      "Padam: lyrical, expressive pieces",
      "Thillana: a rhythmic and joyful finale"
    ],
    contributors: [
      { name: "Swathi Thirunal Rama Varma", note: "Ruler and composer who encouraged the form" },
      { name: "Vallathol Narayana Menon", note: "Poet who revived Kerala's performing arts" },
      { name: "Kalamandalam Kalyanikutty Amma", note: "Pioneering teacher of Mohiniyattam" },
      { name: "Kanak Rele", note: "Dancer, scholar and founder of Nalanda Dance Research Centre" }
    ]
  },
  {
    slug: "manipuri",
    name: "Manipuri",
    region: "North-East India",
    origin: "Manipur",
    tagline: "The devotional dance of Manipur",
    short:
      "A soft, lyrical form rooted in Manipur's Vaishnavite devotion, best known for the Ras Leela.",
    music: "Manipuri Sankirtana",
    facts: [
      ["Origin", "Manipur"],
      ["Region", "North-East India"],
      ["Music tradition", "Nata Sankirtana"],
      ["Best known for", "Ras Leela, themes of Radha and Krishna"],
      ["Distinctive costume", "Potloi, a stiff cylindrical skirt"]
    ],
    overview: [
      "Manipuri is a classical dance from Manipur, known for its gentle, flowing movements and for the grace of its hands and arms. The dancers glide with small, soft steps rather than strong stamping.",
      "Its most celebrated expression is the Ras Leela, which tells of Radha and Krishna and is performed as an act of devotion."
    ],
    history: [
      "Manipuri draws on the older Meitei traditions of Manipur, including ritual dances such as Lai Haraoba, which honour local deities. From the 18th century, Vaishnavism became strong in the kingdom, and the Ras Leela took shape under the patronage of King Bhagyachandra.",
      "In the 20th century, Rabindranath Tagore brought teachers of Manipuri to Santiniketan, helping the form become known across India."
    ],
    costume: {
      intro:
        "Manipuri costume is unique and easily recognised.",
      items: [
        "The Potloi: a stiff, cylindrical skirt embroidered with mirror work and sequins, worn by the Radha character",
        "A fine veil over the head and shoulders, and a velvet blouse",
        "The male Krishna character wears a yellow dhoti, a peacock-feather crown and a flute",
        "Light jewellery and flowers, with dancers often performing without ghungroo in the Ras Leela"
      ]
    },
    technique: [
      "Soft, rounded movement with a smooth, floating quality",
      "Graceful hand and arm movements, with fingers curved and flowing",
      "Pung Cholom and Dhol Cholom: energetic drum dances showing the masculine side of the tradition",
      "Slow, meditative pace suited to devotional themes"
    ],
    musicInfo: {
      intro:
        "The music is devotional, based on Nata Sankirtana, the group singing of the stories of Krishna.",
      instruments: ["Pung (drum)", "Pena (stringed instrument)", "Kartal (cymbals)", "Flute", "Vocals"]
    },
    repertoire: [
      "Ras Leela: dance dramas about Radha and Krishna, including Maha Ras and Basanta Ras",
      "Pung Cholom: drumming combined with dance",
      "Nata Sankirtana: devotional singing and dance",
      "Lai Haraoba: ritual dances connected to older traditions"
    ],
    contributors: [
      { name: "King Bhagyachandra", note: "18th-century ruler credited with developing the Ras Leela" },
      { name: "Guru Bipin Singh", note: "Teacher who took Manipuri to national stages" },
      { name: "The Jhaveri Sisters", note: "Dancers who popularised Manipuri across India" },
      { name: "Rabindranath Tagore", note: "Poet who brought Manipuri to Santiniketan" }
    ]
  },
  {
    slug: "sattriya",
    name: "Sattriya",
    region: "North-East India",
    origin: "Assam",
    tagline: "The monastic dance of Assam",
    short:
      "A devotional form born in the Vaishnava monasteries, or sattras, of Assam, with deep roots in storytelling and song.",
    music: "Borgeet",
    facts: [
      ["Origin", "Assam"],
      ["Region", "North-East India"],
      ["Music tradition", "Borgeet, devotional songs"],
      ["Founded by", "Srimanta Sankardeva (15th–16th century)"],
      ["Recognised as classical", "In 2000, by the Sangeet Natak Akademi"]
    ],
    overview: [
      "Sattriya is a classical dance from Assam that began as a devotional art inside the sattras, the Vaishnava monasteries founded by the saint-reformer Srimanta Sankardeva. It was performed by monks as a form of worship.",
      "The dance combines storytelling, music and drama, with themes drawn mostly from the life of Krishna."
    ],
    history: [
      "Srimanta Sankardeva, who lived in the 15th and 16th centuries, introduced devotional theatre, songs and dance as a way to spread Vaishnavism. His plays, known as Ankiya Nat, included dance, music and masks.",
      "For centuries the tradition was kept alive in the sattras, especially in Majuli. In 2000 the Sangeet Natak Akademi recognised it as one of India's classical dance forms."
    ],
    costume: {
      intro:
        "Costume uses Assam's own silk and craft traditions.",
      items: [
        "Pat silk or muga silk in traditional designs, with a dhoti for men and a ghuri chadar and mekhela style garment for women",
        "Traditional Assamese jewellery such as gamkharu, junbiri and keru",
        "A flower or ornament in the hair, and bold, traditional makeup",
        "In some pieces, masks and simple ornaments are used for characters"
      ]
    },
    technique: [
      "Distinct basic poses and movements known as mati akhora",
      "Rhythmic stamping and footwork, with the weight held low",
      "Hand gestures and facial expression used to tell stories",
      "Group performances that mix dance, music and drama"
    ],
    musicInfo: {
      intro:
        "The music is devotional, built on the Borgeet songs composed by Sankardeva and Madhavadeva.",
      instruments: ["Khol (drum)", "Taal (cymbals)", "Flute", "Vocals"]
    },
    repertoire: [
      "Guru Vandana and Ramdani: invocations that open a performance",
      "Gayan-Bayan: a performance by singers and drummers",
      "Sutradhari Nritya: the narrator's dance",
      "Chali, Jhumura, Nadu Bhangi and Rajaghariya Chali: forms of pure dance",
      "Dance-dramas based on Ankiya Nat"
    ],
    contributors: [
      { name: "Srimanta Sankardeva", note: "Saint-reformer who founded the tradition" },
      { name: "Madhavadeva", note: "Disciple of Sankardeva and composer of devotional songs" },
      { name: "Indira P. P. Bora", note: "Leading exponent who brought Sattriya to the stage" },
      { name: "Jatin Goswami", note: "Dancer and teacher who helped to take it beyond the sattras" }
    ]
  }
];

export const REGIONS = ["All", "South India", "North India", "East India", "North-East India"];

export const getDanceForm = (slug) => DANCE_FORMS.find((d) => d.slug === slug);