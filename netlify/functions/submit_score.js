// Retired 2025 legacy game scores. Historical data remains archived in the database.
// Do not query the archived table with a public or service-role client.
exports.handler = async () => ({
  statusCode: 410,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  },
  body: JSON.stringify({ error: 'Legacy game scores have been retired.', dashboard: 'https://students.willenaenglish.com/students/dashboard.html' })
});
