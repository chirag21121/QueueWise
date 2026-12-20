import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';

function CreateQueueModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', businessName: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/queues', form);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to create queue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Create New Queue</h2>
        {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required placeholder="Queue name" value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            required placeholder="Business name" value={form.businessName}
            onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Description (optional)" value={form.description} rows={2}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 border border-slate-300 text-slate-600 py-2 rounded-lg text-sm hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-2 rounded-lg text-sm font-semibold transition-colors">
              {loading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function QueuePanel({ queue, onRefresh }) {
  const [waitingCount, setWaitingCount] = useState(0);
  const [activeTokenId, setActiveTokenId] = useState(null); // ID of the called/serving token
  const [actionId, setActionId] = useState(null);
  const [message, setMessage] = useState(null);

  const fetchDetail = useCallback(async () => {
    try {
      const { data } = await api.get(`/queues/${queue._id}`);
      setWaitingCount(data.data.waitingCount ?? 0);
    } catch {
      // non-critical
    }
  }, [queue._id]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  const callNext = async () => {
    setActionId('next');
    setMessage(null);
    try {
      const { data } = await api.patch(`/tokens/next/${queue._id}`);
      if (!data.data) {
        setMessage({ type: 'info', text: 'No waiting tokens in this queue.' });
        setActiveTokenId(null);
      } else {
        setMessage({ type: 'success', text: `Called token #${data.data.tokenNumber}` });
        setActiveTokenId(data.data._id); // store token ID so Complete can use it
      }
      onRefresh();
      fetchDetail();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message ?? 'Error calling next token.' });
    } finally {
      setActionId(null);
    }
  };

  // Complete the currently called/serving token only — queue stays active
  const completeToken = async () => {
    if (!activeTokenId) return;
    setActionId('complete');
    setMessage(null);
    try {
      await api.patch(`/tokens/${activeTokenId}/status`, { status: 'completed' });
      setMessage({ type: 'success', text: 'Token completed. Ready for next customer.' });
      setActiveTokenId(null);
      onRefresh();
      fetchDetail();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message ?? 'Error completing token.' });
    } finally {
      setActionId(null);
    }
  };

  // Close the entire queue — separate explicit action
  const updateQueueStatus = async (status) => {
    setActionId(status);
    setMessage(null);
    try {
      await api.patch(`/queues/${queue._id}/status`, { status });
      setMessage({ type: 'success', text: `Queue set to ${status}.` });
      onRefresh();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message ?? 'Error updating queue.' });
    } finally {
      setActionId(null);
    }
  };

  const msgColour =
    message?.type === 'success' ? 'text-green-600' :
    message?.type === 'error'   ? 'text-red-600'   : 'text-blue-600';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">{queue.name}</h3>
          <p className="text-xs text-blue-600 font-medium">{queue.businessName}</p>
          {queue.description && (
            <p className="text-xs text-slate-400 mt-0.5">{queue.description}</p>
          )}
        </div>
        <StatusBadge status={queue.status} />
      </div>

      <div className="flex gap-4 text-xs text-slate-500">
        <span>Serving: <strong className="text-slate-700">#{queue.currentServingNumber}</strong></span>
        <span>Waiting: <strong className="text-slate-700">{waitingCount}</strong></span>
      </div>

      {message && (
        <p className={`text-xs ${msgColour}`}>{message.text}</p>
      )}

      <div className="flex flex-wrap gap-2 mt-auto">
        {/* Call Next — find the next waiting token */}
        <button
          onClick={callNext}
          disabled={!!actionId || queue.status !== 'active'}
          className="flex-1 min-w-[80px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
        >
          {actionId === 'next' ? '…' : 'Call Next'}
        </button>

        {/* Complete — marks only the current token as done, queue stays active */}
        {activeTokenId && queue.status === 'active' && (
          <button
            onClick={completeToken}
            disabled={!!actionId}
            className="flex-1 min-w-[80px] bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
          >
            {actionId === 'complete' ? '…' : 'Complete'}
          </button>
        )}

        {/* Pause / Resume */}
        {queue.status === 'active' && (
          <button
            onClick={() => updateQueueStatus('paused')}
            disabled={!!actionId}
            className="flex-1 min-w-[80px] bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
          >
            Pause
          </button>
        )}

        {queue.status === 'paused' && (
          <button
            onClick={() => updateQueueStatus('active')}
            disabled={!!actionId}
            className="flex-1 min-w-[80px] bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
          >
            Resume
          </button>
        )}

        {/* Close Queue — marks the entire queue as completed */}
        {queue.status !== 'completed' && (
          <button
            onClick={() => updateQueueStatus('completed')}
            disabled={!!actionId}
            className="flex-1 min-w-[80px] bg-slate-500 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
          >
            Close Queue
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchQueues = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/queues');
      setQueues(data.data);
    } catch {
      setQueues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQueues(); }, [fetchQueues]);

  const myQueues = queues.filter(
    (q) => q.createdBy?._id === user.id || q.createdBy?.id === user.id
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm">Manage your queues and serve customers.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + New Queue
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : myQueues.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-lg mb-2">No active queues yet.</p>
          <p className="text-sm">Click <strong className="text-slate-500">+ New Queue</strong> to get started.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myQueues.map((q) => (
            <QueuePanel key={q._id} queue={q} onRefresh={fetchQueues} />
          ))}
        </div>
      )}

      {showModal && (
        <CreateQueueModal
          onClose={() => setShowModal(false)}
          onCreated={fetchQueues}
        />
      )}
    </div>
  );
}
