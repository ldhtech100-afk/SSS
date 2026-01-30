import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { fetchSheetData, getStatsForSMO } from '@/lib/data';
import { getSMO, getSDM } from '@/config/hierarchy';
import { DashboardCard } from '@/components/DashboardCard';
import { StatsTable } from '@/components/StatsTable';
import { PerformanceChart } from '@/components/PerformanceChart';
import { VLEList } from '@/components/VLEList';
import { Activity, AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SMODashboard({ params }: Props) {
  const { id } = await params;
  const smo = getSMO(id);

  if (!smo) {
    notFound();
  }
  
  const sdm = getSDM(smo.sdmId);

  const sheetUrl = smo.sheetUrl;
  const records = await fetchSheetData(sheetUrl);
  
  const stats = getStatsForSMO(id, records);

  if (!stats) {
    return <div>Error loading stats</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        <header>
          <div className="flex items-center space-x-2 text-sm mb-4">
             <Link href="/" className="text-blue-600 hover:underline">
               DC Dashboard
             </Link>
             <span className="text-gray-400">/</span>
             <Link href={`/sdm/${smo.sdmId}`} className="text-blue-600 hover:underline">
               {sdm?.name || 'SDM'}
             </Link>
             <span className="text-gray-400">/</span>
             <span className="text-gray-600">SMO</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">SMO Dashboard: {smo.name}</h1>
          <p className="text-gray-500 mt-2">VLE Performance and Compliance</p>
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
             <VLEList title="VLEs Who Didn't Fill Form Today" vles={stats.vlesNotFilledTodayList} />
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
