'use client';

import { useEffect, useState } from 'react';
import { useRentRollStore } from '@/store/rentRollStore';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Spinner } from '@/components/ui/spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function App() {
  const { records, isLoading, error, fetchRentRollData } = useRentRollStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'date',
    direction: 'asc',
  });

  useEffect(() => {
    fetchRentRollData();
  }, [fetchRentRollData]);

  const filteredRecords = records.filter((record) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      record.property_name.toLowerCase().includes(searchLower) ||
      record.unit_number.toLowerCase().includes(searchLower) ||
      (record.resident_name && record.resident_name.toLowerCase().includes(searchLower))
    );
  });

  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const aValue = a[sortConfig.key as keyof typeof a];
    const bValue = b[sortConfig.key as keyof typeof b];

    if (typeof aValue === 'string') {
      return sortConfig.direction === 'asc'
        ? aValue.localeCompare(String(bValue))
        : String(bValue).localeCompare(aValue);
    }

    return sortConfig.direction === 'asc'
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  const handleSort = (key: string) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  const totalMonthlyRent = records.reduce((sum, record) => sum + record.monthly_rent, 0);
  const occupiedUnits = records.filter((r) => r.resident_name).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Rent Roll Management</h1>
          <p className="text-slate-600">Track and manage property rental information</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 border border-slate-200 bg-white">
            <p className="text-sm font-medium text-slate-600 mb-2">Total Monthly Rent</p>
            <p className="text-3xl font-bold text-slate-900">${(totalMonthlyRent / 1000).toFixed(1)}K</p>
          </Card>
          <Card className="p-6 border border-slate-200 bg-white">
            <p className="text-sm font-medium text-slate-600 mb-2">Total Properties</p>
            <p className="text-3xl font-bold text-slate-900">{records.length}</p>
          </Card>
          <Card className="p-6 border border-slate-200 bg-white">
            <p className="text-sm font-medium text-slate-600 mb-2">Occupied Units</p>
            <p className="text-3xl font-bold text-slate-900">{occupiedUnits}</p>
          </Card>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Search and Controls */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Input
            placeholder="Search by property, unit, or resident..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 border-slate-200 focus:border-slate-400"
          />

        </div>

        {/* Table */}
        {isLoading && records.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <Spinner />
              <p className="mt-4 text-slate-600">Loading rent roll data...</p>
            </div>
          </div>
        ) : (
          <Card className="border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50 border-b border-slate-200">
                    <TableHead
                      className="cursor-pointer hover:bg-slate-100 text-slate-700 font-semibold"
                      onClick={() => handleSort('date')}
                    >
                      Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-slate-100 text-slate-700 font-semibold"
                      onClick={() => handleSort('property_name')}
                    >
                      Property {sortConfig.key === 'property_name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </TableHead>
                    <TableHead className="text-slate-700 font-semibold">Unit</TableHead>
                    <TableHead className="text-slate-700 font-semibold">Resident</TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-slate-100 text-slate-700 font-semibold text-right"
                      onClick={() => handleSort('monthly_rent')}
                    >
                      Monthly Rent {sortConfig.key === 'monthly_rent' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </TableHead>
                    <TableHead className="text-slate-700 font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRecords.length > 0 ? (
                    sortedRecords.map((record, index) => (
                      <TableRow
                        key={index}
                        className="hover:bg-slate-50 border-b border-slate-100 transition-colors"
                      >
                        <TableCell className="font-medium text-slate-900">{record.date}</TableCell>
                        <TableCell className="text-slate-700">{record.property_name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-200">
                            {record.unit_number}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-700">
                          {record.resident_name ? (
                            <span className="font-medium">{record.resident_name}</span>
                          ) : (
                            <span className="text-slate-400 italic">Vacant</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-slate-900">
                          ${record.monthly_rent.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              record.resident_name
                                ? 'bg-green-100 text-green-700 border-green-200'
                                : 'bg-red-100 text-red-700 border-red-200'
                            }
                          >
                            {record.resident_name ? 'Occupied' : 'Vacant'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-500 py-12">
                        {searchTerm ? 'No matching properties found' : 'No data available'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-slate-500">
          Showing {sortedRecords.length} of {records.length} properties
        </div>
      </div>
    </div>
  );
}

export default App;