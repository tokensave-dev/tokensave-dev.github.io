export async function loadCommunityCounter(baseUrl, fetchImpl = fetch) {
  const endpoint = baseUrl.replace(/\/$/, "");
  const headers = { Accept: "application/json" };
  const totalResponse = await fetchImpl(`${endpoint}/total`, { headers });
  if (!totalResponse.ok) throw new Error(`Counter returned ${totalResponse.status}`);
  const totalData = await totalResponse.json();
  const total = Number(totalData.total);
  if (!Number.isFinite(total) || total < 0) throw new Error("Counter response did not contain a valid total");

  const countries = [];
  let offset = 0;
  let expectedTotal = Infinity;
  while (offset < expectedTotal) {
    const response = await fetchImpl(`${endpoint}/countries?limit=250&offset=${offset}`, { headers });
    if (!response.ok) throw new Error(`Countries returned ${response.status}`);
    const data = await response.json();
    const flags = Array.isArray(data.flags) ? data.flags : [];
    expectedTotal = Number.isFinite(Number(data.total)) ? Number(data.total) : flags.length;
    countries.push(...flags);
    if (flags.length === 0) break;
    offset += flags.length;
  }
  return { total, countries };
}
