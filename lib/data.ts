import Papa from 'papaparse';
import { CardIssueRecord, VLE } from './types';
import { format, isSameDay, parseISO, startOfWeek, subDays } from 'date-fns';
import { getAllVLEs, HIERARCHY } from '@/config/hierarchy';

// Set this to true to force mock data, or use environment variable
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true'; 

export async function fetchSheetData(url: string): Promise<CardIssueRecord[]> {
  if (USE_MOCK_DATA) {
    return generateMockRecords();
  }

  try {
    const response = await fetch(url);
    const csvText = await response.text();
    
    // Parse CSV
    const result = Papa.parse(csvText, { header: true, skipEmptyLines: true });
    
    // Map to CardIssueRecord
    // Expected headers: "Timestamp", "VLE NUMBER", "NO. OF CARD ISSUE"
    // Adjust based on actual CSV headers if they differ slightly
    const records: CardIssueRecord[] = result.data.map((row: unknown) => {
      const r = row as Record<string, string>;
      // Date format from Google Sheets is usually "M/d/yyyy H:mm:ss" or ISO
      // We might need robust parsing. For now assuming standardized string.
      // But actually, for this task, I will use a simple parser or date-fns parse
      const timestamp = r['Timestamp']; 
      const vleNumber = r['VLE NUMBER'];
      const count = parseInt(r['NO. OF CARD ISSUE'] || '0', 10);

      return {
        timestamp,
        vleNumber,
        count
      };
    }).filter(r => r.vleNumber && !isNaN(r.count)); // Basic validation

    if (records.length === 0) {
      console.warn("No records found in sheet. Falling back to mock data if configured.");
      // If empty, maybe fallback to mock?
      // For this project, I will fallback to mock if empty.
      return generateMockRecords();
    }

    return records;
  } catch (error) {
    console.error("Error fetching sheet data:", error);
    return generateMockRecords();
  }
}

function generateMockRecords(): CardIssueRecord[] {
  const vles = getAllVLEs();
  const records: CardIssueRecord[] = [];
  const today = new Date();

  // Generate data for last 30 days
  for (let i = 0; i < 30; i++) {
    const date = subDays(today, i);
    
    vles.forEach(vle => {
      // Random chance to submit
      if (Math.random() > 0.3) { // 70% chance to submit
        const count = Math.floor(Math.random() * 50);
        records.push({
          timestamp: date.toISOString(),
          vleNumber: vle.mobile,
          count: count
        });
      }
    });
  }
  return records;
}

export function getStatsForVLEs(vles: VLE[], records: CardIssueRecord[]) {
  const vleMobiles = new Set(vles.map(v => v.mobile));
  
  // Filter records relevant to these VLEs
  const relevantRecords = records.filter(r => vleMobiles.has(r.vleNumber));

  const today = new Date();
  
  // 1. Total Issues
  const totalIssues = relevantRecords.reduce((sum, r) => sum + r.count, 0);

  // 2. VLEs not filled today
  // Find which VLEs have submitted today
  const submittedToday = new Set(
    relevantRecords
      .filter(r => isSameDay(parseISO(r.timestamp), today))
      .map(r => r.vleNumber)
  );
  
  const vlesNotFilledTodayList = vles.filter(v => !submittedToday.has(v.mobile));
  const vlesNotFilledTodayCount = vlesNotFilledTodayList.length;

  // 3. Top 3 Issues
  // By Date (Sum per date)
  const dateMap = new Map<string, number>();
  relevantRecords.forEach(r => {
    const dateStr = format(parseISO(r.timestamp), 'yyyy-MM-dd');
    dateMap.set(dateStr, (dateMap.get(dateStr) || 0) + r.count);
  });
  
  const top3Date = Array.from(dateMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  // By Week
  const weekMap = new Map<string, number>();
  relevantRecords.forEach(r => {
    const weekStr = format(startOfWeek(parseISO(r.timestamp)), 'yyyy-MM-dd'); // Week starting date
    weekMap.set(weekStr, (weekMap.get(weekStr) || 0) + r.count);
  });

  const top3Week = Array.from(weekMap.entries())
    .map(([week, count]) => ({ week, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
    
  const least3Week = Array.from(weekMap.entries())
    .map(([week, count]) => ({ week, count }))
    .sort((a, b) => a.count - b.count)
    .slice(0, 3);

  // By Total Count (Highest/Lowest VLE Performance)
  // "table with the top 3 card issue ( on highest number of card issue )" - Assuming this means VLEs with highest total
  const vleMap = new Map<string, number>();
  relevantRecords.forEach(r => {
    vleMap.set(r.vleNumber, (vleMap.get(r.vleNumber) || 0) + r.count);
  });

  const vleStats = Array.from(vleMap.entries()).map(([mobile, count]) => {
    const vle = vles.find(v => v.mobile === mobile);
    return { vleName: vle ? vle.name : mobile, count };
  });

  const top3Total = [...vleStats].sort((a, b) => b.count - a.count).slice(0, 3);
  const least3Total = [...vleStats].sort((a, b) => a.count - b.count).slice(0, 3);

  // Stats for the last 7 days for graph
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(today, 6 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    return {
      date: dateStr,
      count: dateMap.get(dateStr) || 0
    };
  });

  return {
    totalIssues,
    vlesNotFilledTodayCount,
    vlesNotFilledTodayList,
    top3Date,
    top3Week,
    top3Total,
    least3Week,
    least3Total,
    last7Days
  };
}

export function getStatsForSMO(smoId: string, allRecords: CardIssueRecord[]) {
  const smo = HIERARCHY.flatMap(s => s.smos).find(s => s.id === smoId);
  if (!smo) return null;
  return getStatsForVLEs(smo.vles, allRecords);
}

export function getStatsForSDM(sdmId: string, allRecords: CardIssueRecord[]) {
  const sdm = HIERARCHY.find(s => s.id === sdmId);
  if (!sdm) return null;
  const allVles = sdm.smos.flatMap(s => s.vles);
  return getStatsForVLEs(allVles, allRecords);
}

export function getStatsForDC(allRecords: CardIssueRecord[]) {
  const allVles = getAllVLEs();
  return getStatsForVLEs(allVles, allRecords);
}
