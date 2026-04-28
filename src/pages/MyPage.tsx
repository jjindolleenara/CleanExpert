import { motion } from 'motion/react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useState, useEffect } from 'react';
import { Booking } from '../types';
import { Calendar, MapPin, Clock, ExternalLink, Home } from 'lucide-react';
import { format } from 'date-fns';
import { OperationType, handleFirestoreError } from '../lib/errorHandlers';
import { cn } from '../lib/utils';

export default function MyPage() {
  const [user] = useAuthState(auth);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid),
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
  }, [user]);

  if (!user) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">로그인이 필요한 페이지입니다.</h2>
        <button
          onClick={() => {/* Trigger Sign In in Navbar somehow or show a local button */}}
          className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold"
        >로그인하고 계속하기</button>
      </div>
    );
  }

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="py-12 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">안녕하세요, {user.displayName || '고객'}님</h1>
          <p className="text-slate-500 font-light">나의 예약 내역과 서비스 상태를 확인하세요.</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center min-w-[120px]">
            <p className="text-xs text-slate-400 uppercase font-bold mb-1">진행 중</p>
            <p className="text-2xl font-bold text-blue-600">{bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length}</p>
          </div>
          <div className="px-6 py-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center min-w-[120px]">
            <p className="text-xs text-slate-400 uppercase font-bold mb-1">누적 서비스</p>
            <p className="text-2xl font-bold text-slate-900">{bookings.length}</p>
          </div>
        </div>
      </header>

      <div className="space-y-6">
        <h2 className="text-xl font-bold border-b border-slate-200 pb-4">나의 예약 내역</h2>
        {loading ? (
          <div className="p-20 text-center text-slate-400">불러오는 중...</div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-20 rounded-3xl border border-dashed border-slate-200 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
              <Calendar className="w-8 h-8" />
            </div>
            <p className="text-slate-500">예약 내역이 없습니다.</p>
            <a href="/booking" className="inline-block text-blue-600 font-bold hover:underline">첫 예약하러 가기</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {bookings.map((booking) => (
              <motion.div
                key={booking.id}
                whileHover={{ scale: 1.005 }}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Home className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-lg">일반 청소 서비스</span>
                      <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider", getStatusColor(booking.status))}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {booking.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {booking.timeSlot}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {booking.address}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-bold uppercase">결제 금액</p>
                    <p className="text-lg font-bold text-slate-900">{booking.totalPrice?.toLocaleString()}원</p>
                  </div>
                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <ExternalLink className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
