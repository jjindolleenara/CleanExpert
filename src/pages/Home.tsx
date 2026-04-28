import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Section 1: Hero */}
      <section className="relative h-[85vh] flex items-center overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/cleanliving/1920/1080"
            alt="Pristine Living Room"
            className="w-full h-full object-cover opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/40 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
              당신의 소중한 주말, 청소는 <span className="text-blue-400">CleanExpert</span>에 맡기세요.
            </h1>
            <p className="text-xl text-slate-200 mb-10 leading-relaxed font-light">
              체계적인 교육을 수료한 상위 5% 청소 전문가가 당신의 집을 호텔처럼 만들어 드립니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/booking"
                className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-bold rounded-full hover:bg-blue-700 transition-all shadow-xl hover:shadow-blue-500/20 active:scale-95 group"
                id="hero-cta-button"
              >
                1분 만에 예약하고 여유 찾기
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center px-8 py-4 bg-white/10 backdrop-blur-md text-white font-bold rounded-full hover:bg-white/20 transition-all active:scale-95 border border-white/20"
                id="hero-secondary-button"
              >
                서비스 자세히 보기
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Pain Point */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="inline-flex items-center px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold uppercase tracking-wider">
                Common Problems
              </div>
              <h2 className="text-4xl font-bold text-slate-900 leading-tight">
                퇴근 후 마주한 어질러진 집, <br />또 한숨 쉬셨나요?
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                눈에 보이는 곳만 치우는 청소는 그만. CleanExpert는 보이지 않는 구석의 묵은 때까지 완벽하게 케어합니다. 바쁜 일상 속에서 가장 가치 있는 선물은 '시간'입니다.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                {[
                  "어디서부터 시작할지 막막할 때",
                  "아이를 위한 친환경 청결이 필요할 때",
                  "이사 후 완벽한 새 출발을 원할 때",
                  "맞벌이 부부의 주말 휴식이 간절할 때"
                ].map((text, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-red-400 mt-1 flex-shrink-0" />
                    <span className="text-slate-700 font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://picsum.photos/seed/cleaning2/800/1000"
                alt="Cluttered vs Clean"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Why CleanExpert */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">왜 CleanExpert인가?</h2>
          <div className="h-1.5 w-20 bg-blue-600 mx-auto rounded-full" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              icon: ShieldCheck,
              title: "철저한 신원 보증",
              desc: "100% 신원 확인 및 대면 면접을 통과한 검증된 매니저가 방문합니다."
            },
            {
              icon: Sparkles,
              title: "프리미엄 친환경 세제",
              desc: "아이와 반려동물이 있어도 안심할 수 있는 친환경 성분만을 사용합니다."
            },
            {
              icon: Clock,
              title: "A/S 보장 제도",
              desc: "청소 결과가 만족스럽지 않다면 24시간 내 무상 재방문 케어를 약속합니다."
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8 }}
              className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 transition-all hover:shadow-xl group"
            >
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed font-light">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Section 4: Call to Action */}
      <section className="py-24 bg-blue-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            "원하는 날짜, 원하는 시간에 딱 맞춰 방문합니다."
          </h2>
          <p className="text-xl text-blue-100 mb-12">
            복잡한 전화 상담 없이, 스마트폰으로 지금 바로 일정을 선택하세요.
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center px-12 py-5 bg-white text-blue-600 font-bold rounded-full text-lg hover:bg-blue-50 transition-all shadow-2xl active:scale-95"
            id="footer-cta-button"
          >
            실시간 예약 가능일 확인하기
          </Link>
        </div>
      </section>
    </div>
  );
}
