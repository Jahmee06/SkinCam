export default {
  id: 'sample', saved: true, details: { symptoms: 'Itching, Dry or flaky', area: 'Arms', duration: 'Weeks' },
  report: {
    status: 'ok',
    summary: 'A dry, rough patch with small raised bumps in the bend of the elbow. The edges fade into the surrounding skin.',
    conditions: [
      { name: 'Eczema', match: 'medium', why: 'Dry, itchy patches in skin folds that last for weeks often look like this.', contagious: 'no' },
      { name: 'Contact dermatitis', match: 'low', why: 'A reaction to soap, metal or fabric can leave a similar patch.', contagious: 'no' },
    ],
    severity: 'mild',
    self_care: ['Use a plain, fragrance-free moisturizer after washing.', 'Switch to a mild soap and lukewarm water.', 'Try not to scratch, and keep nails short.'],
    urgency: 'routine',
    urgency_reason: 'Nothing here looks urgent. Book a visit if it spreads, cracks or lasts more than a few weeks.',
  },
}
