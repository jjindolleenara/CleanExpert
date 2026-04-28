import { motion } from 'motion/react';

export default function About() {
  return (
    <div className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-12"
      >
        <section className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-slate-900">우리들의 이야기</h1>
          <p className="text-xl text-slate-600 font-light">
            깨끗한 환경이 삶의 질을 바꾼다는 믿음으로 시작했습니다.
          </p>
        </section>

        <section className="bg-white p-12 rounded-3xl shadow-sm border border-slate-100 space-y-8">
          <h2 className="text-2xl font-bold">철저한 전문가 검증 시스템</h2>
          <p className="text-slate-700 leading-relaxed">
            CleanExpert는 단순히 인력을 매칭하는 플랫폼이 아닙니다. 모든 청소 매니저는 엄격한 신원 확인, 3단계 면접, 그리고 2주간의 프리미엄 청소 교육을 수료해야 합니다. 상위 5%의 전문가만이 여러분의 집을 방문합니다.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <div className="p-6 bg-blue-50 rounded-2xl">
              <h3 className="font-bold mb-2">100% 신원 보증</h3>
              <p className="text-sm text-slate-600">범죄 경력 조회 및 신원 확인을 거친 안심 매니저</p>
            </div>
            <div className="p-6 bg-green-50 rounded-2xl">
              <h3 className="font-bold mb-2">친환경 Care</h3>
              <p className="text-sm text-slate-600">유해 성분 없는 안전한 세제 사용 원칙</p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-center">CleanExpert의 약속</h2>
          <div className="grid grid-cols-1 gap-4">
            {[
              "투명한 정찰제 가격 정책",
              "불만족 시 24시간 내 재방문 A/S",
              "체계적인 서비스 매뉴얼 준수",
              "고객 개인정보 철저 보호"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl">
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                <span className="text-slate-800 font-medium">{text}</span>
              </div>
            ))}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
