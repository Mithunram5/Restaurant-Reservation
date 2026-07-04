import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'sonner';

const CreateReservation = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    date: '',
    timeSlot: '',
    guests: 2,
    specialNotes: ''
  });


  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState(null); // 'available' | 'waitlist' | null

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setAvailability(null);
  };

  const createReservation = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAvailability(null);

    try {
      await api.post('/reservations', {
        date: formData.date,
        timeSlot: formData.timeSlot,
        guests: Number(formData.guests)
      });


      toast.success('Reservation Confirmed');
      navigate('/customer/dashboard');
    } catch (error) {
      if (error.response?.data?.message?.toLowerCase().includes('waitlist')) {
        setAvailability('waitlist');
        toast.error('No Tables Available');
      } else {
        toast.error(error.response?.data?.message || 'Error creating reservation');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleJoinWaitlist = async () => {
    try {
      setLoading(true);
      await api.post('/reservations/waitlist', formData);
      toast.success('Joined Waitlist Successfully');
      navigate('/customer/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error joining waitlist');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-background min-h-screen text-primary max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">New Reservation</h1>
      <div className="bg-card border rounded-lg p-6">
        <form onSubmit={createReservation} className="space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Date</label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleChange}
                className="w-full p-2 border rounded-md bg-transparent focus:outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Time Slot</label>
              <select
                name="timeSlot"
                required
                value={formData.timeSlot}
                onChange={handleChange}
                className="w-full p-2 border rounded-md bg-transparent focus:outline-none focus:border-primary"
              >
                <option value="">Select Time</option>
                <option value="17:00">17:00</option>
                <option value="18:00">18:00</option>
                <option value="19:00">19:00</option>
                <option value="20:00">20:00</option>
                <option value="21:00">21:00</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Guests</label>
              <select
                name="guests"
                required
                value={formData.guests}
                onChange={handleChange}
                className="w-full p-2 border rounded-md bg-transparent focus:outline-none focus:border-primary"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Special Notes</label>
            <textarea
              name="specialNotes"
              rows="3"
              value={formData.specialNotes}
              onChange={handleChange}
              placeholder="Any dietary requirements or special requests?"
              className="w-full p-2 border rounded-md bg-transparent focus:outline-none focus:border-primary"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Book a Table'}
          </button>
        </form>

        {availability === 'waitlist' && (
          <div className="mt-6 p-4 border border-destructive bg-destructive/10 rounded-md text-center">
            <h3 className="text-lg font-bold text-destructive mb-2">No Tables Available</h3>
            <p className="text-sm text-muted-foreground mb-4">Join the waitlist and we’ll confirm if a table opens up.</p>
            <button
              onClick={handleJoinWaitlist}
              disabled={loading}
              className="w-full bg-secondary text-secondary-foreground py-2 rounded-md font-medium hover:bg-secondary/90 transition-colors disabled:opacity-50"
            >
              {loading ? 'Joining...' : 'Join Waitlist'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


export default CreateReservation;
