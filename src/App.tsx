import { useState } from "react";
import { Calendar, Users, MapPin, Check, X, Clock, Sparkles, Copy, ChevronRight, GraduationCap, Building2, AlertCircle, Star, UserCheck, Mail, ShieldCheck, Plus, CheckCircle2, Lock, LogOut, ArrowLeft } from "lucide-react";

// ---------- 샘플 데이터 ----------
const COURSES = ["정문·아크로폴리스", "중앙도서관", "관악산 전망 코스", "공대·자연대 투어", "박물관·미술관", "기숙사·학생회관"];
const TIME_SLOTS = ["10:00", "13:00", "14:00", "15:00", "16:00"];
const DATE_OPTIONS = ["2026-07-15", "2026-07-16", "2026-07-18", "2026-07-22", "2026-07-25", "2026-07-29"];
const ADMIN_PW = "snu2026"; // 데모용 운영진 비밀번호

const initialRequests = [
  { id: 1, org: "강남 위너스 학원", contact: "김민지 부장", phone: "010-1234-5678", date: "2026-07-15", time: "14:00", people: 25, course: "정문·아크로폴리스", note: "고2 대상, 휠체어 1명", status: "pending", guide: null, owner: "guest" },
  { id: 2, org: "분당 한빛고등학교", contact: "이성훈 교사", phone: "010-2345-6789", date: "2026-07-18", time: "10:00", people: 40, course: "중앙도서관", note: "진로탐방 프로그램", status: "pending", guide: null, owner: "guest" },
  { id: 3, org: "목동 SKY학원", contact: "박수연 실장", phone: "010-3456-7890", date: "2026-07-22", time: "15:00", people: 15, course: "관악산 전망 코스", note: "소규모 심화반", status: "confirmed", guide: "정우진", owner: "guest" },
  { id: 4, org: "일산 미래엔 학원", contact: "최지아 팀장", phone: "010-4567-8901", date: "2026-07-15", time: "14:00", people: 30, course: "공대·자연대 투어", note: "이과 특화", status: "pending", guide: null, owner: "guest" },
];

const initialGuides = [
  { id: 1, name: "정우진", major: "경영학과 21", email: "woojin@snu.ac.kr", verified: true, rating: 4.9, tours: 23, available: ["2026-07-15", "2026-07-22", "2026-07-25"], slots: ["14:00", "15:00"], tags: ["입시상담", "유머러스"] },
  { id: 2, name: "김하늘", major: "컴퓨터공학부 22", email: "haneul@snu.ac.kr", verified: true, rating: 4.8, tours: 17, available: ["2026-07-15", "2026-07-18"], slots: ["10:00", "13:00"], tags: ["이과특화", "차분함"] },
  { id: 3, name: "이서연", major: "사회학과 20", email: "seoyeon@snu.ac.kr", verified: true, rating: 5.0, tours: 31, available: ["2026-07-18", "2026-07-22"], slots: ["10:00", "15:00"], tags: ["베테랑", "친절"] },
  { id: 4, name: "박도윤", major: "기계공학부 21", email: "doyoon@snu.ac.kr", verified: true, rating: 4.7, tours: 12, available: ["2026-07-15", "2026-07-25"], slots: ["14:00", "16:00"], tags: ["공대투어", "열정"] },
  { id: 5, name: "한지민", major: "자유전공학부 23", email: "jimin@snu.ac.kr", verified: true, rating: 4.6, tours: 8, available: ["2026-07-18", "2026-07-22"], slots: ["13:00", "15:00"], tags: ["신입", "에너지"] },
  { id: 6, name: "송예나", major: "생명과학부 22", email: "yena@snu.ac.kr", verified: true, rating: 4.9, tours: 19, available: ["2026-07-15", "2026-07-18", "2026-07-22"], slots: ["10:00", "14:00", "15:00"], tags: ["자연대", "꼼꼼함"] },
];

const STATUS = {
  pending: { label: "대기중", color: "bg-amber-100 text-amber-700 border-amber-200" },
  confirmed: { label: "확정", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  rejected: { label: "거절", color: "bg-rose-100 text-rose-600 border-rose-200" },
  done: { label: "완료", color: "bg-slate-100 text-slate-500 border-slate-200" },
};

export default function App() {
  const [session, setSession] = useState(null); // null | {role:'org'} | {role:'guide', guideId} | {role:'admin'}
  const [requests, setRequests] = useState(initialRequests);
  const [guides, setGuides] = useState(initialGuides);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2200); };
  const updateStatus = (id, status, guide = null) =>
    setRequests((r) => r.map((x) => (x.id === id ? { ...x, status, guide: guide ?? x.guide } : x)));

  const addRequest = (req) => {
    const id = Math.max(0, ...requests.map((x) => x.id)) + 1;
    setRequests((r) => [...r, { ...req, id, status: "pending", guide: null, owner: "org" }]);
    showToast("신청이 접수되었습니다! 운영진 검토를 기다려주세요.");
  };
  const addGuide = (g) => {
    const id = Math.max(0, ...guides.map((x) => x.id)) + 1;
    setGuides((gs) => [...gs, { ...g, id, verified: true, rating: 0, tours: 0 }]);
    showToast("가이드 풀 등록 완료! 매칭 대기 상태입니다.");
    setSession({ role: "guide", guideId: id });
  };

  if (!session) return <Landing onLogin={setSession} guides={guides} showToast={showToast} addGuide={addGuide} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 text-slate-800">
      <TopBar session={session} onLogout={() => setSession(null)} guides={guides} />
      <div className="max-w-5xl mx-auto px-5 py-6">
        {session.role === "org" && <OrgView requests={requests} onSubmit={addRequest} />}
        {session.role === "guide" && <GuideHome session={session} guides={guides} requests={requests} updateStatus={updateStatus} />}
        {session.role === "admin" && <AdminView requests={requests} guides={guides} updateStatus={updateStatus} showToast={showToast} />}
      </div>
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg z-30 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}
    </div>
  );
}

// ---------- 상단바 (역할별) ----------
function TopBar({ session, onLogout, guides }) {
  const roleLabel = { org: "학원·학교", guide: "가이드", admin: "운영진" }[session.role];
  const me = session.role === "guide" ? guides.find((g) => g.id === session.guideId) : null;
  const roleColor = { org: "bg-blue-600", guide: "bg-emerald-600", admin: "bg-slate-900" }[session.role];
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl ${roleColor} flex items-center justify-center`}>
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">SNU 캠퍼스 투어</h1>
            <p className="text-xs text-slate-400 leading-tight">{roleLabel} {me ? `· ${me.name}` : ""} 화면</p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-50">
          <LogOut className="w-3.5 h-3.5" /> 로그아웃
        </button>
      </div>
    </div>
  );
}

// ---------- 랜딩 / 로그인 ----------
function Landing({ onLogin, guides, showToast, addGuide }) {
  const [mode, setMode] = useState(null); // null | 'guide' | 'admin'

  if (mode === "admin") return <AdminLogin onBack={() => setMode(null)} onLogin={() => onLogin({ role: "admin" })} />;
  if (mode === "guide") return <GuideAuth onBack={() => setMode(null)} guides={guides} onLogin={onLogin} addGuide={addGuide} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">SNU 캠퍼스 투어</h1>
          <p className="text-blue-100 text-sm mt-1.5">서울대 사설 캠퍼스 투어 매칭 플랫폼</p>
        </div>

        <div className="space-y-3">
          <button onClick={() => onLogin({ role: "org" })}
            className="w-full bg-white rounded-2xl p-5 flex items-center gap-4 hover:shadow-xl transition-shadow text-left group">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="font-semibold">학원·학교로 시작</div>
              <div className="text-xs text-slate-400 mt-0.5">투어 신청 및 내 신청 현황 확인</div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300" />
          </button>

          <button onClick={() => setMode("guide")}
            className="w-full bg-white rounded-2xl p-5 flex items-center gap-4 hover:shadow-xl transition-shadow text-left group">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1">
              <div className="font-semibold">서울대생 가이드로 시작</div>
              <div className="text-xs text-slate-400 mt-0.5">학생 인증 · 가능 시간 등록 · 배정 확인</div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-300" />
          </button>

          <button onClick={() => setMode("admin")}
            className="w-full bg-white/10 backdrop-blur rounded-2xl p-4 flex items-center gap-3 hover:bg-white/20 transition-colors text-left">
            <Lock className="w-4 h-4 text-blue-100" />
            <span className="text-sm text-blue-50 font-medium">운영진 로그인</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- 어드민 로그인 ----------
function AdminLogin({ onBack, onLogin }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const submit = () => { if (pw === ADMIN_PW) onLogin(); else setErr(true); };
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <button onClick={onBack} className="text-slate-400 text-sm flex items-center gap-1 mb-5 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> 뒤로
        </button>
        <div className="bg-white rounded-2xl p-6">
          <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-bold text-lg">운영진 로그인</h2>
          <p className="text-xs text-slate-400 mt-1 mb-4">관리자만 접근 가능한 화면입니다.</p>
          <input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(false); }}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 mb-2" placeholder="운영진 비밀번호" />
          {err && <p className="text-xs text-rose-500 mb-2 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> 비밀번호가 틀렸습니다.</p>}
          <p className="text-[11px] text-slate-300 mb-3">데모 비밀번호: snu2026</p>
          <button onClick={submit} className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800">로그인</button>
        </div>
      </div>
    </div>
  );
}

// ---------- 가이드 인증 (로그인 or 신규등록) ----------
function GuideAuth({ onBack, guides, onLogin, addGuide }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [p, setP] = useState({ name: "", major: "", tags: "", available: [], slots: [] });

  const isSnuEmail = /^[^\s@]+@snu\.ac\.kr$/.test(email.trim());
  const sendCode = () => { if (!isSnuEmail) { setErr("서울대 이메일(@snu.ac.kr)만 인증 가능합니다."); return; } setErr(""); setSent(true); };
  const verify = () => {
    if (code.trim().length < 4) { setErr("인증코드를 입력해주세요. (데모: 4자리 이상)"); return; }
    const existing = guides.find((g) => g.email === email.trim());
    if (existing) { onLogin({ role: "guide", guideId: existing.id }); return; } // 기존 가이드 → 바로 로그인
    setStep(2); setErr(""); // 신규 → 프로필 등록
  };
  const toggle = (key, val) => setP((s) => ({ ...s, [key]: s[key].includes(val) ? s[key].filter((x) => x !== val) : [...s[key], val] }));
  const valid2 = p.name && p.major && p.available.length > 0 && p.slots.length > 0;
  const submit = () => {
    if (!valid2) return;
    addGuide({ name: p.name, major: p.major, email: email.trim(), available: p.available, slots: p.slots,
      tags: p.tags ? p.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3) : ["신규"] });
  };
  const inputCls = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400/50 bg-white";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center px-5 py-8">
      <div className="w-full max-w-md">
        <button onClick={onBack} className="text-emerald-100 text-sm flex items-center gap-1 mb-5 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> 뒤로
        </button>

        {step === 1 && (
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="font-bold text-lg">서울대생 인증</h2>
              <p className="text-xs text-slate-400 mt-1">등록된 가이드는 자동 로그인, 처음이면 프로필을 등록합니다.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">학교 이메일</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input className={inputCls + " pl-9"} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mysnu@snu.ac.kr" />
                </div>
                <button onClick={sendCode} className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 whitespace-nowrap">
                  {sent ? "재전송" : "코드 전송"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">기존 가이드 체험: woojin@snu.ac.kr 로 로그인해보세요.</p>
            </div>
            {sent && (
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">인증코드</label>
                <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="메일로 받은 6자리 코드" />
                <p className="text-[11px] text-slate-400 mt-1.5">📧 {email} 로 전송 (데모: 4자리 이상 아무 숫자)</p>
              </div>
            )}
            {err && <p className="text-xs text-rose-500 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> {err}</p>}
            {sent && <button onClick={verify} className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800">인증하고 계속하기</button>}
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg">
              <CheckCircle2 className="w-4 h-4" /> {email} 인증 완료 · 신규 가이드 등록
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">이름</label>
                <input className={inputCls} value={p.name} onChange={(e) => setP((s) => ({ ...s, name: e.target.value }))} placeholder="홍길동" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">학과·학번</label>
                <input className={inputCls} value={p.major} onChange={(e) => setP((s) => ({ ...s, major: e.target.value }))} placeholder="경영학과 22" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1.5">소개 태그 <span className="text-slate-400 font-normal">(쉼표 구분, 최대 3개)</span></label>
              <input className={inputCls} value={p.tags} onChange={(e) => setP((s) => ({ ...s, tags: e.target.value }))} placeholder="입시상담, 친절" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">가능한 날짜 <span className="text-rose-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {DATE_OPTIONS.map((d) => (
                  <button key={d} onClick={() => toggle("available", d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${p.available.includes(d) ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-500 border-slate-200 hover:border-emerald-300"}`}>
                    {d.slice(5)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">가능한 시간대 <span className="text-rose-500">*</span></label>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((t) => (
                  <button key={t} onClick={() => toggle("slots", t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 ${p.slots.includes(t) ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-500 border-slate-200 hover:border-emerald-300"}`}>
                    <Clock className="w-3 h-3" /> {t}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={submit} disabled={!valid2}
              className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${valid2 ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-slate-100 text-slate-300 cursor-not-allowed"}`}>
              <Plus className="w-4 h-4" /> 가이드 풀에 등록하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 학원·학교 화면 ----------
function OrgView({ requests, onSubmit }) {
  const [view, setView] = useState("apply"); // apply | mine
  const mine = requests.filter((r) => r.owner === "org");

  return (
    <div>
      <div className="flex gap-2 mb-5">
        <button onClick={() => setView("apply")} className={`px-4 py-2 rounded-xl text-sm font-medium ${view === "apply" ? "bg-blue-600 text-white" : "bg-white text-slate-500 border border-slate-200"}`}>투어 신청</button>
        <button onClick={() => setView("mine")} className={`px-4 py-2 rounded-xl text-sm font-medium ${view === "mine" ? "bg-blue-600 text-white" : "bg-white text-slate-500 border border-slate-200"}`}>
          내 신청 현황 {mine.length > 0 && <span className="ml-1 text-xs">({mine.length})</span>}
        </button>
      </div>
      {view === "apply" ? <ApplyForm onSubmit={(req) => { onSubmit(req); setView("mine"); }} /> : <MyRequests mine={mine} />}
    </div>
  );
}

function MyRequests({ mine }) {
  if (mine.length === 0) return (
    <div className="text-center py-16">
      <Building2 className="w-10 h-10 text-slate-200 mx-auto mb-3" />
      <p className="text-slate-400 text-sm">아직 신청 내역이 없습니다.</p>
    </div>
  );
  return (
    <div className="space-y-3">
      {mine.map((r) => (
        <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold">{r.org}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS[r.status].color}`}>{STATUS[r.status].label}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 text-sm text-slate-500">
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-300" /> {r.date} {r.time}</span>
            <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-slate-300" /> {r.people}명</span>
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-300" /> {r.course}</span>
            {r.guide && <span className="flex items-center gap-1.5 text-emerald-600"><GraduationCap className="w-3.5 h-3.5" /> 가이드 {r.guide}</span>}
          </div>
          {r.status === "pending" && <p className="text-xs text-amber-600 mt-3 bg-amber-50 rounded-lg px-3 py-2">⏳ 운영진이 신청을 검토하고 있습니다.</p>}
          {r.status === "confirmed" && !r.guide && <p className="text-xs text-blue-600 mt-3 bg-blue-50 rounded-lg px-3 py-2">✅ 투어 확정! 가이드를 배정 중입니다.</p>}
          {r.status === "confirmed" && r.guide && <p className="text-xs text-emerald-600 mt-3 bg-emerald-50 rounded-lg px-3 py-2">🎉 가이드 배정 완료! {r.guide} 가이드가 진행합니다.</p>}
        </div>
      ))}
    </div>
  );
}

function ApplyForm({ onSubmit }) {
  const [f, setF] = useState({ org: "", contact: "", phone: "", date: "", time: "", people: "", course: COURSES[0], note: "" });
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const valid = f.org && f.contact && f.date && f.people;
  const submit = () => { if (!valid) return; onSubmit({ ...f, people: Number(f.people) }); setF({ org: "", contact: "", phone: "", date: "", time: "", people: "", course: COURSES[0], note: "" }); };
  const inputCls = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 bg-white";
  const Field = ({ label, children, req }) => (<div><label className="block text-sm font-medium text-slate-600 mb-1.5">{label}{req && <span className="text-rose-500 ml-0.5">*</span>}</label>{children}</div>);

  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="기관명" req><input className={inputCls} value={f.org} onChange={(e) => set("org", e.target.value)} placeholder="OO학원 / OO고등학교" /></Field>
          <Field label="담당자" req><input className={inputCls} value={f.contact} onChange={(e) => set("contact", e.target.value)} placeholder="이름 / 직책" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="연락처"><input className={inputCls} value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="010-0000-0000" /></Field>
          <Field label="참여 인원" req><input type="number" className={inputCls} value={f.people} onChange={(e) => set("people", e.target.value)} placeholder="예: 30" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="희망 날짜" req><input type="date" className={inputCls} value={f.date} onChange={(e) => set("date", e.target.value)} /></Field>
          <Field label="희망 시간"><select className={inputCls} value={f.time} onChange={(e) => set("time", e.target.value)}><option value="">선택</option>{TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}</select></Field>
        </div>
        <Field label="희망 코스"><select className={inputCls} value={f.course} onChange={(e) => set("course", e.target.value)}>{COURSES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="특이사항"><textarea className={inputCls + " resize-none"} rows={3} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="대상 학년, 접근성 요청 등" /></Field>
        <button onClick={submit} disabled={!valid} className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${valid ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-slate-100 text-slate-300 cursor-not-allowed"}`}>
          신청서 제출 <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ---------- 가이드 홈 (본인 배정만) ----------
function GuideHome({ session, guides, requests }) {
  const me = guides.find((g) => g.id === session.guideId);
  if (!me) return null;
  const myTours = requests.filter((r) => r.guide === me.name);

  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">{me.name[0]}</div>
          <div>
            <div className="flex items-center gap-2"><h2 className="font-bold text-lg">{me.name}</h2><ShieldCheck className="w-4 h-4 text-emerald-500" /></div>
            <p className="text-sm text-slate-400">{me.major} · {me.email}</p>
          </div>
        </div>
        <div className="flex gap-4 mt-4 pt-4 border-t border-slate-100 text-sm">
          <div><span className="text-slate-400">평점 </span><span className="font-semibold text-amber-500">{me.tours > 0 ? me.rating : "-"}</span></div>
          <div><span className="text-slate-400">진행 투어 </span><span className="font-semibold">{me.tours}회</span></div>
        </div>
        <div className="mt-3 text-xs text-slate-500">
          <span className="text-slate-400">등록한 가능 일정: </span>
          {me.available.map((d) => d.slice(5)).join(", ")} / {me.slots.join(", ")}
        </div>
      </div>

      <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Calendar className="w-4 h-4 text-emerald-500" /> 내게 배정된 투어</h3>
      {myTours.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <Clock className="w-8 h-8 text-slate-200 mx-auto mb-2" />
          <p className="text-slate-400 text-sm">아직 배정된 투어가 없습니다.</p>
          <p className="text-slate-300 text-xs mt-1">운영진이 일정에 맞춰 배정하면 여기에 표시됩니다.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myTours.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl border border-emerald-200 p-5">
              <div className="flex items-center gap-2"><h3 className="font-semibold">{r.org}</h3><span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS[r.status].color}`}>{STATUS[r.status].label}</span></div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-300" /> {r.date} {r.time}</span>
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-slate-300" /> {r.people}명</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-300" /> {r.course}</span>
              </div>
              {r.note && <p className="text-xs text-slate-400 mt-2.5 bg-slate-50 rounded-lg px-3 py-2">📌 {r.note}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- 어드민 화면 ----------
function AdminView({ requests, guides, updateStatus, showToast }) {
  const [view, setView] = useState("requests"); // requests | match
  return (
    <div>
      <div className="flex gap-2 mb-5">
        <button onClick={() => setView("requests")} className={`px-4 py-2 rounded-xl text-sm font-medium ${view === "requests" ? "bg-slate-900 text-white" : "bg-white text-slate-500 border border-slate-200"}`}>신청 관리</button>
        <button onClick={() => setView("match")} className={`px-4 py-2 rounded-xl text-sm font-medium ${view === "match" ? "bg-slate-900 text-white" : "bg-white text-slate-500 border border-slate-200"}`}>가이드 매칭</button>
      </div>
      {view === "requests" ? <AdminDash requests={requests} guides={guides} updateStatus={updateStatus} setView={setView} /> : <MatchView requests={requests} guides={guides} updateStatus={updateStatus} showToast={showToast} />}
    </div>
  );
}

function AdminDash({ requests, guides, updateStatus, setView }) {
  const stats = { pending: requests.filter((r) => r.status === "pending").length, confirmed: requests.filter((r) => r.status === "confirmed").length, done: requests.filter((r) => r.status === "done").length };
  const conflicts = {};
  requests.forEach((r) => { const key = `${r.date}__${r.time}`; conflicts[key] = (conflicts[key] || 0) + 1; });
  return (
    <div>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[{ label: "대기중", val: stats.pending, color: "text-amber-600", bg: "bg-amber-50" }, { label: "확정", val: stats.confirmed, color: "text-emerald-600", bg: "bg-emerald-50" }, { label: "완료", val: stats.done, color: "text-slate-500", bg: "bg-slate-50" }, { label: "등록 가이드", val: guides.length, color: "text-blue-600", bg: "bg-blue-50" }].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-slate-100`}><div className={`text-2xl font-bold ${s.color}`}>{s.val}</div><div className="text-xs text-slate-400 mt-0.5">{s.label}</div></div>
        ))}
      </div>
      <div className="space-y-3">
        {requests.map((r) => {
          const hasConflict = conflicts[`${r.date}__${r.time}`] > 1 && r.status !== "rejected";
          return (
            <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold">{r.org}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS[r.status].color}`}>{STATUS[r.status].label}</span>
                {hasConflict && <span className="text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> 시간대 중복</span>}
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><UserCheck className="w-3.5 h-3.5 text-slate-300" /> {r.contact}</span>
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-300" /> {r.date} {r.time}</span>
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-slate-300" /> {r.people}명</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-300" /> {r.course}</span>
              </div>
              {r.note && <p className="text-xs text-slate-400 mt-2.5 bg-slate-50 rounded-lg px-3 py-2">📌 {r.note}</p>}
              {r.guide && <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> 가이드: {r.guide}</p>}
              {r.status === "pending" && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                  <button onClick={() => updateStatus(r.id, "confirmed")} className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 flex items-center justify-center gap-1.5"><Check className="w-4 h-4" /> 수락 & 확정</button>
                  <button onClick={() => updateStatus(r.id, "rejected")} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-500 text-sm font-medium hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center gap-1.5"><X className="w-4 h-4" /> 거절</button>
                </div>
              )}
              {r.status === "confirmed" && !r.guide && <button onClick={() => setView("match")} className="w-full mt-4 pt-4 border-t border-slate-100 text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1.5"><Sparkles className="w-4 h-4" /> 가이드 매칭하러 가기 <ChevronRight className="w-4 h-4" /></button>}
              {r.status === "confirmed" && r.guide && <button onClick={() => updateStatus(r.id, "done")} className="w-full mt-4 pt-4 border-t border-slate-100 text-sm font-medium text-slate-400 hover:text-slate-600">투어 완료 처리</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchView({ requests, guides, updateStatus, showToast }) {
  const [selected, setSelected] = useState(null);
  const toMatch = requests.filter((r) => r.status === "confirmed" && !r.guide);
  if (toMatch.length === 0) return (
    <div className="text-center py-20"><div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4"><Users className="w-7 h-7 text-slate-300" /></div><p className="text-slate-400 text-sm">매칭 대기중인 확정 투어가 없습니다.</p></div>
  );
  const active = selected ? requests.find((r) => r.id === selected) : toMatch[0];
  const candidates = guides.map((g) => { const dateOk = g.available.includes(active.date); const timeOk = !active.time || g.slots.includes(active.time); return { ...g, dateOk, timeOk, fit: dateOk && timeOk }; }).sort((a, b) => (b.fit - a.fit) || (b.dateOk - a.dateOk) || (b.rating - a.rating));
  const best = candidates.find((g) => g.fit);

  return (
    <div>
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {toMatch.map((r) => (
          <button key={r.id} onClick={() => setSelected(r.id)} className={`px-3.5 py-2 rounded-xl text-sm whitespace-nowrap border ${active.id === r.id ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"}`}>{r.org} · {r.date} {r.time}</button>
        ))}
      </div>
      {best && (
        <button onClick={() => { updateStatus(active.id, "confirmed", best.name); showToast(`${best.name} 가이드 자동 배정 완료!`); }}
          className="w-full mb-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4" /> 베스트 가이드 원클릭 배정: {best.name} ({best.major})
        </button>
      )}
      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-blue-500" /> 추천 가이드 <span className="text-xs font-normal text-slate-400">({active.date} {active.time} 기준)</span></h3>
          <div className="space-y-2.5">
            {candidates.map((g) => (
              <div key={g.id} className={`bg-white rounded-2xl border p-4 ${g.fit ? "border-blue-200" : "border-slate-100 opacity-60"}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2"><span className="font-semibold text-sm">{g.name}</span><span className="text-xs text-slate-400">{g.major}</span><ShieldCheck className="w-3.5 h-3.5 text-blue-400" /></div>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400">{g.tours > 0 ? <span className="flex items-center gap-0.5 text-amber-500"><Star className="w-3 h-3 fill-amber-400" /> {g.rating}</span> : <span className="text-blue-400">신규</span>}<span>· 투어 {g.tours}회</span></div>
                    <div className="flex items-center gap-1.5 mt-1.5 text-[11px]"><span className={g.dateOk ? "text-emerald-600" : "text-rose-400"}>{g.dateOk ? "날짜 ✓" : "날짜 ✗"}</span><span className="text-slate-200">|</span><span className={g.timeOk ? "text-emerald-600" : "text-rose-400"}>{g.timeOk ? "시간 ✓" : "시간 ✗"}</span></div>
                    <div className="flex gap-1 mt-2">{g.tags.map((t) => <span key={t} className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">{t}</span>)}</div>
                  </div>
                  <button disabled={!g.fit} onClick={() => { updateStatus(active.id, "confirmed", g.name); showToast(`${g.name} 가이드 배정 완료!`); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${g.fit ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-slate-100 text-slate-300 cursor-not-allowed"}`}>배정</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Copy className="w-4 h-4 text-blue-500" /> 에브리타임 모집글 생성</h3>
          <p className="text-xs text-slate-400 mb-2.5">풀에 맞는 가이드가 없을 때 추가 모집용으로 사용하세요.</p>
          <EtaPost req={active} showToast={showToast} />
        </div>
      </div>
    </div>
  );
}

function EtaPost({ req, showToast }) {
  const pay = Math.max(30000, Math.round(req.people * 1500 / 1000) * 1000);
  const text = `🎓 [모집] 서울대 캠퍼스 투어 가이드 (당일 ${pay.toLocaleString()}원)

안녕하세요! 사설 캠퍼스 투어를 진행할 재학생 가이드를 모집합니다.

📅 일시: ${req.date} ${req.time || "(시간 협의)"}
👥 대상: ${req.org} / ${req.people}명
📍 코스: ${req.course}
💰 페이: ${pay.toLocaleString()}원 (약 2시간)
✅ 자격: 캠퍼스 투어에 자신 있는 재학생 누구나!

관심 있으신 분은 댓글 또는 쪽지 주세요 :)
#캠퍼스투어 #가이드 #꿀알바`;
  const copy = () => { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); showToast("모집글이 복사되었습니다!"); } catch { showToast("복사 실패"); } document.body.removeChild(ta); };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <pre className="text-xs text-slate-600 whitespace-pre-wrap leading-relaxed font-sans bg-slate-50 rounded-xl p-3.5 max-h-72 overflow-y-auto">{text}</pre>
      <button onClick={copy} className="w-full mt-3 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 flex items-center justify-center gap-2"><Copy className="w-4 h-4" /> 모집글 복사하기</button>
      <p className="text-[11px] text-slate-400 mt-2.5 leading-relaxed flex items-start gap-1"><AlertCircle className="w-3 h-3 mt-0.5 shrink-0" /> 에타는 공식 API가 없어 자동 게시는 불가합니다. 복사 후 직접 게시하세요.</p>
    </div>
  );
}
