// Shown ONLY if the backend cannot be reached. Normal content comes from the admin panel.
export const HOME_DEFAULTS = {
  banners: [{ id: 0, imageUrl: "/images/classical-dance-banner.png", altText: "Celebrating India's Classical Dance Heritage" }],
  sections: {
    QUICK_LINK: [
      { id: 1, title: "Events & Festivals", description: "Performances, celebrations\nand cultural gatherings", icon: "CalendarDays", linkUrl: "/events" },
      { id: 2, title: "Competitions", description: "Participate and showcase\nyour talent", icon: "Trophy", linkUrl: "/events" },
      { id: 3, title: "Workshops & Masterclasses", description: "Learn from renowned experts", icon: "GraduationCap", linkUrl: "/events" },
      { id: 4, title: "Academy Programs", description: "Courses, training\nand certifications", icon: "UsersRound", linkUrl: "/academies" },
      { id: 5, title: "Dance Heritage", description: "History, traditions\nand insights", icon: "BookOpen", linkUrl: "/dance-forms" },
    ],
    DANCE_FORM: ["Bharatanatyam", "Kathak", "Kuchipudi", "Odissi", "Kathakali", "Mohiniyattam", "Manipuri", "Sattriya"].map((t, i) => ({
      id: i + 1, title: t, imageUrl: `/images/dance/${t.toLowerCase()}.png`,
    })),
    COMMUNITY: [
      { id: 1, title: "Learn with Experts", description: "Gain knowledge and skills\nfrom experienced professionals", icon: "GraduationCap" },
      { id: 2, title: "Showcase Your Talent", description: "Participate in events\nand competitions", icon: "UsersRound" },
      { id: 3, title: "Connect & Collaborate", description: "Build meaningful\ncommunity partnerships", icon: "Handshake" },
      { id: 4, title: "Explore Knowledge", description: "Access curated resources\nand learning materials", icon: "Layers" },
    ],
    LEARN: [
      { id: 1, title: "Performance Videos", description: "Watch curated performances and highlights.", imageUrl: "/images/learn-videos.png" },
      { id: 2, title: "Articles & Insights", description: "Read about history, techniques and traditions.", imageUrl: "/images/learn-articles.png" },
      { id: 3, title: "Photo Gallery", description: "Explore moments from performances and events.", imageUrl: "/images/learn-gallery.png" },
    ],
  },
  events: [
    { id: 1, category: "Festival", title: "Classical Dance Festival 2027", dateLabel: "Mar 14 – Mar 16, 2027", location: "Kalakshetra Auditorium, Chennai", imageUrl: "/images/event-festival.png" },
    { id: 2, category: "Competition", title: "All India Classical Dance Competition", dateLabel: "Apr 05, 2027", location: "Ravindra Bhavan, Bengaluru", imageUrl: "/images/event-competition.png" },
    { id: 3, category: "Workshop", title: "Bharatanatyam Masterclass", dateLabel: "Apr 12 – Apr 13, 2027", location: "Nritya Arangam, Hyderabad", imageUrl: "/images/event-workshop.png" },
  ],
  settings: {},
};

export const HOME_TEXT = {
  dance_title: "The Eight Indian Classical Dance Forms",
  dance_subtitle: "Explore the rich heritage, philosophy, technique and cultural significance of India's eight classical dance forms.",
  events_title: "Upcoming Events",
  events_subtitle: "Competitions, performances, festivals, workshops and more from across India.",
  community_title: "A Unified Platform for the Classical Dance Community",
  learn_title: "Learn & Explore",
};