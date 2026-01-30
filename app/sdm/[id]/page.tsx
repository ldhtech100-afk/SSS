import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchSheetData, getStatsForSDM, getStatsForSMO } from '@/lib/data';
import { getSDM, HIERARCHY } from '@/config/hierarchy';
import { DashboardCard } from '@/components/DashboardCard';
import { StatsTable } from '@/components/StatsTable';
import { PerformanceChart } from '@/components/PerformanceChart';
import { DrillDownList } from '@/components/DrillDownList';
import { Activity, AlertTriangle, ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SDMDashboard({ params }: Props) {
  const { id } = await params;
  const sdm = getSDM(id);

  if (!sdm) {
    notFound();
  }

  const sheetUrl = sdm.smos[0]?.sheetUrl || HIERARCHY[0].smos[0].sheetUrl;
  const records = await fetchSheetData(sheetUrl);
  
  const stats = getStatsForSDM(id, records);

  if (!stats) {
    return <div>Error loading stats</div>;
  }

  // Drill down list for SMOs
  const smoList = sdm.smos.map(smo => {
    const smoStats = getStatsForSMO(smo.id, records);
    return {
      id: smo.id,
      name: smo.name,
      count: smoStats ? smoStats.vlesNotFilledTodayCount : 0,
      link: `/smo/${smo.id}`
    };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <Link href="/" className="inline-flex items-center text-sm text-blue-600 hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to DC Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">SDM Dashboard: {sdm.name}</h1>
          <p className="text-gray-500 mt-2">Performance Metrics and SMO Overview</p>
        </header>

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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
             <PerformanceChart 
               title="Trend (Last 7 Days)" 
               data={stats.last7Days.map(d => ({ label: d.date, count: d.count }))} 
             />
             <DrillDownList title="SMO Compliance Overview" items={smoList} />
          </div>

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
