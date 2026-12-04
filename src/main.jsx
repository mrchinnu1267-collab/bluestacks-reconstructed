import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, AlertCircle, AppWindow, ArrowDownToLine, Check, ChevronRight, CircleHelp, Cpu, Download, FolderOpen, Gamepad2, HardDrive, Layers3, Monitor, Play, Plus, RefreshCw, Search, Settings2, Smartphone, Square, Terminal, Wifi, X } from 'lucide-react';
import './styles.css';

function App() {
  const [status, setStatus] = useState({ ready: false, avds: [], devices: [], message: 'Checking Android SDK…' });
  const [logs, setLogs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const refresh = useCallback(async () => { setBusy(true); try { if (!window.androidDesk?.refresh) { setStatus({ ready: false, avds: [], devices: [], message: 'Browser preview: native Android controls are available in the Windows desktop app.' }); return; } setStatus(await window.androidDesk.refresh()); } catch (e) { setNotice(e.message); } finally { setBusy(false); } }, []);
  useEffect(() => { refresh(); const off = window.androidDesk?.onLog?.(entry => setLogs(prev => [entry, ...prev].slice(0, 30))) || (() => {}); return off; }, [refresh]);
  const action = async (fn, success) => { if (!window.androidDesk) { setNotice('This control is available in the Windows desktop application, not the browser preview.'); return; } try { const result = await fn(); if (success && !result?.canceled) setNotice(success); await refresh(); } catch (e) { setNotice(e.message); } };
  const filteredAvds = status.avds.filter(name => name.toLowerCase().includes(query.toLowerCase()));
  const running = status.devices.filter(d => d.state === 'device').length;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Layers3 size={21}/></div><div><strong>Studio Desk</strong><span>ANDROID CONTROL CENTER</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <button className="nav-item active"><AppWindow size={18}/> Overview <span className="nav-dot"/></button>
      <button className="nav-item" onClick={() => document.getElementById('devices')?.scrollIntoView({behavior:'smooth'})}><Smartphone size={18}/> Devices</button>
      <button className="nav-item" onClick={() => document.getElementById('instances')?.scrollIntoView({behavior:'smooth'})}><Monitor size={18}/> Virtual devices</button>
      <button className="nav-item" onClick={() => setNotice('Game controls are planned for a later milestone.')}><Gamepad2 size={18}/> Game controls <span className="soon">SOON</span></button>
      <div className="nav-label tools-label">TOOLS</div>
      <button className="nav-item" onClick={() => window.androidDesk?.openSdkManager ? window.androidDesk.openSdkManager() : setNotice('SDK tools can be opened from the Windows desktop application.')}><FolderOpen size={18}/> SDK location</button>
      <button className="nav-item" onClick={() => setNotice('Performance profiles are planned for a later milestone.')}><Cpu size={18}/> Performance</button>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><strong>Need a hand?</strong><p>Install Android Studio and an Android Virtual Device to get started.</p><a href="https://developer.android.com/studio" target="_blank" rel="noreferrer">Android setup guide <ChevronRight size={13}/></a></div><div className="profile"><div className="avatar">AS</div><div><strong>Local workspace</strong><span>Windows desktop</span></div><Settings2 size={17}/></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumbs">Workspace <ChevronRight size={14}/> <b>Overview</b></div><div className="top-actions"><div className={`connection ${status.ready?'online':''}`}><span/> {status.ready?'SDK connected':'SDK not detected'}</div><button className="icon-btn" title="Refresh" onClick={refresh}><RefreshCw size={17} className={busy?'spin':''}/></button><div className="avatar small">AS</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow">ANDROID ENVIRONMENT</div><h1>Your device workspace.</h1><p>Launch virtual devices, manage connected phones and install APKs — all from one place.</p></div><button className="primary-btn" onClick={() => document.getElementById('instances')?.scrollIntoView({behavior:'smooth'})}><Plus size={17}/> New virtual device</button></section>
        {notice && <div className="notice"><AlertCircle size={16}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-icon purple"><Smartphone size={19}/></div><span>Connected devices</span><strong>{running}</strong><small>{status.devices.length} detected by ADB</small></div>
          <div className="stat-card"><div className="stat-icon blue"><Monitor size={19}/></div><span>Virtual devices</span><strong>{status.avds.length}</strong><small>Available AVD profiles</small></div>
          <div className="stat-card"><div className="stat-icon green"><HardDrive size={19}/></div><span>SDK status</span><strong className="status-word">{status.ready?'Ready':'Setup needed'}</strong><small>{status.ready?'Android tools detected':'SDK path not found'}</small></div>
          <div className="stat-card"><div className="stat-icon orange"><Wifi size={19}/></div><span>ADB connection</span><strong className="status-word">{running?'Active':'Idle'}</strong><small>Local device bridge</small></div>
        </section>
        {!status.ready && <section className="setup-banner"><div className="setup-symbol"><Download size={22}/></div><div className="setup-copy"><strong>Connect your Android SDK</strong><p>Install Android Studio, then install Android SDK Platform-Tools and Android Emulator. Set <code>ANDROID_SDK_ROOT</code> if your SDK is in a custom folder.</p><a href="https://developer.android.com/studio" target="_blank" rel="noreferrer">Download Android Studio <ChevronRight size={14}/></a></div><button className="secondary-btn" onClick={refresh}>Check again</button></section>}
        <section className="section" id="instances"><div className="section-heading"><div><h2>Virtual devices</h2><p>Your configured Android Virtual Devices</p></div><div className="heading-actions"><div className="search-box"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search devices"/></div><button className="secondary-btn" onClick={()=>window.androidDesk.openSdkManager()}><Settings2 size={15}/> SDK tools</button></div></div>
          <div className="device-list">{filteredAvds.length ? filteredAvds.map((name)=><div className="avd-row" key={name}><div className="phone-icon"><Smartphone size={22}/></div><div className="device-info"><strong>{name}</strong><span>Android Virtual Device · Local profile</span></div><div className="device-state"><i/> Available</div><button className="launch-btn" disabled={!status.ready} onClick={()=>action(()=>window.androidDesk.startEmulator(name),`Starting ${name}…`)}><Play size={14} fill="currentColor"/> Launch</button></div>) : <div className="empty-state"><div className="empty-icon"><Monitor size={25}/></div><strong>{status.ready?'No virtual devices yet':'SDK setup required'}</strong><p>{status.ready?'Create an Android Virtual Device in Android Studio Device Manager.':'Once the SDK is installed, your virtual devices will appear here.'}</p><a href="https://developer.android.com/studio/run/managing-avds" target="_blank" rel="noreferrer">{status.ready?'How to create an AVD':'View setup instructions'} <ChevronRight size={13}/></a></div>}</div>
        </section>
        <section className="section" id="devices"><div className="section-heading"><div><h2>Connected devices</h2><p>Physical and virtual devices available through ADB</p></div><button className="secondary-btn" onClick={refresh}><RefreshCw size={15}/> Refresh devices</button></div>
          <div className="table-wrap"><table><thead><tr><th>DEVICE</th><th>TYPE</th><th>STATUS</th><th>IDENTIFIER</th><th>ACTIONS</th></tr></thead><tbody>{status.devices.length ? status.devices.map(d=><tr key={d.serial}><td><div className="table-device"><Smartphone size={17}/><strong>{d.details.match(/model:([^\s]+)/)?.[1]?.replace(/_/g,' ') || 'Android device'}</strong></div></td><td>{d.serial.startsWith('emulator-')?'Emulator':'USB / Wi-Fi'}</td><td><span className={`pill ${d.state==='device'?'good':'muted'}`}>{d.state}</span></td><td className="mono">{d.serial}</td><td><div className="row-actions"><button title="Install APK" disabled={d.state!=='device'} onClick={()=>action(()=>window.androidDesk.installApk(d.serial),'APK installation completed.')}><ArrowDownToLine size={16}/></button><button title="Capture screenshot" disabled={d.state!=='device'} onClick={()=>action(()=>window.androidDesk.screenshot(d.serial),'Screenshot saved to Pictures/AndroidStudioDesk.')}><Monitor size={16}/></button>{d.serial.startsWith('emulator-')&&<button title="Shut down" onClick={()=>action(()=>window.androidDesk.stopEmulator(d.serial),'Shutdown requested.')}><Square size={15}/></button>}</div></td></tr>) : <tr><td colSpan="5"><div className="table-empty">No ADB devices connected. Start an emulator or connect an Android phone with USB debugging enabled.</div></td></tr>}</tbody></table></div>
        </section>
        <section className="section activity-section"><div className="section-heading"><div><h2>Activity log</h2><p>Recent actions in this session</p></div><button className="text-btn" onClick={()=>setLogs([])}>Clear log</button></div><div className="activity-box">{logs.length ? logs.map((l,i)=><div className="log-row" key={i}><span className="log-time">{l.time}</span><span className={`log-dot ${l.level}`}/><span>{l.message}</span></div>) : <div className="log-empty"><Terminal size={16}/> No activity yet. Device actions will appear here.</div>}</div></section>
        <footer>ANDROID STUDIO DESK <span>Independent community project · Not affiliated with Google or BlueStacks</span><span>v0.1.0 · Early development</span></footer>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
