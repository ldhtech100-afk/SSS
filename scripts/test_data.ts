import { fetchSheetData, getStatsForDC } from '../lib/data';

async function main() {
  console.log("Fetching data...");
  const records = await fetchSheetData("dummy_url");
  console.log(`Fetched ${records.length} records.`);
  
  console.log("Calculating stats for DC...");
  const stats = getStatsForDC(records);
  
  console.log("Total Issues:", stats.totalIssues);
  console.log("VLEs Not Filled Today:", stats.vlesNotFilledTodayCount);
  console.log("Top 3 Total:", stats.top3Total);
}

main().catch(console.error);
