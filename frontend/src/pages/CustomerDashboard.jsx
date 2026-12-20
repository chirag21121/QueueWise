import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

function SectionHeader({ title, count }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <h2 className="text-base font-semibold text-slate-700">{title}</h2>
      {count != null && (
        <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">
          {count}
        </span>
      )}
    </div>
  );
}

function EmptyState({ icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 bg-white rounded-2xl border border-dashed border-slate-200">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-slate-600 mb-1">{title}</p>
      <p className="text-sm text-slate-400 text-center">{subtitle}</p>
    </div>
  );
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [loadingQueues, setLoadingQueues] = useState(true);
  const [loadingTokens, setLoadingTokens] = useState(true);
  const [joiningId, setJoiningId] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchQueues = useCallback(async () => {
    try {
      const { data } = await api.get('/queues');
      setQueues(data.data);
    } finally {
      setLoadingQueues(false);
    }
  }, []);

  const fetchTokens = useCallback(async () => {
    try {
      const { data } = await api.get('/tokens/my');
      setTokens(data.data);
    } finally {
      setLoadingTokens(false);
    }
  }, []);

  useEffect(() => {
    fetchQueues();
    fetchTokens();
  }, [fetchQueues, fetchTokens]);

  const joinQueue = async (queueId) => {
    setJoiningId(queueId);
    setMessage(null);
    try {
      const { data } = await api.post(`/tokens/join/${queueId}`);
      setMessage({ type: 'success', text: `Joined! Your token number is #${data.data.tokenNumber}` });
      fetchTokens();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message ?? 'Failed to join queue.' });
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <h1 className="text-xl font-bold text-slate-800">
            Good day, <span className="text-blue-600">{user.name}</span> 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Browse active queues and track your position.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">

        {/* Flash message */}
        {message && (
          <div className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm border ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <span>{message.type === 'success' ? '✓' : '✕'}</span>
            <span>{message.text}</span>
          </div>
        )}

        {/* Active Queues */}
        <section>
          <SectionHeader title="Active Queues" count={!loadingQueues ? queues.length : null} />
          {loadingQueues ? (
            <Spinner label="Loading queues…" />
          ) : queues.length === 0 ? (
            <EmptyState
              icon="🏪"
              title="No active queues"
              subtitle="There are no open queues right now. Check back soon."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {queues.map((q) => (
                <div key={q._id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                  {/* Card top accent */}
                  <div className="h-1 rounded-t-2xl bg-gradient-to-r from-blue-500 to-blue-400" />

                  <div className="p-5 flex flex-col gap-4 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-800 truncate">{q.name}</h3>
                        <p className="text-xs text-blue-600 font-medium mt-0.5">{q.businessName}</p>
                      </div>
                      <StatusBadge status={q.status} />
                    </div>

                    {q.description && (
                      <p className="text-xs text-slate-500 leading-relaxed">{q.description}</p>
                    )}

                    {/* Serving indicator */}
                    <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span className="text-xs text-slate-500">Now serving</span>
                      <span className="ml-auto text-sm font-bold text-slate-700">
                        #{q.currentServingNumber}
                      </span>
                    </div>

                    <button
                      onClick={() => joinQueue(q._id)}
                      disabled={joiningId === q._id}
                      className="mt-auto w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
                    >
                      {joiningId === q._id ? 'Joining…' : 'Join Queue'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Tokens */}
        <section>
          <SectionHeader title="My Tokens" count={!loadingTokens ? tokens.length : null} />
          {loadingTokens ? (
            <Spinner label="Loading your tokens…" />
          ) : tokens.length === 0 ? (
            <EmptyState
              icon="🎫"
              title="No tokens yet"
              subtitle="Join a queue above to receive your token number."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tokens.map((t) => {
                const isActive = ['waiting', 'called', 'serving'].includes(t.status);
                return (
                  <div key={t._id}
                    className={`bg-white rounded-2xl border shadow-sm flex flex-col overflow-hidden ${
                      isActive ? 'border-blue-200' : 'border-slate-100'
                    }`}>
                    {/* Token number hero */}
                    <div className={`px-5 pt-5 pb-4 flex items-center justify-between ${
                      isActive ? 'bg-blue-600' : 'bg-slate-100'
                    }`}>
                      <div>
                        <p className={`text-xs font-medium mb-0.5 ${isActive ? 'text-blue-200' : 'text-slate-400'}`}>
                          Token Number
                        </p>
                        <p className={`text-5xl font-black tracking-tight ${isActive ? 'text-white' : 'text-slate-400'}`}>
                          #{t.tokenNumber}
                        </p>
                      </div>
                      <StatusBadge status={t.status} />
                    </div>

                    {/* Queue info */}
                    <div className="px-5 py-4 flex flex-col gap-2">
                      <p className="font-semibold text-slate-800 text-sm">{t.queue?.name}</p>
                      <p className="text-xs text-slate-500">{t.queue?.businessName}</p>
                      <div className="flex items-center gap-2 mt-1 pt-2 border-t border-slate-100">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="text-xs text-slate-500">Now serving</span>
                        <span className="ml-auto text-xs font-bold text-slate-700">
                          #{t.queue?.currentServingNumber ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
