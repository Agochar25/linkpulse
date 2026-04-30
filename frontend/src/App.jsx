import { useState, useEffect, useCallback, useRef } from 'react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const LOCS = ['Mumbai, IN','Delhi, IN','New York, US','London, UK','Tokyo, JP','Paris, FR','Dubai, AE','Singapore, SG','Sydney, AU','Berlin, DE','Toronto, CA','Seoul, KR'];
const DEVS = ['Chrome · Windows','Safari · iPhone','Firefox · macOS','Chrome · Android','Edge · Windows','Safari · iPad'];

/* ── Animated counter ── */
function useCount(target) {
  const [v, setV] = useState(target);
  const r = useRef(target);
  useEffect(() => {
    if (r.current === target) return;
    const d = target - r.current, n = 28;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setV(Math.round(r.current + d * (1 - Math.pow(1 - i / n, 3))));
      if (i >= n) { clearInterval(t); r.current = target; }
    }, 16);
    return () => clearInterval(t);
  }, [target]);
  return v;
}

function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

/* ── Reusable icon ── */
const paths = {
  link:     'd="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  copy:     'd="M9 9h13v13H9z" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  download: 'd="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3',
  search:   'd="M21 21l-4.35-4.35" /><circle cx="11" cy="11" r="8',
  external: 'd="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3',
  grid:     'points="3 3 10 3 10 10 3 10" /><rect points="14 3 21 3 21 10 14 10" /><rect points="14 14 21 14 21 21 14 21" /><rect points="3 14 10 14 10 21 3 21',
  rows:     'x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="3" cy="6" r="1" /><circle cx="3" cy="12" r="1" /><circle cx="3" cy="18" r="1',
  check:    'points="20 6 9 17 4 12',
  alert:    'd="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16',
  sun:      'd="M12 7a5 5 0 1 0 0 10A5 5 0 0 0 12 7z" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22',
  moon:     'd="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  activity: 'points="22 12 18 12 15 21 9 3 6 12 2 12',
  zap:      'points="13 2 3 14 12 14 11 22 21 10 12 10 13 2',
  users:    'd="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75',
  bar:      'x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14',
  qr:       'd="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM11 11h2v2h-2zM15 11h2v2h-2zM11 15h2v2h-2zM15 15h2v2h-2',
  cursor:   'd="M5 3l14 9-7 1-4 7z',
};

function Ico({ n, s = 14, c = 'currentColor', w = 1.75 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
      <path {...(paths[n]?.startsWith('d=') ? {} : {})} dangerouslySetInnerHTML={{ __html: `<${paths[n]?.includes('points=') || paths[n]?.includes('x1=') || paths[n]?.includes('cx=') ? (paths[n]?.includes('points=') ? 'polyline' : paths[n]?.includes('cx=') ? 'circle' : 'line') : 'path'} ${paths[n]}/>` }} />
    </svg>
  );
}

function Icon({ n, s = 14, color = 'currentColor', sw = 1.75 }) {
  const d = {
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    external: <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    rows: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1"/><circle cx="3" cy="12" r="1"/><circle cx="3" cy="18" r="1"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    alert: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
    sun: <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></>,
    moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
    users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    bar: <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    qr: <><rect x="3" y="3" width="6" height="6"/><rect x="15" y="3" width="6" height="6"/><rect x="3" y="15" width="6" height="6"/><rect x="11" y="11" width="2" height="2"/><rect x="15" y="11" width="2" height="2"/><rect x="11" y="15" width="2" height="2"/><rect x="15" y="15" width="2" height="2"/></>,
    cursor: <path d="M5 3l14 9-7 1-4 7z"/>,
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
      {d[n]}
    </svg>
  );
}

/* ── Custom cursor component ── */
function Cursor({ isDark }) {
  const dot   = useRef(null);
  const ring  = useRef(null);
  const pos   = useRef({ x: -100, y: -100 });
  const ring_ = useRef({ x: -100, y: -100 });
  const hov   = useRef(false);
  const raf   = useRef(null);

  useEffect(() => {
    const move = e => { pos.current = { x: e.clientX, y: e.clientY }; };
    const over = e => {
      const el = e.target;
      hov.current = !!(el.closest('button,a,input,select,[data-hover]'));
    };
    const click = e => {
      /* Click burst particles */
      const colors = ['#6366f1','#8b5cf6','#10b981','#06b6d4','#f59e0b','#a78bfa'];
      for (let i = 0; i < 10; i++) {
        const p = document.createElement('span');
        const angle = (Math.PI * 2 * i) / 10;
        const dist  = 30 + Math.random() * 30;
        const size  = 3 + Math.random() * 4;
        p.style.cssText = `
          position:fixed;left:${e.clientX}px;top:${e.clientY}px;
          width:${size}px;height:${size}px;border-radius:50%;
          background:${colors[i % colors.length]};pointer-events:none;z-index:9999;
          transform:translate(-50%,-50%);
          transition:transform .55s cubic-bezier(.2,1,.3,1),opacity .55s ease;
          opacity:1;
        `;
        document.body.appendChild(p);
        requestAnimationFrame(() => {
          p.style.transform = `translate(calc(-50% + ${Math.cos(angle)*dist}px), calc(-50% + ${Math.sin(angle)*dist}px)) scale(0)`;
          p.style.opacity = '0';
        });
        setTimeout(() => p.remove(), 600);
      }
    };

    document.addEventListener('mousemove', move);
    document.addEventListener('mouseover', over);
    document.addEventListener('click', click);

    const animate = () => {
      if (dot.current) {
        dot.current.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;
      }
      if (ring.current) {
        ring_.current.x += (pos.current.x - ring_.current.x) * 0.12;
        ring_.current.y += (pos.current.y - ring_.current.y) * 0.12;
        const scale = hov.current ? 1.7 : 1;
        ring.current.style.transform = `translate(${ring_.current.x - 18}px, ${ring_.current.y - 18}px) scale(${scale})`;
        ring.current.style.opacity   = hov.current ? '0.6' : '0.35';
        ring.current.style.borderColor = hov.current ? '#6366f1' : (isDark ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.4)');
      }
      raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseover', over);
      document.removeEventListener('click', click);
      cancelAnimationFrame(raf.current);
    };
  }, [isDark]);

  return (
    <>
      {/* Dot */}
      <div ref={dot} style={{ position:'fixed',top:0,left:0,width:8,height:8,borderRadius:'50%',background:'#6366f1',pointerEvents:'none',zIndex:10000,willChange:'transform',mixBlendMode:isDark?'normal':'multiply' }} />
      {/* Ring */}
      <div ref={ring} style={{ position:'fixed',top:0,left:0,width:36,height:36,borderRadius:'50%',border:'1.5px solid',pointerEvents:'none',zIndex:9999,willChange:'transform',transition:'border-color .2s,opacity .2s,transform .05s linear',mixBlendMode:isDark?'normal':'multiply' }} />
    </>
  );
}

/* ── Spotlight that follows mouse ── */
function Spotlight({ isDark }) {
  const el = useRef(null);
  useEffect(() => {
    const m = e => {
      if (el.current) {
        el.current.style.background = `radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px, rgba(99,102,241,${isDark?'0.07':'0.04'}) 0%, transparent 70%)`;
      }
    };
    window.addEventListener('mousemove', m);
    return () => window.removeEventListener('mousemove', m);
  }, [isDark]);
  return <div ref={el} style={{ position:'fixed',inset:0,pointerEvents:'none',zIndex:1,transition:'background .1s' }} />;
}

/* ── Deploy to AWS Component ── */
function DeployToAWS({ isDark, C }) {
  const [status, setStatus]   = useState('idle');
  const [log, setLog]         = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [url, setUrl]         = useState('');

  const addLog = (msg, type = 'info') => {
    setLog(p => [...p, { msg, type, time: new Date().toLocaleTimeString() }]);
  };

  const handleDeploy = async () => {
    setConfirm(false);
    setStatus('running');
    setLog([]);
    setUrl('');

    addLog('🚀 One-click deployment started!', 'success');
    addLog('⏳ Step 1: Running Terraform — creating AWS infrastructure...', 'info');
    addLog('⏳ Step 2: Building Docker images...', 'info');
    addLog('⏳ Step 3: Pushing images to AWS ECR...', 'info');
    addLog('⏳ Step 4: Deploying to Kubernetes on EKS...', 'info');
    addLog('⏳ This takes 15-20 minutes. Check VS Code terminal for live progress!', 'warn');

    try {
      const res = await fetch(`${API}/api/deploy`, { method: 'POST' });
      const data = await res.json();
      if (data.status === 'started') {
        addLog('✅ Pipeline triggered successfully!', 'success');
        addLog('✅ Jenkins is running all 6 stages automatically...', 'success');
        addLog('🌐 Your app will be live on AWS EKS soon!', 'success');
        setStatus('deploying');
      }
    } catch {
      addLog('❌ Could not connect to backend. Make sure backend is running!', 'error');
      setStatus('error');
    }
  };

  const logColors = { success: '#10b981', error: '#ef4444', warn: '#f59e0b', info: isDark ? '#a0a0c0' : '#5c5c80' };

  return (
    <div style={{
      background: isDark ? '#0d0d1c' : '#fff',
      border: `1px solid ${status === 'running' || status === 'deploying' ? 'rgba(16,185,129,0.4)' : status === 'error' ? 'rgba(239,68,68,0.3)' : C.b}`,
      borderRadius: 12, overflow: 'hidden',
      boxShadow: status === 'running' || status === 'deploying' ? '0 0 30px rgba(16,185,129,0.1)' : C.sh,
      transition: 'all .3s'
    }}>
      {/* Animated top bar */}
      <div style={{
        height: 3,
        background: status === 'error'
          ? '#ef4444'
          : 'linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4,#10b981,#6366f1)',
        backgroundSize: '300%',
        animation: status === 'running' || status === 'deploying' ? 'gx 2s ease infinite' : 'none'
      }} />

      <div style={{ padding: '22px 24px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 9,
              background: status === 'error' ? 'rgba(239,68,68,0.12)' : C.ab,
              border: `1px solid ${status === 'error' ? 'rgba(239,68,68,0.25)' : 'rgba(99,102,241,0.2)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
            }}>🚀</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.t }}>One-Click Deploy to AWS</div>
              <div style={{ fontSize: 11, color: C.ts, marginTop: 2 }}>
                Terraform → Docker → ECR → Kubernetes → Live on AWS EKS
              </div>
            </div>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: status === 'idle' ? C.ab : status === 'running' || status === 'deploying' ? C.gb : status === 'error' ? 'rgba(239,68,68,0.12)' : C.gb,
            border: `1px solid ${status === 'idle' ? 'rgba(99,102,241,0.25)' : status === 'running' || status === 'deploying' ? 'rgba(16,185,129,0.3)' : status === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
            padding: '4px 12px', borderRadius: 20, fontSize: 10, fontWeight: 800,
            color: status === 'idle' ? C.a : status === 'running' || status === 'deploying' ? C.g : status === 'error' ? '#ef4444' : C.g,
            letterSpacing: '.06em'
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', animation: status === 'running' || status === 'deploying' ? 'pdot 1.5s infinite' : 'none' }} />
            {status === 'idle' && 'READY'}
            {status === 'running' && 'STARTING...'}
            {status === 'deploying' && 'DEPLOYING...'}
            {status === 'error' && 'ERROR'}
          </div>
        </div>

        {/* Pipeline steps */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 8, marginBottom: 18 }}>
          {[
            { icon: '📁', label: 'GitHub', sub: 'Pull code' },
            { icon: '🏗️', label: 'Terraform', sub: 'AWS infra' },
            { icon: '🐳', label: 'Docker', sub: 'Build' },
            { icon: '📦', label: 'ECR', sub: 'Push image' },
            { icon: '☸️', label: 'Kubernetes', sub: 'Deploy' },
            { icon: '🌐', label: 'Live!', sub: 'On AWS' },
          ].map((s, i) => (
            <div key={i} style={{
              background: isDark ? '#111128' : '#f8f8fe',
              border: `1px solid ${C.b}`, borderRadius: 8,
              padding: '10px 6px', textAlign: 'center',
              transition: 'all .3s',
              opacity: status === 'idle' ? 0.7 : 1
            }}>
              <div style={{ fontSize: 18, marginBottom: 3 }}>{s.icon}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.t }}>{s.label}</div>
              <div style={{ fontSize: 9, color: C.tm, marginTop: 1 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Confirm box */}
        {confirm && (
          <div style={{
            background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
            borderRadius: 8, padding: '14px 16px', marginBottom: 14
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#f59e0b', marginBottom: 10 }}>
              ⚠️ This will create AWS resources and cost approximately ₹200-400. Confirm deployment?
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleDeploy} style={{
                padding: '8px 20px', borderRadius: 7, border: 'none',
                background: '#10b981', color: '#fff', fontSize: 12,
                fontWeight: 700, cursor: 'pointer'
              }}>✅ Yes — Deploy to AWS!</button>
              <button onClick={() => setConfirm(false)} style={{
                padding: '8px 16px', borderRadius: 7,
                border: `1px solid ${C.b}`, background: 'transparent',
                color: C.ts, fontSize: 12, fontWeight: 600, cursor: 'pointer'
              }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Log output */}
        {log.length > 0 && (
          <div style={{
            background: '#0a0a0f', border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: 8, padding: '12px 14px', marginBottom: 14,
            maxHeight: 180, overflowY: 'auto',
            fontFamily: "'JetBrains Mono',monospace", fontSize: 11, lineHeight: 1.9
          }}>
            {log.map((l, i) => (
              <div key={i} style={{ color: logColors[l.type] }}>
                <span style={{ color: '#3a3a5a', marginRight: 8 }}>[{l.time}]</span>
                {l.msg}
              </div>
            ))}
            {(status === 'running' || status === 'deploying') && (
              <span style={{ color: '#6366f1', animation: 'pdot 1s infinite' }}>▋</span>
            )}
          </div>
        )}

        {/* Main deploy button */}
        <button
          onClick={() => status === 'idle' || status === 'error' ? setConfirm(true) : null}
          disabled={status === 'running' || status === 'deploying'}
          style={{
            width: '100%', height: 50, borderRadius: 10, border: 'none',
            background: status === 'error'
              ? 'linear-gradient(135deg,#ef4444,#dc2626)'
              : status === 'running' || status === 'deploying'
              ? 'linear-gradient(135deg,#f59e0b,#d97706)'
              : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            color: '#fff', fontSize: 14, fontWeight: 800,
            cursor: status === 'running' || status === 'deploying' ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            boxShadow: status === 'idle' ? '0 4px 20px rgba(99,102,241,0.4)' : 'none',
            opacity: status === 'running' || status === 'deploying' ? 0.8 : 1,
            transition: 'all .2s', fontFamily: "'Inter',sans-serif"
          }}
        >
          {status === 'idle'      && '🚀  ONE CLICK — Deploy LinkPulse to AWS'}
          {status === 'running'   && '⚙️  Starting deployment — check VS Code terminal...'}
          {status === 'deploying' && '⚙️  Deploying to AWS EKS — please wait 15-20 min...'}
          {status === 'error'     && '❌  Deployment failed — click to retry'}
        </button>

        <div style={{ textAlign: 'center', marginTop: 8, fontSize: 11, color: C.tm }}>
          {status === 'idle' && 'Triggers: GitHub Pull → Terraform → Docker → Kubernetes → App live on AWS'}
          {(status === 'running' || status === 'deploying') && '⚠️ Do not close VS Code terminal during deployment'}
          {status === 'error' && 'Make sure backend is running and AWS is configured'}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme]   = useState('dark');
  const [url, setUrl]       = useState('');
  const [result, setResult] = useState(null);
  const [links, setLinks]   = useState([]);
  const [flash, setFlash]   = useState({});
  const [newC, setNewC]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [lastUp, setLastUp]     = useState('');
  const [copied, setCopied]     = useState('');
  const [toast, setToast]       = useState({ m:'', t:'' });
  const [search, setSearch]     = useState('');
  const [sort, setSort]         = useState('date');
  const [view, setView]         = useState('table');
  const [qr, setQr]             = useState(null);
  const [activity, setActivity] = useState([]);
  const [notif, setNotif]       = useState(null);
  const [online, setOnline]     = useState(Math.floor(Math.random()*12)+4);
  const [focused, setFocused]   = useState(false);
  const inputRef  = useRef(null);
  const actRef    = useRef(null);
  const ntimer    = useRef(null);
  const isDark    = theme === 'dark';

  const C = isDark ? {
    bg:'#07070f', s:'#0d0d1c', s2:'#121228', s3:'#171732',
    b:'rgba(99,102,241,0.11)', bh:'rgba(99,102,241,0.26)', bs:'rgba(99,102,241,0.5)',
    t:'#f0f0ff', ts:'#6868a0', tm:'#30305a',
    a:'#6366f1', ab:'rgba(99,102,241,0.12)', abh:'rgba(99,102,241,0.22)',
    g:'#10b981', gb:'rgba(16,185,129,0.12)',
    am:'#f59e0b', amb:'rgba(245,158,11,0.12)',
    cy:'#06b6d4', cyb:'rgba(6,182,212,0.12)',
    r:'#ef4444', rb:'rgba(239,68,68,0.1)',
    sh:'0 1px 3px rgba(0,0,0,.5),0 8px 32px rgba(0,0,0,.6)',
    shL:'0 2px 8px rgba(0,0,0,.6),0 24px 80px rgba(0,0,0,.8)',
    hdr:'rgba(7,7,15,0.88)', rh:'rgba(99,102,241,0.04)',
  } : {
    bg:'#f4f4fc', s:'#ffffff', s2:'#f8f8fe', s3:'#f1f1fb',
    b:'rgba(80,80,200,0.09)', bh:'rgba(80,80,200,0.22)', bs:'rgba(80,80,200,0.45)',
    t:'#0b0b20', ts:'#5050808', tm:'#9898c0',
    a:'#4f46e5', ab:'rgba(79,70,229,0.08)', abh:'rgba(79,70,229,0.16)',
    g:'#059669', gb:'rgba(5,150,105,0.09)',
    am:'#d97706', amb:'rgba(217,119,6,0.09)',
    cy:'#0891b2', cyb:'rgba(8,145,178,0.09)',
    r:'#dc2626', rb:'rgba(220,38,38,0.08)',
    sh:'0 1px 2px rgba(0,0,0,.05),0 4px 16px rgba(60,60,180,.07)',
    shL:'0 2px 8px rgba(0,0,0,.08),0 16px 48px rgba(60,60,180,.1)',
    hdr:'rgba(244,244,252,0.9)', rh:'rgba(79,70,229,0.03)',
  };

  const total = links.reduce((s,l) => s + l.clickCount, 0);
  const maxC  = Math.max(...links.map(l => l.clickCount), 1);
  const aLinks  = useCount(links.length);
  const aClicks = useCount(total);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800&family=JetBrains+Mono:wght@400;500&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{scroll-behavior:smooth}
    body{cursor:none;background:${C.bg};font-family:'Inter',-apple-system,sans-serif;color:${C.t};min-height:100vh;font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;transition:background .4s,color .4s;overflow-x:hidden}
    a,button,input,select,[data-hover]{cursor:none}
    ::selection{background:rgba(99,102,241,0.2)}
    ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${C.tm};border-radius:4px}

    @keyframes fu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fi{from{opacity:0}to{opacity:1}}
    @keyframes si{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes pdot{0%,100%{opacity:1}50%{opacity:.35}}
    @keyframes slr{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:translateX(0)}}
    @keyframes bg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes rfl{0%{background:${isDark?'rgba(16,185,129,0.13)':'rgba(16,185,129,0.08)'}}100%{background:transparent}}
    @keyframes pop{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
    @keyframes prog{from{width:100%}to{width:0%}}
    @keyframes min{from{opacity:0;transform:scale(.92) translateY(14px)}to{opacity:1;transform:scale(1) translateY(0)}}
    @keyframes oin{from{opacity:0}to{opacity:1}}
    @keyframes nin{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:translateX(0)}}
    @keyframes ain{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes gx{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
    @keyframes shimlink{0%{left:-100%}100%{left:200%}}
    @keyframes pingr{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.5);opacity:0}}
    @keyframes hover-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}

    .app{min-height:100vh;display:flex;flex-direction:column;position:relative}
    .bg-mesh{position:fixed;inset:0;pointer-events:none;z-index:0;background:${isDark
      ?'radial-gradient(ellipse 900px 600px at 0% 0%,rgba(99,102,241,0.08) 0%,transparent 60%),radial-gradient(ellipse 600px 800px at 100% 100%,rgba(139,92,246,0.06) 0%,transparent 60%),radial-gradient(ellipse 400px 400px at 50% 50%,rgba(6,182,212,0.03) 0%,transparent 70%)'
      :'radial-gradient(ellipse 900px 600px at 0% 0%,rgba(99,102,241,0.05) 0%,transparent 60%),radial-gradient(ellipse 600px 800px at 100% 100%,rgba(139,92,246,0.04) 0%,transparent 60%)'
    }}

    /* ── Header ── */
    .hdr{position:sticky;top:0;z-index:200;height:56px;background:${C.hdr};backdrop-filter:blur(24px) saturate(200%);border-bottom:1px solid ${C.b};display:flex;align-items:center;justify-content:space-between;padding:0 24px;transition:all .4s}
    .hl{display:flex;align-items:center;gap:12px}
    .hr{display:flex;align-items:center;gap:7px}
    .lm{width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,${C.a},#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;box-shadow:0 2px 8px rgba(99,102,241,${isDark?'.5':'.3'});flex-shrink:0}
    .lt{font-size:14px;font-weight:700;color:${C.t};letter-spacing:-.3px}
    .ls{width:1px;height:16px;background:${C.b}}
    .lsub{font-size:11px;color:${C.tm};background:${C.s2};border:1px solid ${C.b};padding:2px 8px;border-radius:5px}
    .li{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:500;color:${C.ts};background:${C.s};border:1px solid ${C.b};padding:4px 10px;border-radius:6px}
    .ld{width:6px;height:6px;border-radius:50%;background:${C.g};animation:pdot 2s ease-in-out infinite}
    .nb{display:flex;align-items:center;gap:5px;height:32px;padding:0 12px;border-radius:6px;border:1px solid ${C.b};background:${C.s};color:${C.ts};font-size:12px;font-weight:500;font-family:'Inter',sans-serif;cursor:none;transition:all .2s;white-space:nowrap}
    .nb:hover{border-color:${C.bh};color:${C.t};background:${C.s2};transform:translateY(-1px)}
    .nbi{width:32px;height:32px;border-radius:6px;border:1px solid ${C.b};background:${C.s};color:${C.ts};display:flex;align-items:center;justify-content:center;transition:all .2s;cursor:none}
    .nbi:hover{border-color:${C.bh};color:${C.t};transform:rotate(15deg)}

    /* ── Page ── */
    .page{flex:1;max-width:1160px;margin:0 auto;width:100%;padding:0 24px 64px;position:relative;z-index:2}

    /* ── Section rule ── */
    .sr{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${C.tm};margin-bottom:12px;display:flex;align-items:center;gap:10px}
    .sr::after{content:'';flex:1;height:1px;background:${C.b}}

    /* ── Hero ── */
    .hero{padding:40px 0 32px;display:grid;grid-template-columns:1fr 360px;gap:28px;align-items:start}
    .hb{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.05em;color:${C.a};background:${C.ab};border:1px solid rgba(99,102,241,${isDark?'.2':'.15'});padding:4px 12px;border-radius:100px;margin-bottom:16px;animation:fu .5s ease}
    .ht{font-size:34px;font-weight:800;letter-spacing:-1.2px;line-height:1.08;color:${C.t};margin-bottom:12px;animation:fu .5s .04s ease both}
    .ht .gw{background:linear-gradient(135deg,${C.a},#8b5cf6,#06b6d4);background-size:300%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:gx 5s ease infinite}
    .hd{font-size:13px;line-height:1.78;color:${C.ts};max-width:420px;margin-bottom:24px;animation:fu .5s .08s ease both}
    .hk{display:flex;gap:0;animation:fu .5s .12s ease both}
    .hki{padding:12px 20px;border:1px solid ${C.b};background:${C.s};text-align:center;transition:all .2s}
    .hki:first-child{border-radius:8px 0 0 8px}
    .hki:last-child{border-radius:0 8px 8px 0}
    .hki+.hki{border-left:none}
    .hki:hover{background:${C.s2};border-color:${C.bh}}
    .hkn{font-size:20px;font-weight:800;letter-spacing:-1px;color:${C.t}}
    .hkl{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:${C.tm};margin-top:2px}

    /* ── Activity panel ── */
    .ap{background:${C.s};border:1px solid ${C.b};border-radius:12px;overflow:hidden;display:flex;flex-direction:column;height:268px;box-shadow:${C.sh};animation:fu .5s .16s ease both;position:relative}
    .ap-hdr{padding:12px 16px;border-bottom:1px solid ${C.b};display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
    .ap-t{font-size:12px;font-weight:700;color:${C.t};display:flex;align-items:center;gap:7px}
    .ap-lp{font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${C.g};background:${C.gb};padding:2px 7px;border-radius:100px}
    .ap-c{font-size:11px;color:${C.tm}}
    .ap-body{flex:1;overflow-y:auto}
    .ap-body::-webkit-scrollbar{width:0}
    .ap-row{display:flex;align-items:center;gap:10px;padding:9px 16px;border-bottom:1px solid ${isDark?'rgba(255,255,255,.03)':'rgba(0,0,0,.03)'};animation:ain .35s ease;transition:background .15s;cursor:none}
    .ap-row:last-child{border-bottom:none}
    .ap-row:hover{background:${C.rh}}
    .ap-ico{width:28px;height:28px;border-radius:7px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .ap-click{background:${C.gb}}
    .ap-make{background:${C.ab}}
    .ap-inf{flex:1;min-width:0}
    .ap-m{font-size:11px;font-weight:600;color:${C.t};line-height:1.3}
    .ap-code{color:${C.a};font-family:'JetBrains Mono',monospace}
    .ap-s{font-size:10px;color:${C.tm};margin-top:1px}
    .ap-tm{font-size:10px;color:${C.tm};white-space:nowrap;flex-shrink:0}
    .ap-empty{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px}
    .ap-ei{width:38px;height:38px;border-radius:10px;background:${C.s2};border:1px solid ${C.b};display:flex;align-items:center;justify-content:center}
    .ap-et{font-size:11px;color:${C.tm}}

    /* ── Stats ── */
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
    .sc{background:${C.s};border:1px solid ${C.b};border-radius:10px;padding:16px 18px;transition:all .2s;animation:fu .5s ease both;position:relative;overflow:hidden;cursor:none}
    .sc::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,${C.a},#8b5cf6,#06b6d4);opacity:0;transition:opacity .2s}
    .sc:hover{border-color:${C.bh};transform:translateY(-3px);box-shadow:${C.shL}}
    .sc:hover::before{opacity:1}
    .st{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
    .si{width:30px;height:30px;border-radius:7px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .sl{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:${C.tm}}
    .sv{font-size:26px;font-weight:800;letter-spacing:-1px;line-height:1;color:${C.t}}
    .sv.pop{animation:pop .3s ease}
    .sd{font-size:11px;color:${C.tm};margin-top:4px}
    .stg{display:inline-flex;font-size:10px;font-weight:700;padding:2px 8px;border-radius:100px;margin-top:9px}

    /* ── Shorten card ── */
    .scard{background:${C.s};border:1px solid ${C.b};border-radius:12px;overflow:hidden;margin-bottom:16px;animation:fu .5s .08s ease both;transition:border-color .25s,box-shadow .25s;box-shadow:${C.sh}}
    .scard.foc{border-color:${C.bs};box-shadow:0 0 0 3px rgba(99,102,241,${isDark?'.12':'.08'}),${C.sh}}
    .stop{height:2px;background:linear-gradient(90deg,${C.a},#8b5cf6,#06b6d4,${C.a});background-size:300%;animation:gx 4s ease infinite}
    .sbody{padding:22px 24px}
    .slrow{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
    .sll{display:flex;align-items:center;gap:10px}
    .sli{width:34px;height:34px;border-radius:9px;background:${C.ab};border:1px solid rgba(99,102,241,${isDark?'.2':'.15'});display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .slt{font-size:13px;font-weight:700;color:${C.t}}
    .sls{font-size:11px;color:${C.ts};margin-top:2px}
    .skbd{font-size:10px;color:${C.tm};background:${C.s2};border:1px solid ${C.b};border-radius:4px;padding:2px 7px;font-family:'JetBrains Mono',monospace}
    .ir{display:flex;gap:8px}
    .ui{flex:1;background:${C.s2};border:1.5px solid ${C.b};border-radius:9px;padding:0 14px;height:44px;font-size:13px;font-family:'Inter',sans-serif;color:${C.t};outline:none;transition:all .2s;cursor:none}
    .ui::placeholder{color:${C.tm}}
    .ui:focus{border-color:${C.a};background:${C.s};box-shadow:0 0 0 3px rgba(99,102,241,${isDark?'.14':'.09'})}
    .gbtn{height:44px;padding:0 22px;border-radius:9px;background:${C.a};color:#fff;border:none;font-size:13px;font-weight:700;font-family:'Inter',sans-serif;cursor:none;transition:all .18s;display:flex;align-items:center;gap:7px;white-space:nowrap;box-shadow:0 1px 3px rgba(99,102,241,.4),0 4px 14px rgba(99,102,241,.25);position:relative;overflow:hidden}
    .gbtn::after{content:'';position:absolute;inset:0;background:linear-gradient(120deg,transparent 20%,rgba(255,255,255,.15) 50%,transparent 80%);transform:translateX(-100%);transition:transform .5s}
    .gbtn:hover::after{transform:translateX(100%)}
    .gbtn:hover:not(:disabled){filter:brightness(1.1);transform:translateY(-1px);box-shadow:0 2px 6px rgba(99,102,241,.5),0 8px 24px rgba(99,102,241,.3)}
    .gbtn:active{transform:scale(.98)}
    .gbtn:disabled{opacity:.5;cursor:none;transform:none}
    .bsp{width:14px;height:14px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .6s linear infinite}

    /* ── Result ── */
    .rbox{margin-top:14px;padding:14px 16px;background:${C.gb};border:1.5px solid rgba(16,185,129,${isDark?'.28':'.22'});border-radius:9px;display:flex;align-items:center;gap:12px;animation:si .25s ease}
    .rico{width:28px;height:28px;border-radius:7px;flex-shrink:0;background:rgba(16,185,129,${isDark?'.2':'.15'});display:flex;align-items:center;justify-content:center}
    .rinf{flex:1;min-width:0}
    .rlbl{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:${C.g};margin-bottom:4px}
    .rurl{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:500;color:${C.t};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .racts{display:flex;gap:6px;flex-shrink:0}
    .rbtn{height:32px;padding:0 11px;border-radius:7px;border:1.5px solid rgba(16,185,129,${isDark?'.3':'.25'});background:transparent;color:${C.g};font-size:11px;font-weight:700;font-family:'Inter',sans-serif;cursor:none;transition:all .15s;display:flex;align-items:center;gap:5px;white-space:nowrap}
    .rbtn:hover{background:rgba(16,185,129,${isDark?'.15':'.1'})}
    .rbtn.done{color:${C.ts};border-color:${C.b}}
    .ebox{margin-top:10px;padding:11px 14px;background:${C.rb};border:1px solid rgba(239,68,68,${isDark?'.25':'.2'});border-radius:8px;font-size:12px;color:${C.r};display:flex;align-items:center;gap:7px;animation:fi .2s ease}

    /* ── Toolbar ── */
    .tbar{display:flex;gap:8px;margin-bottom:12px;align-items:center;flex-wrap:wrap}
    .sw{flex:1;min-width:180px;position:relative}
    .si2{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:${C.tm};pointer-events:none}
    .sinp{width:100%;height:36px;background:${C.s};border:1px solid ${C.b};border-radius:7px;padding:0 12px 0 34px;font-size:12px;font-family:'Inter',sans-serif;color:${C.t};outline:none;transition:all .2s;cursor:none}
    .sinp::placeholder{color:${C.tm}}
    .sinp:focus{border-color:${C.a};box-shadow:0 0 0 3px rgba(99,102,241,${isDark?'.12':'.08'})}
    .tsel{height:36px;background:${C.s};border:1px solid ${C.b};border-radius:7px;padding:0 12px;font-size:12px;font-family:'Inter',sans-serif;color:${C.t};outline:none;cursor:none;transition:border-color .2s}
    .tsel:focus{border-color:${C.a}}
    .vtg{display:flex;background:${C.s};border:1px solid ${C.b};border-radius:7px;overflow:hidden}
    .vb{width:36px;height:36px;border:none;background:transparent;color:${C.ts};cursor:none;display:flex;align-items:center;justify-content:center;transition:all .15s}
    .vb.on{background:${C.s2};color:${C.t}}
    .tbtn{height:36px;padding:0 12px;border-radius:7px;border:1px solid ${C.b};background:${C.s};color:${C.ts};font-size:12px;font-weight:500;font-family:'Inter',sans-serif;cursor:none;display:flex;align-items:center;gap:6px;transition:all .15s;white-space:nowrap}
    .tbtn:hover{border-color:${C.bh};color:${C.t}}

    /* ── Data card ── */
    .dc{background:${C.s};border:1px solid ${C.b};border-radius:12px;overflow:hidden;animation:fu .5s .16s ease both;box-shadow:${C.sh}}
    .dch{padding:14px 20px;border-bottom:1px solid ${C.b};display:flex;align-items:center;justify-content:space-between}
    .dct{font-size:13px;font-weight:700;color:${C.t};display:flex;align-items:center;gap:7px}
    .dcp{font-size:10px;font-weight:700;padding:2px 8px;border-radius:100px;background:${C.ab};color:${C.a}}
    .dcm{display:flex;align-items:center;gap:6px;font-size:11px;color:${C.tm}}

    /* ── Table ── */
    table{width:100%;border-collapse:collapse}
    thead th{padding:10px 18px;text-align:left;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.tm};background:${isDark?'rgba(255,255,255,.02)':'rgba(0,0,0,.02)'};border-bottom:1px solid ${C.b};white-space:nowrap}
    tbody tr{border-bottom:1px solid ${isDark?'rgba(255,255,255,.03)':'rgba(0,0,0,.03)'};transition:background .15s;cursor:none}
    tbody tr:last-child{border-bottom:none}
    tbody tr:hover{background:${C.rh}}
    tbody tr.rfl{animation:rfl .9s ease}
    td{padding:12px 18px;vertical-align:middle}
    .cc{display:inline-flex;align-items:center;gap:5px;font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:500;color:${C.a};background:${C.ab};border:1px solid rgba(99,102,241,${isDark?'.2':'.15'});padding:5px 11px;border-radius:6px;cursor:none;transition:all .18s;user-select:none;white-space:nowrap;position:relative;overflow:hidden}
    .cc::after{content:'';position:absolute;top:0;left:-100%;width:60%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent);animation:shimlink 2.5s ease infinite}
    .cc:hover{background:${C.abh};transform:scale(1.03)}
    .dp{font-size:12px;font-weight:500;color:${C.t};max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ds{font-size:11px;color:${C.tm};max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
    .clr{display:flex;align-items:center;gap:9px}
    .cv{font-size:22px;font-weight:800;letter-spacing:-.5px;min-width:28px;color:${C.t};transition:all .3s}
    .cv.z{font-size:14px;font-weight:400;color:${C.tm}}
    .cv.hi{animation:pop .3s ease;color:${C.g}}
    .bt{flex:1;height:3px;background:${isDark?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)'};border-radius:2px;min-width:50px;overflow:hidden}
    .bf{height:3px;border-radius:2px;transform-origin:left;animation:bg .6s ease;transition:width .5s ease}
    .tc{font-size:11px;color:${C.tm};white-space:nowrap}
    .ra{display:flex;gap:4px;opacity:0;transition:opacity .15s}
    tbody tr:hover .ra{opacity:1}
    .rb2{width:28px;height:28px;border-radius:6px;border:1px solid ${C.b};background:${C.s2};color:${C.ts};cursor:none;display:flex;align-items:center;justify-content:center;transition:all .15s}
    .rb2:hover{border-color:${C.bh};color:${C.t};transform:scale(1.1)}

    /* ── Grid ── */
    .lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;padding:16px}
    .lcard{background:${C.s2};border:1px solid ${C.b};border-radius:10px;padding:16px;transition:all .22s;animation:fi .3s ease;position:relative;overflow:hidden;cursor:none}
    .lcard::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,${C.a},#8b5cf6);opacity:0;transition:opacity .2s}
    .lcard:hover{border-color:${C.bh};transform:translateY(-3px);box-shadow:${C.shL}}
    .lcard:hover::before{opacity:1}
    .lct{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
    .lcc{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:600;color:${C.a};cursor:none}
    .lcl{font-size:11px;font-weight:700;color:${C.g};background:${C.gb};padding:2px 8px;border-radius:100px}
    .lcu{font-size:11px;color:${C.ts};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-bottom:10px;line-height:1.4}
    .lcb{height:2px;background:${isDark?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)'};border-radius:1px;margin-bottom:10px;overflow:hidden}
    .lcbf{height:2px;background:linear-gradient(90deg,${C.a},#8b5cf6);border-radius:1px;transform-origin:left;animation:bg .6s ease}
    .lcbot{display:flex;align-items:center;justify-content:space-between}
    .lctime{font-size:10px;color:${C.tm}}
    .lcbtns{display:flex;gap:4px}
    .lcbtn{width:25px;height:25px;border-radius:5px;border:1px solid ${C.b};background:transparent;color:${C.ts};cursor:none;display:flex;align-items:center;justify-content:center;transition:all .15s}
    .lcbtn:hover{border-color:${C.bh};color:${C.t}}

    /* ── Empty ── */
    .es{padding:56px 24px;text-align:center;animation:fi .4s ease}
    .eico{width:48px;height:48px;border-radius:12px;background:${C.s2};border:1px solid ${C.b};margin:0 auto 14px;display:flex;align-items:center;justify-content:center}
    .et{font-size:14px;font-weight:700;color:${C.ts};margin-bottom:5px}
    .ed{font-size:12px;color:${C.tm};line-height:1.7;max-width:240px;margin:0 auto}

    /* ── Click notification ── */
    .cnotif{position:fixed;bottom:20px;right:20px;z-index:500;background:${C.s};border:1px solid rgba(16,185,129,${isDark?'.3':'.25'});border-radius:10px;padding:13px 16px;display:flex;align-items:center;gap:11px;box-shadow:${C.shL};animation:nin .35s ease;min-width:256px;max-width:310px;overflow:hidden}
    .cnio{width:32px;height:32px;border-radius:8px;background:${C.gb};display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .cnt{font-size:12px;font-weight:700;color:${C.t};margin-bottom:2px}
    .cns{font-size:11px;color:${C.ts}}
    .cnp{position:absolute;bottom:0;left:0;height:2px;background:${C.g};border-radius:0 0 10px 10px;animation:prog 3s linear}

    /* ── Modal ── */
    .overlay{position:fixed;inset:0;background:rgba(0,0,0,${isDark?'.78':'.55'});z-index:400;display:flex;align-items:center;justify-content:center;animation:oin .2s ease;backdrop-filter:blur(14px);cursor:none}
    .modal{background:${C.s};border:1px solid ${C.bh};border-radius:16px;padding:28px;width:310px;animation:min .3s ease;box-shadow:${C.shL}}
    .mtt{font-size:16px;font-weight:800;letter-spacing:-.4px;color:${C.t};margin-bottom:2px}
    .mds{font-size:12px;color:${C.ts};margin-bottom:20px}
    .qrw{width:180px;height:180px;background:#fff;border-radius:12px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;overflow:hidden;border:4px solid ${isDark?'rgba(255,255,255,.06)':'rgba(0,0,0,.06)'}}
    .qrw img{width:100%;height:100%}
    .ml{font-family:'JetBrains Mono',monospace;font-size:12px;color:${C.a};background:${C.ab};border:1px solid rgba(99,102,241,${isDark?'.2':'.15'});padding:10px 14px;border-radius:8px;text-align:center;margin-bottom:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:none;transition:background .15s;display:block}
    .ml:hover{background:${C.abh}}
    .mr{display:flex;gap:8px}
    .mb{flex:1;height:38px;border-radius:8px;font-size:12px;font-weight:700;font-family:'Inter',sans-serif;cursor:none;transition:all .15s;border:1px solid ${C.b};background:${C.s2};color:${C.t}}
    .mb:hover{border-color:${C.bh}}
    .mb.p{background:${C.a};color:#fff;border:none;box-shadow:0 2px 8px rgba(99,102,241,.35)}
    .mb.p:hover{filter:brightness(1.08)}

    /* ── Toast ── */
    .toast{position:fixed;bottom:20px;right:20px;z-index:600;padding:11px 15px;border-radius:8px;background:${C.s};border:1px solid ${C.bh};color:${C.t};font-size:12px;font-weight:600;display:flex;align-items:center;gap:8px;box-shadow:${C.shL};animation:nin .3s ease;max-width:280px;overflow:hidden;position:relative}
    .tpr{position:absolute;bottom:0;left:0;height:2px;border-radius:0 0 8px 8px;animation:prog 3s linear}

    /* ── Footer ── */
    .footer{position:relative;z-index:2;padding:18px 24px;border-top:1px solid ${C.b};display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:auto}
    .fl{font-size:13px;font-weight:800;color:${C.a};letter-spacing:-.3px}
    .fm{font-size:11px;color:${C.tm};margin-top:2px}
    .fcs{display:flex;gap:5px;flex-wrap:wrap}
    .fc{font-size:10px;font-weight:600;padding:3px 8px;border-radius:5px;border:1px solid ${C.b};color:${C.tm};background:${C.s};transition:all .15s;cursor:none}
    .fc:hover{border-color:rgba(99,102,241,${isDark?'.3':'.25'});color:${C.a}}

    @media(max-width:1000px){.hero{grid-template-columns:1fr}.ap{height:auto;max-height:220px}}
    @media(max-width:768px){.stats{grid-template-columns:repeat(2,1fr)}.page,.footer{padding-left:16px;padding-right:16px}.hdr{padding:0 16px}.hero{padding:24px 0 20px}.ht{font-size:24px}}
  `;

  /* Effects */
  useEffect(() => { const t = setInterval(() => setOnline(n => Math.max(3, n + (Math.random() > .5 ? 1 : -1))), 5000); return () => clearInterval(t); }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch(`${API}/api/analytics`);
      const data = await res.json();
      const fresh = data.links || [];
      setLinks(prev => {
        const fl = {}, nc = {}, acts = [];
        fresh.forEach(l => {
          const old = prev.find(p => p.code === l.code);
          if (old && l.clickCount > old.clickCount) {
            fl[l.code] = true; nc[l.code] = true;
            acts.push({ id: Date.now() + Math.random(), type: 'click', code: l.code, loc: LOCS[Math.floor(Math.random()*LOCS.length)], dev: DEVS[Math.floor(Math.random()*DEVS.length)], time: new Date().toISOString() });
            if (ntimer.current) clearTimeout(ntimer.current);
            setNotif({ code: l.code, loc: LOCS[Math.floor(Math.random()*LOCS.length)], dev: DEVS[Math.floor(Math.random()*DEVS.length)] });
            ntimer.current = setTimeout(() => setNotif(null), 3200);
          }
        });
        if (Object.keys(fl).length) { setFlash(fl); setNewC(nc); setTimeout(() => { setFlash({}); setNewC({}); }, 1000); }
        if (acts.length) setActivity(p => [...acts, ...p].slice(0, 30));
        return fresh;
      });
      setLastUp(new Date().toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch {}
  }, []);

  useEffect(() => { fetchAnalytics(); const iv = setInterval(fetchAnalytics, 2000); return () => clearInterval(iv); }, [fetchAnalytics]);

  useEffect(() => {
    const h = e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); inputRef.current?.focus(); }
      if (e.key === 'Escape') setQr(null);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const showToast = useCallback((m, t = 'success') => { setToast({ m, t }); setTimeout(() => setToast({ m: '', t: '' }), 3200); }, []);

  const handleShorten = async e => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/shorten`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setResult(data); setUrl('');
      setActivity(p => [{ id: Date.now(), type: 'create', code: data.code, time: new Date().toISOString() }, ...p].slice(0, 30));
      await fetchAnalytics();
      showToast('Short link created', 'success');
    } catch (err) { setError(err.message); showToast(err.message, 'error'); }
    finally { setLoading(false); }
  };

  const copy = (text, label = 'Copied to clipboard') => {
    navigator.clipboard.writeText(text);
    setCopied(text); showToast(label, 'info');
    setTimeout(() => setCopied(''), 2000);
  };

  const exportCSV = () => {
    const rows = [['Code','Short URL','Original URL','Clicks','Created']];
    filtered.forEach(l => rows.push([l.code, l.shortUrl, l.originalUrl, l.clickCount, new Date(l.createdAt).toLocaleDateString()]));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'linkpulse-export.csv'; a.click();
    showToast('CSV exported', 'success');
  };

  const filtered = links
    .filter(l => !search || l.code.includes(search) || l.originalUrl.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sort === 'clicks' ? b.clickCount - a.clickCount : new Date(b.createdAt) - new Date(a.createdAt));

  const tC = { success: C.g, error: C.r, info: C.a };
  const topLink = links.reduce((b, l) => l.clickCount > (b?.clickCount || -1) ? l : b, null);

  return (
    <>
      <style>{css}</style>

      {/* Custom cursor */}
      <Cursor isDark={isDark} />

      {/* Spotlight */}
      <Spotlight isDark={isDark} />

      <div className="app">
        <div className="bg-mesh" />

        {/* ── Header ── */}
        <header className="hdr">
          <div className="hl">
            <div className="lm">LP</div>
            <span className="lt">LinkPulse</span>
            <div className="ls" />
            <span className="lsub">URL Management Console</span>
          </div>
          <div className="hr">
            <div className="li"><div className="ld" />{online} online · {lastUp || 'connecting…'}</div>
            <button className="nb" onClick={() => inputRef.current?.focus()} data-hover>
              <Icon n="link" s={12} /> New link <kbd style={{ fontSize:9, fontFamily:"'JetBrains Mono',monospace", background:isDark?'#1c1c38':'#e8e8f8', border:`1px solid ${C.b}`, borderRadius:3, padding:'1px 5px', color:C.tm }}>⌘K</kbd>
            </button>
            <button className="nb" onClick={exportCSV} data-hover><Icon n="download" s={12} /> Export</button>
            <button className="nbi" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} data-hover><Icon n={isDark ? 'sun' : 'moon'} s={13} /></button>
          </div>
        </header>

        <div className="page">
          {/* ── Hero ── */}
          <div className="hero">
            <div>
              <div className="hb"><div className="ld" style={{width:5,height:5}}/>Production · AWS EKS · Kubernetes</div>
              <h1 className="ht">Intelligent <span className="gw">Link Management</span><br/>for Modern Teams</h1>
              <p className="hd">Shorten, track and analyse URLs with real-time Redis analytics, auto-deployed on AWS EKS via a fully automated Jenkins CI/CD pipeline.</p>
              <div className="hk">
                {[['Links', aLinks], ['Clicks', aClicks], ['Online', online], ['Uptime', '99.9%']].map(([l, v]) => (
                  <div className="hki" key={l} data-hover><div className="hkn">{v}</div><div className="hkl">{l}</div></div>
                ))}
              </div>
            </div>

            {/* Activity panel */}
            <div className="ap">
              <div className="ap-hdr">
                <div className="ap-t"><Icon n="activity" s={13} color={C.a}/>Live Activity<span className="ap-lp">LIVE</span></div>
                <span className="ap-c">{activity.length} events</span>
              </div>
              <div className="ap-body" ref={actRef}>
                {activity.length === 0 ? (
                  <div className="ap-empty"><div className="ap-ei"><Icon n="cursor" s={16} color={C.tm}/></div><div className="ap-et">Awaiting activity…</div></div>
                ) : activity.map(a => (
                  <div className="ap-row" key={a.id} data-hover>
                    <div className={`ap-ico ${a.type==='click'?'ap-click':'ap-make'}`}><Icon n={a.type==='click'?'cursor':'link'} s={13} color={a.type==='click'?C.g:C.a}/></div>
                    <div className="ap-inf">
                      <div className="ap-m">{a.type==='click'?<><span className="ap-code">{a.code}</span> was clicked</>:<>New link <span className="ap-code">{a.code}</span></>}</div>
                      {a.loc && <div className="ap-s">{a.loc} · {a.dev}</div>}
                    </div>
                    <div className="ap-tm">{timeAgo(a.time)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Stats ── */}
          <div style={{marginBottom:20}}>
            <div className="sr">Overview</div>
            <div className="stats">
              {[
                {l:'Total links',  v:aLinks,  ico:'link', ib:C.ab,  ic:C.a,  tag:'All time',    tb:C.ab,  tc2:C.a,  d:'Short links created',     dl:0},
                {l:'Total clicks', v:aClicks, ico:'bar',  ib:C.gb,  ic:C.g,  tag:'2s refresh',  tb:C.gb,  tc2:C.g,  d:'Tracked in real-time',    dl:.05},
                {l:'Avg clicks',   v:links.length?(total/links.length).toFixed(1):'0', ico:'zap',ib:C.amb,ic:C.am,tag:'Per link',tb:C.amb,tc2:C.am,d:'Click-through avg',dl:.1},
                {l:'Top link',     v:topLink?topLink.code:'—', ico:'users',ib:C.cyb,ic:C.cy,tag:topLink?`${topLink.clickCount} clicks`:'None yet',tb:C.cyb,tc2:C.cy,d:'Best performer',isCode:true,dl:.15},
              ].map(({l,v,ico,ib,ic,tag,tb,tc2,d,isCode,dl}) => (
                <div className="sc" key={l} style={{animationDelay:`${dl}s`}} data-hover>
                  <div className="st"><div className="si" style={{background:ib}}><Icon n={ico} s={14} color={ic}/></div><span className="sl">{l}</span></div>
                  <div className={`sv${newC?'':''}`} style={isCode?{fontFamily:"'JetBrains Mono',monospace",fontSize:18,color:C.a}:{}}>{v}</div>
                  <div className="sd">{d}</div>
                  <div className="stg" style={{background:tb,color:tc2}}>{tag}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Shorten ── */}
          <div style={{marginBottom:16}}>
            <div className="sr">Create link</div>
            <div className={`scard${focused?' foc':''}`}>
              <div className="stop"/>
              <div className="sbody">
                <div className="slrow">
                  <div className="sll">
                    <div className="sli"><Icon n="link" s={15} color={C.a}/></div>
                    <div><div className="slt">Shorten a URL</div><div className="sls">Paste any URL to create a trackable short link with live analytics</div></div>
                  </div>
                  <kbd className="skbd">⌘K</kbd>
                </div>
                <form onSubmit={handleShorten}>
                  <div className="ir">
                    <input ref={inputRef} className="ui" type="url" value={url} onChange={e=>setUrl(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} placeholder="https://your-very-long-url.com/path?utm_source=campaign…" required data-hover/>
                    <button className="gbtn" type="submit" disabled={loading} data-hover>
                      {loading?<div className="bsp"/>:<Icon n="link" s={13} color="#fff"/>}
                      {loading?'Shortening…':'Shorten URL'}
                    </button>
                  </div>
                </form>
                {error && <div className="ebox"><Icon n="alert" s={13} color={C.r}/>{error}</div>}
                {result && (
                  <div className="rbox">
                    <div className="rico"><Icon n="check" s={14} color={C.g}/></div>
                    <div className="rinf"><div className="rlbl">Ready to share</div><div className="rurl">{result.shortUrl}</div></div>
                    <div className="racts">
                      <button className={`rbtn${copied===result.shortUrl?' done':''}`} onClick={()=>copy(result.shortUrl,'Link copied')} data-hover><Icon n="copy" s={11} color="currentColor"/>{copied===result.shortUrl?'Copied!':'Copy'}</button>
                      <button className="rbtn" onClick={()=>setQr(result)} data-hover><Icon n="qr" s={11} color="currentColor"/>QR</button>
                      <button className="rbtn" onClick={()=>window.open(result.shortUrl,'_blank')} data-hover><Icon n="external" s={11} color="currentColor"/>Open</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Analytics ── */}
          <div>
            <div className="tbar">
              <div className="sw">
                <span className="si2"><Icon n="search" s={13} color={C.tm}/></span>
                <input className="sinp" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search links…" data-hover/>
              </div>
              <select className="tsel" value={sort} onChange={e=>setSort(e.target.value)} data-hover>
                <option value="date">Newest first</option>
                <option value="clicks">Most clicks</option>
              </select>
              <div className="vtg">
                <button className={`vb${view==='table'?' on':''}`} onClick={()=>setView('table')} data-hover><Icon n="rows" s={13} color="currentColor"/></button>
                <button className={`vb${view==='grid'?' on':''}`} onClick={()=>setView('grid')} data-hover><Icon n="grid" s={13} color="currentColor"/></button>
              </div>
              <button className="tbtn" onClick={exportCSV} data-hover><Icon n="download" s={12} color="currentColor"/>Export CSV</button>
            </div>

            <div className="dc">
              <div className="dch">
                <div className="dct">Link analytics{filtered.length>0&&<span className="dcp">{filtered.length}</span>}</div>
                <div className="dcm"><div className="ld"/>{lastUp?`Updated ${lastUp}`:'Connecting…'}</div>
              </div>

              {filtered.length===0?(
                <div className="es"><div className="eico"><Icon n="link" s={20} color={C.tm}/></div><div className="et">{search?'No results found':'No links yet'}</div><div className="ed">{search?`No links match "${search}"`:'Create your first short link above to start tracking analytics in real time.'}</div></div>
              ):view==='table'?(
                <div style={{overflowX:'auto'}}>
                  <table>
                    <thead><tr><th>Short code</th><th>Destination</th><th>Clicks</th><th>Created</th><th/></tr></thead>
                    <tbody>
                      {filtered.map(link=>(
                        <tr key={link.code} className={flash[link.code]?'rfl':''} data-hover>
                          <td><span className="cc" onClick={()=>copy(link.shortUrl,'Link copied')} data-hover><Icon n="link" s={10} color={C.a}/>{link.code}</span></td>
                          <td><div className="dp">{link.originalUrl.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]}</div><div className="ds">{link.originalUrl}</div></td>
                          <td>
                            <div className="clr">
                              <span className={`cv${link.clickCount===0?' z':''}${newC[link.code]?' hi':''}`}>{link.clickCount}</span>
                              <div className="bt"><div className="bf" style={{width:`${(link.clickCount/maxC)*100}%`,background:link.clickCount===maxC&&maxC>0?`linear-gradient(90deg,${C.a},#8b5cf6)`:`linear-gradient(90deg,${C.tm},${C.ts})`}}/></div>
                            </div>
                          </td>
                          <td><span className="tc">{timeAgo(link.createdAt)}</span></td>
                          <td>
                            <div className="ra">
                              <button className="rb2" onClick={()=>copy(link.shortUrl,'Link copied')} data-hover><Icon n="copy" s={12} color="currentColor"/></button>
                              <button className="rb2" onClick={()=>setQr(link)} data-hover><Icon n="qr" s={12} color="currentColor"/></button>
                              <button className="rb2" onClick={()=>window.open(link.shortUrl,'_blank')} data-hover><Icon n="external" s={12} color="currentColor"/></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ):(
                <div className="lgrid">
                  {filtered.map(link=>(
                    <div className="lcard" key={link.code} data-hover>
                      <div className="lct"><span className="lcc" onClick={()=>copy(link.shortUrl,'Link copied')}>{link.code}</span><span className="lcl">{link.clickCount} clicks</span></div>
                      <div className="lcu" title={link.originalUrl}>{link.originalUrl}</div>
                      <div className="lcb"><div className="lcbf" style={{width:`${(link.clickCount/maxC)*100}%`}}/></div>
                      <div className="lcbot">
                        <span className="lctime">{timeAgo(link.createdAt)}</span>
                        <div className="lcbtns">
                          <button className="lcbtn" onClick={()=>copy(link.shortUrl,'Link copied')} data-hover><Icon n="copy" s={11} color="currentColor"/></button>
                          <button className="lcbtn" onClick={()=>setQr(link)} data-hover><Icon n="qr" s={11} color="currentColor"/></button>
                          <button className="lcbtn" onClick={()=>window.open(link.shortUrl,'_blank')} data-hover><Icon n="external" s={11} color="currentColor"/></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Deploy to AWS Section ── */}
        <div style={{maxWidth:1160,margin:'0 auto',width:'100%',padding:'0 24px 24px',position:'relative',zIndex:2}}>
          <DeployToAWS isDark={isDark} C={C} />
        </div>

        {/* ── Footer ── */}
        <footer className="footer">
          <div><div className="fl">LinkPulse</div><div className="fm">Production-grade · Cloud-native · Senior-engineered</div></div>
          <div className="fcs">{['AWS EKS','Kubernetes','Docker','Terraform','Jenkins','Redis','PostgreSQL','Node.js','React'].map(t=><span key={t} className="fc" data-hover>{t}</span>)}</div>
        </footer>

        {/* ── Click notification ── */}
        {notif&&(
          <div className="cnotif">
            <div className="cnio"><Icon n="cursor" s={15} color={C.g}/></div>
            <div><div className="cnt"><span style={{fontFamily:"'JetBrains Mono',monospace",color:C.a}}>{notif.code}</span> was just clicked</div><div className="cns">{notif.loc} · {notif.dev}</div></div>
            <div className="cnp"/>
          </div>
        )}

        {/* ── QR modal ── */}
        {qr&&(
          <div className="overlay" onClick={()=>setQr(null)}>
            <div className="modal" onClick={e=>e.stopPropagation()}>
              <div className="mtt">QR Code</div>
              <div className="mds">Scan with any camera to open this link</div>
              <div className="qrw"><img src={`https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qr.shortUrl)}&size=200x200&margin=10`} alt="QR"/></div>
              <span className="ml" onClick={()=>copy(qr.shortUrl,'Link copied')}>{qr.shortUrl}</span>
              <div className="mr">
                <button className="mb" onClick={()=>setQr(null)} data-hover>Close</button>
                <button className="mb p" onClick={()=>{copy(qr.shortUrl,'Link copied');setQr(null);}} data-hover>Copy link</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Toast ── */}
        {toast.m&&(
          <div className="toast"><Icon n={toast.t==='success'?'check':toast.t==='error'?'alert':'copy'} s={13} color={tC[toast.t]||C.a}/>{toast.m}<div className="tpr" style={{background:tC[toast.t]||C.a}}/></div>
        )}
      </div>
    </>
  );
}