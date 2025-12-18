'use client';

import { useState, useEffect } from 'react';
import { useFinancialNotesStore } from '@/store/financialNotesStore';
import FinancialStats from '@/components/financial-notes/FinancialStats';
import FinancialCharts from '@/components/financial-notes/FinancialCharts';
import TransactionFilters from '@/components/financial-notes/TransactionFilters';
import TransactionList from '@/components/financial-notes/TransactionList';
import RecentTransactions from '@/components/financial-notes/RecentTransactions';
import TransactionForm from '@/components/financial-notes/TransactionForm';
import BudgetTracker from '@/components/financial-notes/BudgetTracker';
import RecurringTransactions from '@/components/financial-notes/RecurringTransactions';
import ExportModal from '@/components/financial-notes/ExportModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Download, Database, TrendingUp } from 'lucide-react';

export default function FinancialNotesPage() {
  const {
    transactions,
    editingTransaction,
    setEditingTransaction,
    hasDummyData,
    generateDummyData,
  } = useFinancialNotesStore();

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'budget' | 'recurring'>('overview');

  useEffect(() => {
    if (editingTransaction) {
      setShowTransactionForm(true);
    }
  }, [editingTransaction]);

  const handleCloseForm = () => {
    setShowTransactionForm(false);
    setEditingTransaction(null);
  };

  const handleSaveTransaction = () => {
    setShowTransactionForm(false);
    setEditingTransaction(null);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-2">
              <TrendingUp className="h-8 w-8" />
              Notes Keuangan
            </h1>
            <p className="text-muted-foreground">
              Kelola pemasukan dan pengeluaran Anda dengan mudah
            </p>
          </div>
          <div className="flex gap-2">
            {!hasDummyData && (
              <Button
                variant="outline"
                onClick={generateDummyData}
                className="flex items-center gap-2"
              >
                <Database className="h-4 w-4" />
                Generate Data Dummy
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Ekspor
            </Button>
            <Button
              onClick={() => setShowTransactionForm(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Tambah Transaksi
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </Button>
          <Button
            variant={activeTab === 'transactions' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('transactions')}
          >
            Transaksi ({transactions.length})
          </Button>
          <Button
            variant={activeTab === 'budget' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('budget')}
          >
            Budget
          </Button>
          <Button
            variant={activeTab === 'recurring' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('recurring')}
          >
            Transaksi Berulang
          </Button>
        </div>

        {/* Transaction Form Modal */}
        {showTransactionForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <TransactionForm
                transaction={editingTransaction}
                onClose={handleCloseForm}
                onSave={handleSaveTransaction}
              />
            </div>
          </div>
        )}

        {/* Export Modal */}
        {showExportModal && (
          <ExportModal onClose={() => setShowExportModal(false)} />
        )}

        {/* Content based on active tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Statistics */}
            <FinancialStats />

            {/* Charts */}
            <FinancialCharts />

            {/* Recent Transactions - Only Today */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Transaksi Hari Ini</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveTab('transactions')}
                  >
                    Lihat Semua Transaksi →
                  </Button>
                </div>
                <RecentTransactions />
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="space-y-6">
            <TransactionFilters />
            <TransactionList />
          </div>
        )}

        {activeTab === 'budget' && (
          <BudgetTracker />
        )}

        {activeTab === 'recurring' && (
          <RecurringTransactions />
        )}
      </div>
    </div>
  );
}

