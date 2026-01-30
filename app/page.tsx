import React from 'react';
import { fetchSheetData, getStatsForDC, getStatsForSDM } from '@/lib/data';
import { HIERARCHY } from '@/config/hierarchy';
import { DashboardCard } from '@/components/DashboardCard';
import { StatsTable } from '@/components/StatsTable';
import { PerformanceChart } from '@/components/PerformanceChart';
import { DrillDownList } from '@/components/DrillDownList';
import { Activity, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

// Force dynamic rendering to ensure data is fresh on refresh
export const dynamic = 'force-dynamic';

export default async function DCDashboard() {
  // Fetch data (assuming single source for now as per prompt)
  // In a real multi-sheet scenario, we'd fetch all unique URLs and merge records
  const sheetUrl = HIERARCHY[0].smos[0].sheetUrl;
  const records = await fetchSheetData(sheetUrl);
  
  const stats = getStatsForDC(records);

  // Calculate drill-down data for SDMs
  const sdmList = HIERARCHY.map(sdm => {
    const sdmStats = getStatsForSDM(sdm.id, records);
    return {
      id: sdm.id,
      name: sdm.name,
      count: sdmStats ? sdmStats.vlesNotFilledTodayCount : 0,
      link: `/sdm/${sdm.id}`
    };
  }).sort((a, b) => b.count - a.count); // Sort by non-compliant count descending

  // Find SDM with most/least issues
  // We need total issues per SDM
  const sdmPerformance = HIERARCHY.map(sdm => {
    const sdmStats = getStatsForSDM(sdm.id, records);
    return {
      name: sdm.name,
      count: sdmStats ? sdmStats.totalIssues : 0
    };
  });
  
  const topSDM = [...sdmPerformance].sort((a, b) => b.count - a.count)[0];
  const bottomSDM = [...sdmPerformance].sort((a, b) => a.count - b.count)[0];

  const sdmChartData = sdmPerformance.map(sdm => ({
    label: sdm.name,
    count: sdm.count
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">DC Dashboard</h1>
          <p className="text-gray-500 mt-2">Overview of Card Issues and VLE Performance</p>
        </header>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard 
            title="Total Card Issues" 
            value={stats.totalIssues.toLocaleString()} 
            icon={Activity} 
          />
          <DashboardCard 
            title="VLEs Not Filled Form (Today)" 
            value={stats.vlesNotFilledTodayCount} 
            icon={AlertTriangle}
            className="border-red-100" 
          />
          <DashboardCard 
            title="Top Performing SDM" 
            value={topSDM.name} 
            description={`${topSDM.count.toLocaleString()} issues`}
            icon={TrendingUp} 
          />
          <DashboardCard 
            title="Lowest Performing SDM" 
            value={bottomSDM.name} 
            description={`${bottomSDM.count.toLocaleString()} issues`}
            icon={TrendingDown} 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - 2 Columns */}
          <div className="lg:col-span-2 space-y-8">
             {/* Performance Graph */}
             <PerformanceChart title="SDM Performance (Total Issues)" data={sdmChartData} />
             
             {/* Drill Down List */}
             <DrillDownList title="SDM Compliance Overview" items={sdmList} />
          </div>

          {/* Sidebar - 1 Column */}
          <div className="space-y-8">
            <StatsTable 
              title="Top 3 VLEs (Total)" 
              data={stats.top3Total.map(x => ({ label: x.vleName, value: x.count }))} 
            />
            <StatsTable 
              title="Least 3 VLEs (Total)" 
              data={stats.least3Total.map(x => ({ label: x.vleName, value: x.count }))} 
            />
            <StatsTable 
              title="Top 3 Dates" 
              data={stats.top3Date.map(x => ({ label: x.date, value: x.count }))}
              colLabel="Date"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
