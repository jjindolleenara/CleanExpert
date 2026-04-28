import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useState, useEffect } from 'react';
import { Booking, BookingStatus } from '../types';
import { Calendar, User, MapPin, Search, Filter, MoreVertical, LayoutDashboard } from 'lucide-react';
import { cn } from '../lib/utils';
import { OperationType, handleFirestoreError } from '../lib/errorHandlers';

export default function Admin() {
  const [user] = useAuthState(auth);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');

  useEffect(() => {
    // In a real app, you'd check for admin role in Firestore User document
    // For this demo, any signed-in user can visit admin to see how it works
    const q = query(
      collection(db, 'bookings'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter);

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop Only for Demo */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col py-8 px-4 fixed h-full">
        <div className="flex items-center gap-3 px-4 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg">Admin Panel</span>
        </div>
        <nav className="space-y-1">
          {['Dashboard', 'Bookings', 'Customers', 'Teams', 'Settings'].map(tab => (
            <button
              key={tab}
              className={cn(
                "w-full flex items-center px-4 py-3 text-sm font-bold rounded-xl transition-all",
                tab === 'Bookings' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              {tab}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64 flex-grow p-8 max-w-7xl">
        <header className="mb-12">
          <h1 className="text-3xl font-bold mb-8">Service Operations</h1>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Requests', value: stats.total, color: 'border-slate-200' },
              { label: 'Unconfirmed', value: stats.pending, color: 'border-amber-200 text-amber-600' },
              { label: 'Scheduled', value: stats.confirmed, color: 'border-blue-200 text-blue-600' },
              { label: 'Revenue (est)', value: `₩${bookings.reduce((acc, b) => acc + (b.totalPrice || 0), 0).toLocaleString()}`, color: 'border-green-200 text-green-600' },
            ].map((stat, i) => (
              <div key={i} className={cn("bg-white p-6 rounded-2xl border shadow-sm", stat.color)}>
                <p className="text-xs uppercase font-bold text-slate-400 mb-1">{stat.label}</p>
                <p className="text-2xl font-black">{stat.value}</p>
              </div>
            ))}
          </div>
        </header>

        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-full border border-slate-100 w-full md:w-auto">
              <Search className="w-4 h-4 text-slate-400" />
              <input type="text" placeholder="고객명 혹은 주소 검색" className="bg-transparent text-sm focus:outline-none w-full" />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <Filter className="w-4 h-4 text-slate-400 mr-2" />
              {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s as any)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all uppercase tracking-wider",
                    filter === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer / Address</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Schedule</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Pricing</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-light">불러오는 중...</td></tr>
                ) : filteredBookings.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-light">데이터가 없습니다.</td></tr>
                ) : filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-900">User ID: {b.userId.slice(0, 8)}...</p>
                          <p className="text-xs text-slate-500 whitespace-nowrap overflow-hidden text-ellipsis max-w-xs">{b.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-xs space-y-1">
                        <span className="font-bold">{b.date}</span>
                        <span className="text-slate-400">{b.timeSlot}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-sm">₩{b.totalPrice?.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.id, e.target.value as BookingStatus)}
                        className={cn(
                          "text-[10px] font-black px-3 py-1 rounded-full uppercase cursor-pointer focus:outline-none appearance-none text-center",
                          b.status === 'pending' && "bg-amber-100 text-amber-600",
                          b.status === 'confirmed' && "bg-blue-100 text-blue-600",
                          b.status === 'completed' && "bg-green-100 text-green-600",
                          b.status === 'cancelled' && "bg-red-100 text-red-600"
                        )}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-slate-300 hover:text-slate-600">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
