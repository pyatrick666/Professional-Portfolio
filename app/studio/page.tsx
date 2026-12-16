'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscArrowRight, VscSignOut, VscRefresh, VscShield } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

type HeroSettings = { greeting: string; name: string; roles: string[]; description: string; terminal_text: string; availability_text: string };
const defaultHeroSettings: HeroSettings = {
  greeting: 'Hello, I’m',
  name: 'Pratik Poudel',
  roles: ['Computer Systems Engineering', 'Web & Mobile Development', 'Networking & Technology'],
  description: 'I’m an Information Technology student focused on Computer Systems Engineering, building practical projects across web, mobile and embedded development. I enjoy turning ideas into useful technology while growing my skills in software development and networking.',
  terminal_text: 'building something useful',
  availability_text: 'Open to hire and teamwork',
};
type ProjectRow = { id: string; title: string; slug: string; status: string; summary: string; description: string; repository_url: string | null; demo_url: string | null; featured: boolean };
type MessageStatus = 'new' | 'reviewing' | 'replied' | 'archived';
type MessageRow = { id: string; name: string; email: string; phone: string | null; organization: string | null; opportunity: string | null; message: string; status: MessageStatus; created_at: string };

export default function StudioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState('');
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [heroSettings, setHeroSettings] = useState<HeroSettings>(defaultHeroSettings);
  const [notice, setNotice] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [projectSlug, setProjectSlug] = useState('');
  const [projectSummary, setProjectSummary] = useState('');
  const [projectRepository, setProjectRepository] = useState('');
  const [projectDemo, setProjectDemo] = useState('');
  const [editingProjectId, setEditingProjectId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editRepository, setEditRepository] = useState('');
  const [editDemo, setEditDemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [messageQuery, setMessageQuery] = useState('');
  const [messageFilter, setMessageFilter] = useState('all');

  const loadData = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setNotice('Supabase browser configuration is missing.'); setLoading(false); return; }
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) { router.replace('/studio/login'); return; }
    setEmail(user.email ?? '');
    const { data: membership, error: membershipError } = await supabase.from('admin_members').select('user_id').eq('user_id', user.id).maybeSingle();
    if (membershipError || !membership) { setAuthorized(false); setLoading(false); return; }
    setAuthorized(true);
    const [projectResult, messageResult, heroResult] = await Promise.all([
      supabase.from('projects').select('id,title,slug,status,summary,description,repository_url,demo_url,featured').order('created_at', { ascending: false }).limit(12),
      supabase.from('contact_messages').select('id,name,email,phone,organization,opportunity,message,status,created_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('site_settings').select('value').eq('key', 'homepage_hero').maybeSingle(),
    ]);
    if (projectResult.error || messageResult.error || heroResult.error) setNotice('Some workspace data could not be loaded. Check the database policies and try again.');
    setProjects(projectResult.data ?? []);
    setMessages(messageResult.data ?? []);
    if (heroResult.data?.value) {
      const value = heroResult.data.value as Partial<HeroSettings>;
      setHeroSettings({ ...defaultHeroSettings, ...value, terminal_text: typeof value.terminal_text === 'string' ? value.terminal_text.replace(/\\busefull\\b/gi, 'useful') : defaultHeroSettings.terminal_text, roles: Array.isArray(value.roles) ? value.roles : defaultHeroSettings.roles });
    }
    setLoading(false);
  }, [router]);

  // Initial authenticated data loading is an external async synchronization.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadData(); }, [loadData]);

  const addProject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true); setNotice('');
    const { error } = await supabase.from('projects').insert({ title: projectTitle.trim(), slug: projectSlug.trim(), summary: projectSummary.trim(), description: '', repository_url: projectRepository.trim() || null, demo_url: projectDemo.trim() || null, status: 'draft' });
    setBusy(false);
    if (error) { setNotice(error.message.includes('projects_slug_format') ? 'Use a lowercase URL slug with hyphens only.' : error.message); return; }
    setProjectTitle(''); setProjectSlug(''); setProjectSummary(''); setProjectRepository(''); setProjectDemo(''); setNotice('Draft project created.'); await loadData();
  };

  const beginProjectEdit = (project: ProjectRow) => {
    setEditingProjectId(project.id); setEditTitle(project.title); setEditSlug(project.slug);
    setEditSummary(project.summary); setEditDescription(project.description ?? '');
    setEditRepository(project.repository_url ?? ''); setEditDemo(project.demo_url ?? '');
  };

  const saveProjectEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !editingProjectId) return;
    setBusy(true); setNotice('');
    const { error } = await supabase.from('projects').update({
      title: editTitle.trim(), slug: editSlug.trim(), summary: editSummary.trim(),
      description: editDescription.trim(), repository_url: editRepository.trim() || null,
      demo_url: editDemo.trim() || null,
    }).eq('id', editingProjectId);
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEditingProjectId(''); setNotice('Project details saved.'); await loadData();
  };

  const saveHomepageSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const cleaned = {
      ...heroSettings,
      greeting: heroSettings.greeting.trim(),
      name: heroSettings.name.trim(),
      roles: heroSettings.roles.map(role => role.trim()).filter(Boolean).slice(0, 1),
      description: heroSettings.description.trim(),
      terminal_text: heroSettings.terminal_text.trim().replace(/\\busefull\\b/gi, 'useful'),
      availability_text: heroSettings.availability_text.trim(),
    };
    if (!cleaned.name || !cleaned.description || !cleaned.roles.length) {
      setNotice('Name, introduction and at least one role are required.');
      return;
    }
    setBusy(true); setNotice('');
    const { error } = await supabase.from('site_settings').upsert({
      key: 'homepage_hero', value: cleaned, is_public: true, updated_at: new Date().toISOString(),
    }, { onConflict: 'key' });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setHeroSettings(cleaned);
    setNotice('Homepage content saved. Refresh your public homepage to see the changes.');
  };

  const updateProject = async (id: string, patch: Partial<Pick<ProjectRow, 'status' | 'featured'>>) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('projects').update(patch).eq('id', id);
    setNotice(error ? 'Unable to update this project.' : 'Project updated.');
    if (!error) await loadData();
  };

  const updateMessage = async (id: string, status: MessageStatus) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('contact_messages').update({ status, reviewed_at: status === 'new' ? null : new Date().toISOString() }).eq('id', id);
    setNotice(error ? 'Unable to update this message.' : 'Message status updated.');
    if (!error) await loadData();
  };


  const downloadMessagesCsv = () => {
    const escapeCsv = (value: string) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [['Name','Email','Phone','Organization','Opportunity','Message','Status','Received'], ...messages.map(item => [item.name,item.email,item.phone ?? '',item.organization ?? '',item.opportunity ?? '',item.message,item.status,item.created_at])];
    const csv = rows.map(row => row.map(escapeCsv).join(',')).join('\\r\\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'portfolio-enquiries.csv'; anchor.click();
    URL.revokeObjectURL(url);
  };

  const filteredMessages = messages.filter(item => {
    const matchesStatus = messageFilter === 'all' || item.status === messageFilter;
    const term = messageQuery.trim().toLowerCase();
    const matchesText = !term || [item.name,item.email,item.opportunity ?? '',item.message].some(value => value.toLowerCase().includes(term));
    return matchesStatus && matchesText;
  });

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.replace('/studio/login');
  };

  if (loading) return <main className={styles.studioPage}><p className={styles.loading}>Checking administrator access…</p></main>;
  if (!authorized) return <main className={styles.studioPage}><section className={styles.denied}><VscShield /><h1>Administrator access required</h1><p>This signed-in account is not allowlisted for the portfolio Studio.</p><button onClick={signOut}>Sign out</button><Link href="/">Return to portfolio</Link></section></main>;

  return (
    <main className={styles.studioPage}>
      <header className={styles.studioHeader}><div><h1>Admin portal</h1><p className={styles.subtle}>{email}</p></div><div className={styles.headerActions}><Link href="/" className={styles.siteLink}>View site <VscArrowRight /></Link><button className={styles.refresh} onClick={()=>{setLoading(true);void loadData();}}><VscRefresh /> Refresh</button><button className={styles.logout} onClick={signOut}><VscSignOut /> Sign out</button></div></header>
      <nav className={styles.studioNav} aria-label="Admin sections">
<a href="#homepage">Homepage</a><a href="#projects">Projects</a><a href="#inbox">Messages</a>
      </nav>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      <section className={styles.panel} id="homepage">
        <div className={styles.panelHead}><h2>Homepage content</h2><span>LIVE WEBSITE TEXT</span></div>
        <p className={styles.hint}>These fields control the text in your homepage introduction. Your profile photo, project links and page layout are not changed here.</p>
        <form onSubmit={saveHomepageSettings} className={styles.form}>
          <label>Greeting<input value={heroSettings.greeting} onChange={e=>setHeroSettings(v=>({...v,greeting:e.target.value}))} maxLength={60}/></label>
          <label>Display name<input value={heroSettings.name} onChange={e=>setHeroSettings(v=>({...v,name:e.target.value}))} required maxLength={80}/></label>
          <label>Role / focus <span className={styles.hint}>Displayed as one static line on the homepage.</span><input value={heroSettings.roles[0] ?? ''} onChange={e=>setHeroSettings(v=>({...v,roles:[e.target.value]}))} required maxLength={120}/></label>
          <label>Introduction<textarea value={heroSettings.description} onChange={e=>setHeroSettings(v=>({...v,description:e.target.value}))} required maxLength={700}/></label>
          <label>Terminal text<input value={heroSettings.terminal_text} onChange={e=>setHeroSettings(v=>({...v,terminal_text:e.target.value}))} maxLength={100}/></label>
          <label>Availability message<input value={heroSettings.availability_text} onChange={e=>setHeroSettings(v=>({...v,availability_text:e.target.value}))} maxLength={100}/></label>
          <button disabled={busy}>{busy ? 'Saving homepage…' : 'Save homepage content'} <VscArrowRight /></button>
        </form>
      </section>
      <section className={styles.adminGrid} id="projects">
        <article className={styles.panel}>
          <div className={styles.panelHead}><h2>New project</h2><span>DRAFT</span></div>
          <form onSubmit={addProject} className={styles.form}>
            <label>Project title<input value={projectTitle} onChange={e=>setProjectTitle(e.target.value)} required maxLength={120}/></label>
            <label>URL slug<input value={projectSlug} onChange={e=>setProjectSlug(e.target.value)} onBlur={()=>setProjectSlug(v=>v.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))} required pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label>
            <label>Short summary<textarea value={projectSummary} onChange={e=>setProjectSummary(e.target.value)} required maxLength={500}/></label>
            <label>Repository URL<input type="url" value={projectRepository} onChange={e=>setProjectRepository(e.target.value)} placeholder="https://github.com/username/repository"/></label>
            <label>Live demo URL<input type="url" value={projectDemo} onChange={e=>setProjectDemo(e.target.value)} placeholder="https://your-project.example"/></label>
            <button disabled={busy}>Save draft <VscArrowRight /></button>
          </form>
        </article>
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHead}><h2>Manage projects</h2><span>{projects.length} RECORDS</span></div>
        
        {editingProjectId && <form onSubmit={saveProjectEdit} className={styles.form}>
          <div className={styles.panelHead}><h3>Edit project details</h3><button type="button" onClick={()=>setEditingProjectId('')}>Cancel</button></div>
          <label>Project title<input value={editTitle} onChange={e=>setEditTitle(e.target.value)} required maxLength={120}/></label>
          <label>URL slug<input value={editSlug} onChange={e=>setEditSlug(e.target.value)} required pattern="[a-z0-9]+(-[a-z0-9]+)*"/></label>
          <label>Short summary<textarea value={editSummary} onChange={e=>setEditSummary(e.target.value)} required maxLength={500}/></label>
          <label>Full description<textarea value={editDescription} onChange={e=>setEditDescription(e.target.value)} maxLength={5000}/></label>
          <label>Repository URL<input type="url" value={editRepository} onChange={e=>setEditRepository(e.target.value)}/></label>
          <label>Live demo URL<input type="url" value={editDemo} onChange={e=>setEditDemo(e.target.value)}/></label>
          <button disabled={busy}>Save project changes <VscArrowRight /></button>
        </form>}

        {projects.length===0?<p className={styles.empty}>No project records yet. Create a draft above.</p>:<div className={styles.rows}>{projects.map(project=><div className={styles.manageRow} key={project.id}><div className={styles.manageInfo}><strong>{project.title}</strong><small>/{project.slug} · {project.summary}</small></div><div className={styles.manageActions}><span className={styles.status}>{project.status}</span><button onClick={()=>beginProjectEdit(project)}>Edit</button><button onClick={()=>void updateProject(project.id,{status:project.status==='published'?'draft':'published'})}>{project.status==='published'?'Unpublish':'Publish'}</button><button onClick={()=>void updateProject(project.id,{featured:!project.featured})}>{project.featured?'Unfeature':'Feature'}</button><button onClick={()=>void updateProject(project.id,{status:'archived'})}>Archive</button></div></div>)}</div>}
      </section>

      <section className={styles.panel} id="inbox">
        <div className={styles.panelHead}><h2>Private messages</h2><div className={styles.panelTools}><span>{messages.length} messages</span><button type="button" onClick={downloadMessagesCsv} disabled={!messages.length}>Export CSV</button></div></div>
        <div className={styles.inboxFilters}><input value={messageQuery} onChange={event=>setMessageQuery(event.target.value)} placeholder="Search name, email or message…" aria-label="Search enquiries"/><select value={messageFilter} onChange={event=>setMessageFilter(event.target.value)} aria-label="Filter enquiries"><option value="all">All statuses</option><option value="new">New</option><option value="reviewing">Reviewing</option><option value="replied">Replied</option><option value="archived">Archived</option></select></div>
        {messages.length===0?<p className={styles.empty}>No enquiries received yet.</p>:filteredMessages.length===0?<p className={styles.empty}>No enquiries match this search.</p>:<div className={styles.messageList}>{filteredMessages.map(message=><article className={styles.message} key={message.id}><div className={styles.messageTop}><div><strong>{message.name}</strong><a href={`mailto:${message.email}?subject=${encodeURIComponent('Re: your portfolio enquiry')}`}>{message.email}</a>{message.phone && <small>Phone: {message.phone}</small>}{message.organization && <small>Organization: {message.organization}</small>}</div><span className={styles.status}>{message.status}</span></div><p className={styles.messageMeta}>{message.opportunity ?? 'General enquiry'} · {new Date(message.created_at).toLocaleString()}</p><p className={styles.messageBody}>{message.message}</p><div className={styles.messageActions}><button onClick={()=>void updateMessage(message.id,'new')}>Mark new</button><button onClick={()=>void updateMessage(message.id,'reviewing')}>Mark reviewing</button><button onClick={()=>void updateMessage(message.id,'replied')}>Mark replied</button><button onClick={()=>void updateMessage(message.id,'archived')}>Archive</button></div></article>)}</div>}
      </section>
      <footer className={styles.studioFooter}><span>Private workspace</span><Link href="/">Back to website <VscArrowRight /></Link></footer>
    </main>
  );
}
