// Curated facts used by the site. Keep the year, wording, and link together.
const YRBS_FACTS = {
  2025: {
    answer: 'In the CDC’s 2025 Youth Risk Behavior Survey, 33.3% of U.S. high school students reported persistent feelings of sadness or hopelessness during the past 12 months. That is about 1 in 3 students; it does not mean they felt sad all the time.',
    title: 'CDC · 2025 Youth Risk Behavior Survey',
    url: 'https://www.cdc.gov/mmwr/volumes/75/su/su7501a4.htm'
  },
  2023: {
    answer: 'In the CDC’s 2023 Youth Risk Behavior Survey, 39.7% of U.S. high school students reported persistent feelings of sadness or hopelessness during the past 12 months. This is the 2023 figure; the 2025 survey reports 33.3%.',
    title: 'CDC · 2023 Youth Risk Behavior Survey',
    url: 'https://www.cdc.gov/mmwr/volumes/73/su/su7304a9.htm'
  }
};

function getVerifiedFact(message) {
  const text = String(message || '').toLowerCase();
  const asksForNumber = /\b(percent|percentage|how many|how much|rate|statistic|fraction|one in)\b/.test(text);
  const asksAboutStudents = /\b(student|teen|adolescent|high school|youth)\b/.test(text);
  const asksAboutSadness = /\b(sad|sadness|hopeless)\b/.test(text);
  if (!asksForNumber || !asksAboutStudents || !asksAboutSadness) return null;
  const requestedYear = text.match(/\b20\d{2}\b/)?.[0];
  if (requestedYear && requestedYear !== '2023' && requestedYear !== '2025') return null;
  const year = /\b2023\b/.test(text) ? 2023 : 2025;
  return { ...YRBS_FACTS[year], year };
}

globalThis.SCHOOL_FACTS = { YRBS_FACTS, getVerifiedFact };
