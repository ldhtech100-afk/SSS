import React from 'react';
import { VLE } from '@/lib/types';
import { Phone, User } from 'lucide-react';

interface VLEListProps {
  title: string;
  vles: VLE[];
}

export function VLEList({ title, vles }: VLEListProps) {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-red-50">
        <h3 className="text-lg font-semibold text-red-800">{title}</h3>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {vles.length === 0 ? (
          <div className="p-6 text-center text-gray-500">All VLEs have submitted forms today!</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {vles.map((vle) => (
              <li key={vle.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-100 rounded-full">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{vle.name}</p>
                    {/* Optional: Show SMO if relevant */}
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-gray-500">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm font-mono">{vle.mobile}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
