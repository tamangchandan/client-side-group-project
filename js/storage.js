/* Starter campaign data and browser storage helpers. Payments are not connected. */
(function () {
  'use strict';
  const KEY = 'earthKindFoundationData';
  const SESSION_KEY = 'earthKindMember';
  const CAUSE_MIGRATION_KEY = 'earthKindFoundationCausesV2';
  const addedCampaignIds = ['orphanage-home', 'sheltered-housing'];
  const seed = {
    campaigns: [
      {
        id: 'seas',
        name: 'Team Seas',
        category: 'Oceans',
        location: 'Global coastlines',
        target: 5000000,
        raised: 3784000,
        summary: 'Remove plastic from our oceans and restore thriving coastlines.',
        icon: '🌊',
        milestones: [
          '1 lb of trash removed for every pound raised',
          'Community cleanups across 40 coastlines',
          'Plastic-free education in coastal schools',
        ],
        allocation: [
          ['Shoreline cleanup', 55],
          ['Waste recovery', 30],
          ['Community education', 15],
        ],
      },
      {
        id: 'trees',
        name: 'Team Trees',
        category: 'Forests',
        location: 'Global forests',
        target: 20000000,
        raised: 16320000,
        summary: 'Grow a greener future with locally led reforestation.',
        icon: '🌳',
        milestones: [
          'Native species planted with local partners',
          'Long-term forest monitoring',
          'Jobs and training in restoration communities',
        ],
        allocation: [
          ['Tree planting', 65],
          ['Forest care', 25],
          ['Local partners', 10],
        ],
      },
      {
        id: 'water',
        name: 'Global Clean Water Initiative',
        category: 'Clean water',
        location: 'East Africa',
        target: 1200000,
        raised: 834000,
        summary: 'Bring safe, reliable water closer to families and schools.',
        icon: '💧',
        milestones: [
          'Community selected well locations',
          'Water committees trained for maintenance',
          'School handwashing stations installed',
        ],
        allocation: [
          ['Water systems', 60],
          ['Maintenance training', 25],
          ['Hygiene education', 15],
        ],
      },
      {
        id: 'wildlife',
        name: 'Wildlife Rescue Fund',
        category: 'Wildlife',
        location: 'South America',
        target: 900000,
        raised: 562000,
        summary: 'Protect vulnerable wildlife through rescue and habitat care.',
        icon: '🦜',
        milestones: ['Wildlife rescue teams equipped', 'Rehabilitation habitats expanded', 'Community conservation agreements'],
        allocation: [
          ['Rescue care', 50],
          ['Habitat restoration', 35],
          ['Community programs', 15],
        ],
      },
      {
        id: 'orphanage-home',
        name: 'Orphanage Home Support',
        category: 'Child welfare',
        location: 'Community-led',
        target: 50000,
        raised: 0,
        summary: 'Support safe care, daily essentials, education, and wellbeing for children in an orphanage home.',
        icon: '🌱',
        milestones: [
          'Daily essentials provided for children',
          'Learning and wellbeing activities supported',
          'Safe, welcoming shared spaces maintained',
        ],
        allocation: [
          ['Care and essentials', 40],
          ['Education and wellbeing', 35],
          ['Home maintenance', 25],
        ],
      },
      {
        id: 'sheltered-housing',
        name: 'Sheltered Housing Support',
        category: 'Housing',
        location: 'Community-led',
        target: 50000,
        raised: 0,
        summary: 'Help provide safe, stable sheltered housing and practical support for residents.',
        icon: '🏠',
        milestones: [
          'Safe and accessible homes maintained',
          'Residents connected with practical support',
          'Shared spaces kept welcoming and inclusive',
        ],
        allocation: [
          ['Housing improvements', 45],
          ['Resident support', 35],
          ['Shared spaces', 20],
        ],
      },
    ],
    users: [
      {
        id: 'admin',
        name: 'Campaign Manager',
        email: 'campaigns@earthkind.org',
        password: 'GrowTogether26',
        role: 'admin',
      },
      {
        id: 'user',
        name: 'Alex Morgan',
        email: 'member@earthkind.org',
        password: 'Welcome2026!',
        role: 'user',
      },
    ],
    donations: [
      {
        id: 'seed-1',
        name: 'Jordan Lee',
        email: 'jordan@example.org',
        campaignId: 'trees',
        amount: 75,
        date: '2026-11-28',
      },
      {
        id: 'seed-2',
        name: 'Amira Khan',
        email: 'amira@example.org',
        campaignId: 'water',
        amount: 40,
        date: '2026-11-26',
      },
      {
        id: 'seed-3',
        name: 'Taylor Morgan',
        email: 'taylor@example.org',
        campaignId: 'seas',
        amount: 120,
        date: '2026-11-24',
      },
      {
        id: 'seed-4',
        name: 'Alex Morgan',
        email: 'member@earthkind.org',
        campaignId: 'seas',
        amount: 50,
        date: '2026-11-20',
      },
    ],
  };
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return v && v.campaigns ? v : structuredClone(seed);
    } catch (_) {
      return JSON.parse(JSON.stringify(seed));
    }
  }
  function save(v) {
    localStorage.setItem(KEY, JSON.stringify(v));
  }
  window.EarthKindStore = {
    read,
    save,
    current() {
      try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
      } catch (_) {
        return null;
      }
    },
    login(user) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role }));
    },
    logout() {
      sessionStorage.removeItem(SESSION_KEY);
    },
  };
  if (!localStorage.getItem(KEY)) save(JSON.parse(JSON.stringify(seed)));
  if (localStorage.getItem(CAUSE_MIGRATION_KEY) !== 'complete') {
    const stored = JSON.parse(localStorage.getItem(KEY));
    const missingCampaigns = seed.campaigns.filter(
      (campaign) => addedCampaignIds.includes(campaign.id) && !stored.campaigns.some((saved) => saved.id === campaign.id)
    );
    if (missingCampaigns.length) {
      stored.campaigns.push(...missingCampaigns);
      save(stored);
    }
    localStorage.setItem(CAUSE_MIGRATION_KEY, 'complete');
  }
})();
