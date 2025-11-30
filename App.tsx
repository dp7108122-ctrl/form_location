import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import { ClientForm } from './components/ClientForm';
import { ClientTable } from './components/ClientTable';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ClientData } from './types';

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'form' | 'table' | 'settings'>('form');
  const [clients, setClients] = useLocalStorage<ClientData[]>('clients', []);
  const [editingClient, setEditingClient] = useState<ClientData | null>(null);

  const handleSubmit = (data: ClientData) => {
    if (editingClient) {
      // Update existing
      setClients(prev => prev.map(c => c.id === data.id ? data : c));
      setEditingClient(null);
    } else {
      // Create new
      setClients(prev => [...prev, data]);
    }
    // Switch to table to see result
    setCurrentView('table');
  };

  const handleEdit = (client: ClientData) => {
    setEditingClient(client);
    setCurrentView('form');
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setClients(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleCancelEdit = () => {
    setEditingClient(null);
    setCurrentView('table');
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 bg-slate-50 dark:bg-slate-900">
      
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent hidden sm:block">
              Client Manager Pro
            </h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentView={currentView}
        onChangeView={(view) => {
          // If manually clicking "Client Form" in sidebar, we should reset any pending edit
          if (view === 'form') {
            setEditingClient(null);
          }
          setCurrentView(view);
        }}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {currentView === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <ClientForm 
                onSubmit={handleSubmit} 
                initialData={editingClient}
                onCancelEdit={handleCancelEdit}
              />
            </motion.div>
          )}

          {currentView === 'table' && (
            <motion.div
              key="table"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ClientTable 
                data={clients} 
                onEdit={handleEdit} 
                onDelete={handleDelete} 
              />
            </motion.div>
          )}

          {currentView === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 text-center"
            >
              <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-white">Settings</h2>
              <p className="text-slate-600 dark:text-slate-300">
                Application Version: 1.0.0
              </p>
              <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <p className="text-sm text-slate-500">
                    Data is stored locally in your browser.
                    Clearing browser cache will remove your data.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
