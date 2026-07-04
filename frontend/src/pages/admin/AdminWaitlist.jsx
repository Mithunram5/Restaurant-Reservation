import { useEffect, useState } from 'react';
import api from '../../utils/api';

const sampleWaitlist = [
  { _id: '1', name: 'Nina Patel', contact: '555-0181', guests: 4, requestedTime: '19:00', status: 'Waiting' },
  { _id: '2', name: 'Chris Brooks', contact: '555-0192', guests: 2, requestedTime: '18:30', status: 'Calling' },
];

const AdminWaitlist = () => {
  const [waitlist, setWaitlist] = useState(sampleWaitlist);

  useEffect(() => {
    const loadWaitlist = async () => {
      try {
        const response = await api.get('/waitlist');
        if (Array.isArray(response.data)) {
          setWaitlist(response.data);
        }
      } catch {
        setWaitlist(sampleWaitlist);
      }
    };

    loadWaitlist();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Waitlist</h1>
        <p className="mt-1 text-sm text-slate-600">Stay close to guests who are ready for a table as soon as one opens.</p>
      </div>

      <div className="panel overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Guest</th>
              <th className="px-4 py-3 font-semibold">Contact</th>
              <th className="px-4 py-3 font-semibold">Party size</th>
              <th className="px-4 py-3 font-semibold">Requested time</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {waitlist.map((entry) => (
              <tr key={entry._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">{entry.name}</td>
                <td className="px-4 py-3 text-slate-700">{entry.contact}</td>
                <td className="px-4 py-3 text-slate-700">{entry.guests}</td>
                <td className="px-4 py-3 text-slate-700">{entry.requestedTime}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{entry.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminWaitlist;
