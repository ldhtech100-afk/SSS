import React from 'react';
import Link from 'next/link';
import { ChevronRight, AlertCircle } from 'lucide-react';

interface DrillDownItem {
  id: string;
  name: string;
  count: number; // Number of VLEs not filled form
  link: string;
}

interface DrillDownListProps {
  title: string;
  items: DrillDownItem[];
}

export function DrillDownList({ title, items }: DrillDownListProps) {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <span className="text-xs font-medium text-gray-500 bg-gray-200 px-2 py-1 rounded-full">
          Non-compliant VLEs
        </span>
      </div>
      <div className="p-0">
        <ul className="divide-y divide-gray-100">
          {items.map((item) => (
            <li key={item.id}>
              <Link 
                href={item.link}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm group-hover:bg-blue-100">
                    {item.name.charAt(0)}
                  </div>
                  <span className="font-medium text-gray-900">{item.name}</span>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium ${item.count > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {item.count > 0 && <AlertCircle className="w-3 h-3" />}
                    <span>{item.count}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
