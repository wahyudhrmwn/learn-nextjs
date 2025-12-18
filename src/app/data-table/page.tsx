'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useDataTableStore, DataTableRow } from '@/store/dataTableStore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  Table2,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Settings,
  Trash2,
  RefreshCw,
  Database,
} from 'lucide-react';

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function DataTablePage() {
  const {
    rows,
    currentPage,
    pageSize,
    totalPages,
    sortConfig,
    filters,
    selectedRows,
    columnVisibility,
    columnOrder,
    isLoading,
    getFilteredRows,
    getSortedRows,
    getPaginatedRows,
    getTotalRows,
    getSelectedCount,
    setCurrentPage,
    setPageSize,
    toggleSort,
    setFilter,
    resetFilters,
    toggleRowSelection,
    toggleSelectAll,
    clearSelection,
    toggleColumnVisibility,
    resetColumnVisibility,
    deleteRow,
    deleteSelectedRows,
    generateDummyData,
    resetData,
  } = useDataTableStore();

  const [showFilters, setShowFilters] = useState(false);
  const [showColumnSettings, setShowColumnSettings] = useState(false);
  const [localSearch, setLocalSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(localSearch, 300);

  // Update filter ketika debounced search berubah
  useEffect(() => {
    setFilter('search', debouncedSearch);
  }, [debouncedSearch, setFilter]);

  // Get processed data - langsung panggil fungsi karena sudah reactive dengan Zustand
  const filteredRows = useMemo(() => getFilteredRows(), [rows, filters]);
  const sortedRows = useMemo(() => getSortedRows(filteredRows), [filteredRows, sortConfig]);
  const paginatedRows = useMemo(() => getPaginatedRows(sortedRows), [sortedRows, currentPage, pageSize]);
  const totalRows = useMemo(() => getTotalRows(), [rows, filters]);
  const selectedCount = useMemo(() => getSelectedCount(), [selectedRows]);

  // Handler untuk generate data
  const handleGenerateData = useCallback(() => {
    generateDummyData(100);
  }, [generateDummyData]);

  // Column definitions
  const columns: Array<{
    key: keyof DataTableRow;
    label: string;
    sortable: boolean;
    render?: (row: DataTableRow) => React.ReactNode;
  }> = [
    {
      key: 'name',
      label: 'Nama',
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <Badge variant={row.role === 'Admin' ? 'default' : 'secondary'}>
          {row.role}
        </Badge>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
    },
    {
      key: 'salary',
      label: 'Gaji',
      sortable: true,
      render: (row) => (
        <span className="font-medium">
          Rp {row.salary.toLocaleString('id-ID')}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => {
        const variant = row.status === 'Active' ? 'default' : row.status === 'Pending' ? 'secondary' : 'outline';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
    {
      key: 'joinDate',
      label: 'Tanggal Bergabung',
      sortable: true,
      render: (row) => row.joinDate.toLocaleDateString('id-ID'),
    },
    {
      key: 'lastLogin',
      label: 'Login Terakhir',
      sortable: true,
      render: (row) => row.lastLogin ? row.lastLogin.toLocaleDateString('id-ID') : 'Never',
    },
    {
      key: 'projects',
      label: 'Projects',
      sortable: true,
    },
    {
      key: 'performance',
      label: 'Performance',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-secondary rounded-full h-2">
            <div
              className={`h-2 rounded-full ${
                row.performance >= 80 ? 'bg-green-500' :
                row.performance >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${row.performance}%` }}
            />
          </div>
          <span className="text-sm font-medium">{row.performance}%</span>
        </div>
      ),
    },
  ];

  // Get unique values for filters
  const uniqueRoles = useMemo(() => {
    const roles = new Set(rows.map((r) => r.role));
    return Array.from(roles);
  }, [rows]);

  const uniqueDepartments = useMemo(() => {
    const depts = new Set(rows.map((r) => r.department));
    return Array.from(depts);
  }, [rows]);

  // Export to CSV
  const handleExportCSV = useCallback(() => {
    const visibleColumns = columnOrder.filter((col) => columnVisibility[col]);
    const headers = visibleColumns.map((col) => {
      const colDef = columns.find((c) => c.key === col);
      return colDef?.label || col;
    });

    const csvRows = [
      headers.join(','),
      ...sortedRows.map((row) =>
        visibleColumns.map((col) => {
          const value = row[col];
          if (value instanceof Date) {
            return value.toLocaleDateString('id-ID');
          }
          return `"${String(value).replace(/"/g, '""')}"`;
        }).join(',')
      ),
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `data-table-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }, [sortedRows, columnOrder, columnVisibility, columns]);

  // Handle sort
  const handleSort = useCallback((column: keyof DataTableRow) => {
    toggleSort(column);
  }, [toggleSort]);

  // Get sort icon
  const getSortIcon = (column: keyof DataTableRow) => {
    if (sortConfig.column !== column) {
      return <ArrowUpDown className="h-4 w-4 text-muted-foreground" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="h-4 w-4" />
    ) : (
      <ArrowDown className="h-4 w-4" />
    );
  };

  // Visible columns
  const visibleColumns = useMemo(() => {
    return columnOrder.filter((col) => columnVisibility[col]);
  }, [columnOrder, columnVisibility]);

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
            <Table2 className="h-8 w-8" />
            Advanced Data Table
          </h1>
          <p className="text-muted-foreground">
            Tabel data dengan fitur lengkap: sorting, filtering, pagination, export, dan column management
          </p>
        </div>

        {/* Statistics & Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Rows</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRows}</div>
              <p className="text-xs text-muted-foreground">
                {rows.length} total, {filteredRows.length} filtered
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Selected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{selectedCount}</div>
              <p className="text-xs text-muted-foreground">
                {selectedCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearSelection}
                    className="h-6 text-xs p-1"
                  >
                    Clear
                  </Button>
                )}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Current Page</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentPage} / {totalPages}
              </div>
              <p className="text-xs text-muted-foreground">
                {paginatedRows.length} rows per page
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="flex-1"
              >
                <Filter className="h-4 w-4 mr-1" />
                Filter
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowColumnSettings(!showColumnSettings)}
                className="flex-1"
              >
                <Settings className="h-4 w-4 mr-1" />
                Columns
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Advanced Filters
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Cari nama, email, atau department..."
                      value={localSearch}
                      onChange={(e) => setLocalSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Role</label>
                  <Select
                    value={filters.role}
                    onChange={(e) => setFilter('role', e.target.value)}
                  >
                    <option value="all">Semua Role</option>
                    {uniqueRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Department</label>
                  <Select
                    value={filters.department}
                    onChange={(e) => setFilter('department', e.target.value)}
                  >
                    <option value="all">Semua Department</option>
                    {uniqueDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select
                    value={filters.status}
                    onChange={(e) => setFilter('status', e.target.value)}
                  >
                    <option value="all">Semua Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Gaji Min (Rp)</label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Min"
                    value={filters.salaryRange.min === 0 ? '' : (filters.salaryRange.min || '')}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d+$/.test(value)) {
                        setFilter('salaryRange', {
                          ...filters.salaryRange,
                          min: value === '' ? null : Number(value),
                        });
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Gaji Max (Rp)</label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Max"
                    value={filters.salaryRange.max === 0 ? '' : (filters.salaryRange.max || '')}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d+$/.test(value)) {
                        setFilter('salaryRange', {
                          ...filters.salaryRange,
                          max: value === '' ? null : Number(value),
                        });
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Performance Min (%)</label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Min"
                    value={filters.performanceRange.min === 0 ? '' : (filters.performanceRange.min || '')}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d+$/.test(value)) {
                        const numValue = value === '' ? null : Number(value);
                        if (numValue === null || (numValue >= 0 && numValue <= 100)) {
                          setFilter('performanceRange', {
                            ...filters.performanceRange,
                            min: numValue,
                          });
                        }
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Performance Max (%)</label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="Max"
                    value={filters.performanceRange.max === 0 ? '' : (filters.performanceRange.max || '')}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^\d+$/.test(value)) {
                        const numValue = value === '' ? null : Number(value);
                        if (numValue === null || (numValue >= 0 && numValue <= 100)) {
                          setFilter('performanceRange', {
                            ...filters.performanceRange,
                            max: numValue,
                          });
                        }
                      }
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={resetFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Reset Filters
                </Button>
                <Button variant="outline" onClick={() => setShowFilters(false)}>
                  Tutup
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Column Settings Panel */}
        {showColumnSettings && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Column Visibility
                </CardTitle>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={resetColumnVisibility}>
                    Reset
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowColumnSettings(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {columns.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-secondary"
                  >
                    <Checkbox
                      checked={columnVisibility[col.key]}
                      onChange={() => toggleColumnVisibility(col.key)}
                    />
                    <span className="text-sm">{col.label}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Toolbar */}
        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportCSV}
                  disabled={sortedRows.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                {selectedCount > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={deleteSelectedRows}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected ({selectedCount})
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateData}
                >
                  <Database className="h-4 w-4 mr-2" />
                  Generate Data
                </Button>
                {rows.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={resetData}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Clear Data
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Rows per page:</span>
                <Select
                  value={pageSize.toString()}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="w-20"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="w-12 p-4 text-left">
                      <Checkbox
                        checked={
                          paginatedRows.length > 0 &&
                          paginatedRows.every((row) => selectedRows.has(row.id))
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>
                    {visibleColumns.map((colKey) => {
                      const col = columns.find((c) => c.key === colKey);
                      if (!col) return null;
                      return (
                        <th
                          key={colKey}
                          className="p-4 text-left font-medium cursor-pointer hover:bg-muted transition-colors"
                          onClick={() => col.sortable && handleSort(colKey)}
                        >
                          <div className="flex items-center gap-2">
                            <span>{col.label}</span>
                            {col.sortable && getSortIcon(colKey)}
                          </div>
                        </th>
                      );
                    })}
                    <th className="w-20 p-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={visibleColumns.length + 2}
                        className="p-8 text-center text-muted-foreground"
                      >
                        {rows.length === 0
                          ? 'Tidak ada data. Klik "Generate Data" untuk membuat data dummy.'
                          : 'Tidak ada data yang sesuai dengan filter.'}
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((row) => (
                      <tr
                        key={row.id}
                        className={`border-b hover:bg-muted/50 transition-colors ${
                          selectedRows.has(row.id) ? 'bg-muted' : ''
                        }`}
                      >
                        <td className="p-4">
                          <Checkbox
                            checked={selectedRows.has(row.id)}
                            onChange={() => toggleRowSelection(row.id)}
                          />
                        </td>
                        {visibleColumns.map((colKey) => {
                          const col = columns.find((c) => c.key === colKey);
                          if (!col) return null;
                          return (
                            <td key={colKey} className="p-4">
                              {col.render ? col.render(row) : String(row[colKey])}
                            </td>
                          );
                        })}
                        <td className="p-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteRow(row.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card className="mt-4">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Menampilkan {(currentPage - 1) * pageSize + 1} -{' '}
                  {Math.min(currentPage * pageSize, totalRows)} dari {totalRows} rows
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium px-4">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

