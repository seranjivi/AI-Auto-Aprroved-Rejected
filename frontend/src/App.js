import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import OpportunityList from './pages/OpportunityList';
import OpportunityForm from './pages/OpportunityForm';
import OpportunityDetail from './pages/OpportunityDetail';
import AdminDashboard from './pages/AdminDashboard';
import AuditLogs from './pages/AuditLogs';
import AIChatBox from './pages/AIChatBox';
import AILogs from './pages/AILogs';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<OpportunityList />} />
              <Route path="/opportunity/new" element={<OpportunityForm />} />
              <Route path="/opportunity/:id" element={<OpportunityDetail />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/audit" element={<AuditLogs />} />
              <Route path="/ai-chat" element={<AIChatBox />} />
              <Route path="/ai-logs" element={<AILogs />} />
            </Routes>
          </main>
          <Toaster position="top-right" />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
