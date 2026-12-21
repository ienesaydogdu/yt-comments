function sendRecommendations(req, res) {
  const page = Number(new URL(req.url, "http://127.0.0.1").searchParams.get("page"));
  if (![1, 2].includes(page)) { res.statusCode = 400; res.end(); return; }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const result = { page, first: 19 + (page - 1) * 6, count: 6, more: page < 2 };
  setTimeout(() => res.end(JSON.stringify(result)), 200);
  console.log(`Recommendations requested: page ${page}`);
}

module.exports = { sendRecommendations };
