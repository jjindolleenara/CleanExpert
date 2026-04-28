import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Home, Calendar, Clock, ChevronRight, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { format, addDays, startOfToday } from 'date-fns';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useNavigate } from 'react-router-dom';
import { OperationType, handleFirestoreError } from '../lib/errorHandlers';

const STEPS = [
  { id: 1, title: '정보 입력', icon: Home },
  { id: 2, title: '일정 선택', icon: Calendar },
  { id: 3, title: '추가 요청', icon: SparklesIcon },
  { id: 4, title: '예약 완료', icon: Check },
];

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  );
}

export default function Booking() {
  const [step, setStep] = useState(1);
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    address: '',
    houseSize: '20평형 이하',
    rooms: 1,
    bathrooms: 1,
    date: format(addDays(startOfToday(), 1), 'yyyy-MM-dd'),
    timeSlot: '오전 (09:00 - 13:00)',
    notes: '',
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 4));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const HOUSE_SIZES = ['20평형 이하', '21~30평형', '31~40평형', '41평형 이상'];
  const TIME_SLOTS = ['오전 (09:00 - 13:00)', '오후 (14:00 - 18:00)', '종일 (09:00 - 18:00)'];

  const handleSubmit = async () => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    setLoading(true);
    const bookingPath = 'bookings';
    try {
      const docRef = await addDoc(collection(db, bookingPath), {
        userId: user.uid,
        serviceId: 'general-cleaning',
        ...formData,
        status: 'pending',
        totalPrice: calculatePrice(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      console.log('Booking submitted:', docRef.id);
      setStep(4);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, bookingPath);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    let base = 80000;
    if (formData.houseSize === '21~30평형') base += 20000;
    if (formData.houseSize === '31~40평형') base += 50000;
    if (formData.houseSize === '41평형 이상') base += 100000;
    base += (formData.rooms - 1) * 10000;
    base += (formData.bathrooms - 1) * 15000;
    if (formData.timeSlot.includes('종일')) base *= 1.8;
    return base;
  };

  return (
    <div className="py-12 bg-slate-50 min-h-full">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Tracker */}
        <div className="flex justify-between items-center mb-12">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex flex-col items-center flex-1 relative">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center z-10 transition-colors",
                step >= s.id ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-400"
              )}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className={cn(
                "text-xs font-bold mt-2",
                step >= s.id ? "text-blue-600" : "text-slate-400"
              )}>{s.title}</span>
              {i < STEPS.length - 1 && (
                <div className={cn(
                  "absolute h-0.5 top-5 left-[50%] w-full -z-0",
                  step > s.id ? "bg-blue-600" : "bg-slate-200"
                )} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[500px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8 md:p-12 space-y-8 flex-grow"
              >
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">방문 주소</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="상세 주소를 입력해주세요"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">집 평수</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {HOUSE_SIZES.map(size => (
                      <button
                        key={size}
                        onClick={() => setFormData({ ...formData, houseSize: size })}
                        className={cn(
                          "py-4 rounded-2xl border text-sm font-bold transition-all",
                          formData.houseSize === size
                            ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20"
                            : "bg-slate-50 border-slate-100 text-slate-600 hover:border-slate-300"
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-slate-700">방 개수</label>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setFormData({ ...formData, rooms: Math.max(1, formData.rooms - 1) })}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >-</button>
                      <span className="font-bold text-lg">{formData.rooms}</span>
                      <button
                        onClick={() => setFormData({ ...formData, rooms: formData.rooms + 1 })}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >+</button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="block text-sm font-bold text-slate-700">화장실 개수</label>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setFormData({ ...formData, bathrooms: Math.max(1, formData.bathrooms - 1) })}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >-</button>
                      <span className="font-bold text-lg">{formData.bathrooms}</span>
                      <button
                        onClick={() => setFormData({ ...formData, bathrooms: formData.bathrooms + 1 })}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50"
                      >+</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8 md:p-12 space-y-8 flex-grow"
              >
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">방문 날짜</label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {[...Array(14)].map((_, i) => {
                      const d = addDays(startOfToday(), i + 1);
                      const isSelected = formData.date === format(d, 'yyyy-MM-dd');
                      return (
                        <button
                          key={i}
                          onClick={() => setFormData({ ...formData, date: format(d, 'yyyy-MM-dd') })}
                          className={cn(
                            "flex flex-col items-center p-3 rounded-2xl border transition-all",
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white shadow-lg"
                              : "bg-slate-50 border-slate-100 text-slate-600 hover:border-slate-300"
                          )}
                        >
                          <span className="text-[10px] uppercase opacity-70 mb-1">{format(d, 'EEE')}</span>
                          <span className="text-lg font-bold">{format(d, 'd')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">방문 시간대</label>
                  <div className="space-y-2">
                    {TIME_SLOTS.map(slot => (
                      <button
                        key={slot}
                        onClick={() => setFormData({ ...formData, timeSlot: slot })}
                        className={cn(
                          "w-full flex items-center justify-between px-6 py-4 rounded-2xl border font-bold transition-all text-left",
                          formData.timeSlot === slot
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "bg-slate-50 border-slate-100 text-slate-600 hover:border-slate-300"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5" />
                          {slot}
                        </div>
                        {formData.timeSlot === slot && <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center"><Check className="w-4 h-4" /></div>}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8 md:p-12 space-y-8 flex-grow"
              >
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">추가 요청 사항</label>
                  <textarea
                    placeholder="쓰레기 배출, 반려동물 유무, 특히 신경써야 할 부분 등 요청사항을 자유롭게 남겨주세요."
                    className="w-full h-40 p-6 bg-slate-50 border border-slate-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium resize-none"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                  <div className="flex justify-between items-center text-blue-900 font-bold">
                    <span>예상 서비스 요금</span>
                    <span className="text-2xl">{calculatePrice().toLocaleString()}원</span>
                  </div>
                  <p className="text-blue-600 text-xs mt-2">* 현장에서 특이사항 발생 시 요금이 변동될 수 있습니다.</p>
                </div>

                {!user && (
                  <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex items-center justify-between">
                    <p className="text-amber-800 text-sm font-medium">예약을 계속하려면 로그인이 필요합니다.</p>
                    <button
                      onClick={() => navigate('/auth')}
                      className="px-6 py-2 bg-amber-600 text-white rounded-full text-sm font-bold hover:bg-amber-700"
                    >로그인하기</button>
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-12 flex flex-col items-center justify-center text-center space-y-6 flex-grow"
              >
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                  <Check className="w-10 h-10" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900">예약 신청 완료!</h2>
                <p className="text-slate-600 max-w-xs">
                  담당 매니저가 확인 후 곧 확정 안내를 드릴 예정입니다. 마이페이지에서 상세 내역을 확인하실 수 있습니다.
                </p>
                <button
                  onClick={() => navigate('/mypage')}
                  className="px-10 py-4 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                >
                  내 예약 확인하기
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {step < 4 && (
            <div className="border-t border-slate-100 p-8 md:p-12 bg-white flex justify-between items-center">
              <button
                onClick={prevStep}
                disabled={step === 1}
                className={cn(
                  "px-8 py-3 rounded-full font-bold transition-all",
                  step === 1 ? "opacity-0 pointer-events-none" : "text-slate-500 hover:bg-slate-100"
                )}
              >이전</button>
              <button
                onClick={step === 3 ? handleSubmit : nextStep}
                disabled={loading || (step === 1 && !formData.address)}
                className="px-10 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {loading ? '처리 중...' : (step === 3 ? '예약 신청하기' : '다음 단계')}
                {step < 3 && <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
