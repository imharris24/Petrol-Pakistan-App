export const APP_STRINGS = {
  appName: 'Petrol Pakistan',
  appSubtitle: 'Pakistan Fuel Prices',
  developer: 'PeachX Technologies',
  developerUrl: 'peachxtechnologies.com',

  // Navigation
  tabs: {
    home: 'Home',
    history: 'History',
    stats: 'Stats',
    more: 'More',
  },

  // Screen titles
  screens: {
    home: 'Home',
    history: 'Price History',
    stats: 'Statistics',
    more: 'More',
    privacy: 'Privacy Policy',
  },

  // Sections
  sections: {
    todayPrices: "Today's Prices",
    dataAttribution: 'DATA ATTRIBUTION',
    developedBy: 'DEVELOPED BY',
    priceHistory: 'PRICE HISTORY',
  },

  // Data attribution
  attribution: {
    line1: 'Fuel prices shown in this app are based on publicly available OGRA-notified price data provided through autoones.com.',
    line2: 'Petrol Pakistan is an independent application and is not affiliated with or endorsed by OGRA, the Government of Pakistan, or autoones.com.',
    line3: 'Actual retail prices may vary in circumstances where applicable.',
  },

  // Privacy policy
  privacy: {
    title: 'Privacy Policy',
    lastUpdated: 'Last Updated: September 21, 2026',
    effectiveDate: 'September 21, 2026',
    intro: 'Welcome to Petrol Pakistan. We are committed to protecting your privacy. This Privacy Policy explains how we handle information when you use our application.',
    sections: [
      {
        title: 'Information We Collect',
        content: 'Petrol Pakistan does not collect, store, or transmit any personal information. The app displays publicly available fuel price data from OGRA (Oil and Gas Regulatory Authority) through autoones.com. No account creation or login is required to use the app.',
      },
      {
        title: 'Advertising',
        content: 'Petrol Pakistan uses Google AdMob to display advertisements. AdMob may collect certain information for ad personalization, including:\n\n• Device identifiers\n• Approximate location (country/region level)\n• Ad interaction data\n\nThis data is collected by Google and is subject to Google\'s Privacy Policy. We do not have access to or control over the data collected by Google AdMob.',
      },
      {
        title: 'Data Storage',
        content: 'The app stores the following data locally on your device using AsyncStorage:\n\n• Cached fuel prices for offline viewing\n• Last sync timestamp\n• Price history for chart display\n\nThis data never leaves your device and is not transmitted to any server.',
      },
      {
        title: 'Third-Party Services',
        content: 'We use the following third-party services:\n\n• Google AdMob: For displaying advertisements\n• autoones.com API: For fetching publicly available OGRA fuel price data\n\nEach third-party service has its own privacy policy governing data collection and use.',
      },
      {
        title: 'Your Rights (EU Users)',
        content: 'If you are located in the European Economic Area (EEA), you have the following rights under GDPR:\n\n• Right to be informed about data collection\n• Right to object to personalized advertising\n• Right to withdraw consent\n\nYou can manage your ad preferences through the app\'s settings or your device\'s ad settings.',
      },
      {
        title: 'Children\'s Privacy',
        content: 'Petrol Pakistan does not knowingly collect personal information from children under 13. The app is not directed at children under 13.',
      },
      {
        title: 'Changes to This Policy',
        content: 'We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page. You are advised to review this Privacy Policy periodically for any changes.',
      },
      {
        title: 'Contact Us',
        content: 'If you have any questions about this Privacy Policy, please contact us at:\n\nPeachX Technologies\nEmail: privacy@peachxtechnologies.com\nWebsite: peachxtechnologies.com',
      },
    ],
  },

  // Error messages
  errors: {
    general: "We couldn't retrieve the latest fuel prices.",
    title: 'Unable to update prices',
    retry: 'Unable to update prices. Please try again.',
    offline: 'You are offline. Showing cached data.',
    offlineTitle: 'No Internet Connection',
    offlineMessage: 'Please check your connection and try again.',
    historyLoad: 'Could not load price history',
    cachedHistory: 'Showing cached history.',
  },

  // Buttons
  buttons: {
    tryAgain: 'Try Again',
    viewPrivacy: 'View Privacy Policy',
  },

  // Stats
  stats: {
    average: 'AVERAGE',
    highest: 'HIGHEST',
    lowest: 'LOWEST',
    volatility: 'VOLATILITY',
    currentPrice: 'CURRENT PRICE',
    priceRange: 'PRICE RANGE POSITION',
    summary: 'SUMMARY',
    totalRevisions: 'Total revisions',
    periodCovered: 'Period covered',
    dateRange: 'Date range',
    avgDailyMovement: 'Avg. daily movement',
    days: 'days',
    noTrend: 'No trend',
    noData: 'No data available',
    noHistory: 'No history data available',
    noHistoryData: 'No history data available',
  },

  // History
  history: {
    revisions: 'REVISIONS',
    priceHistory: 'PRICE HISTORY',
  },

  // Accessibility
  accessibility: {
    retryButton: 'Retry loading prices',
    fuelSection: 'Fuel price information',
    miniChart: 'Price trend chart',
    priceCard: 'Price card',
    navigation: 'Navigation',
    tabHome: 'Go to Home screen',
    tabHistory: 'Go to History screen',
    tabStats: 'Go to Stats screen',
    tabMore: 'Go to More screen',
    fuelSelector: 'Select fuel type',
    dateRange: 'Select date range',
    chart: 'Price trend chart',
    adBanner: 'Advertisement',
  },
} as const;
