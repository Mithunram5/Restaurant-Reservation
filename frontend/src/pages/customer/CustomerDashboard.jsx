import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'sonner';

const CustomerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await api.get('/reservations/my-reservations');
        setReservations(response.data || []);
      } catch (error) {
        toast.error('Failed to load reservations');
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, []);

  const upcoming = reservations.filter(r => r.status === 'confirmed' || r.status === 'pending');
  const completed = reservations.filter(r => r.status === 'completed');
  const cancelled = reservations.filter(r => r.status === 'cancelled');

  return (
    <div className="p-6 bg-background min-h-screen text-primary">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name || 'Customer'}!</h1>
          <p className="text-muted-foreground mt-2">Here is a summary of your reservations.</p>
        </div>
        <Link to="/customer/reservations/new" className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors">
          New Reservation
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading dashboard...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card p-6 border rounded-lg">
            <h3 className="text-lg font-medium text-muted-foreground">Total</h3>
            <p className="text-4xl font-bold mt-2">{reservations.length}</p>
          </div>
          <div className="bg-card p-6 border rounded-lg border-l-4 border-l-blue-500">
            <h3 className="text-lg font-medium text-muted-foreground">Upcoming</h3>
            <p className="text-4xl font-bold mt-2">{upcoming.length}</p>
          </div>
          <div className="bg-card p-6 border rounded-lg border-l-4 border-l-success">
            <h3 className="text-lg font-medium text-muted-foreground">Completed</h3>
            <p className="text-4xl font-bold mt-2">{completed.length}</p>
          </div>
          <div className="bg-card p-6 border rounded-lg border-l-4 border-l-destructive">
            <h3 className="text-lg font-medium text-muted-foreground">Cancelled</h3>
            <p className="text-4xl font-bold mt-2">{cancelled.length}</p>
          </div>
        </div>
      )}

      <div className="bg-card border rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4">Recent Upcoming Reservations</h2>
        {upcoming.length === 0 ? (
          <p className="text-muted-foreground">No upcoming reservations.</p>
        ) : (
          <div className="space-y-4">
            {upcoming.slice(0, 3).map(res => (
              <div key={res._id || res.id} className="flex justify-between items-center p-4 border rounded-md">
                <div>
                  <p className="font-semibold">{new Date(res.date).toLocaleDateString()} at {res.time}</p>
                  <p className="text-sm text-muted-foreground">{res.guests} Guests</p>
                </div>
                <Link to={`/customer/reservations/${res._id || res.id}`} className="text-sm font-medium hover:underline">
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
