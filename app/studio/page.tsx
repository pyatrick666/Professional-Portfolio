'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscArrowRight, VscSignOut, VscRefresh, VscShield } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

type ProjectRow = { id: string; title: string; slug: string; status: string; summary: string; description: string; repository_url: string | null; demo_url: string | null; featured: boolean };
type SkillRow = { id: string; name: string; category: string; status: string; published: boolean };
type MessageStatus = 'new' | 'reviewing' | 'replied' | 'archived';
type MessageRow = { id: string; name: string; email: string; phone: string | null; organization: string | null; opportunity: string | null; message: string; status: MessageStatus; created_at: string };
type MediaRow = { id: string; project_id: string; storage_path: string; media_type: 'image' | 'video' | 'diagram'; alt_text: string };

export default function StudioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState('');
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [skills, setSkills] = useState<SkillRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [mediaProjectId, setMediaProjectId] = useState('');
  const [mediaAlt, setMediaAlt] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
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
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState('Development');
  const [editingSkillId, setEditingSkillId] = useState('');
  const [editSkillName, setEditSkillName] = useState('');
  const [editSkillCategory, setEditSkillCategory] = useState('Development');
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
    const [projectResult, skillResult, messageResult, mediaResult] = await Promise.all([
      supabase.from('projects').select('id,title,slug,status,summary,description,repository_url,demo_url,featured').order('created_at', { ascending: false }).limit(12),
      supabase.from('skills').select('id,name,category,status,published').order('category').order('name').limit(100),
      supabase.from('contact_messages').select('id,name,email,phone,organization,opportunity,message,status,created_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('project_media').select('id,project_id,storage_path,media_type,alt_text').order('created_at', { ascending: false }).limit(100),
    ]);
    if (projectResult.error || skillResult.error || messageResult.error || mediaResult.error) setNotice('Some workspace data could not be loaded. Check the database policies and try again.');
    setProjects(projectResult.data ?? []);
    setSkills(skillResult.data ?? []);
    setMessages(messageResult.data ?? []);
    setMedia(mediaResult.data ?? []);
    if (projectResult.data?.[0]) setMediaProjectId(current => current || projectResult.data[0].id);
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

  const addSkill = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusy(true); setNotice('');
    const { error } = await supabase.from('skills').insert({ name: skillName.trim(), category: skillCategory, status: 'developing', description: '', published: false });
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setSkillName(''); setNotice('Skill added as an unpublished draft.'); await loadData();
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

  const updateProject = async (id: string, patch: Partial<Pick<ProjectRow, 'status' | 'featured'>>) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('projects').update(patch).eq('id', id);
    setNotice(error ? 'Unable to update this project.' : 'Project updated.');
    if (!error) await loadData();
  };

  const beginSkillEdit = (skill: SkillRow) => {
    setEditingSkillId(skill.id);
    setEditSkillName(skill.name);
    setEditSkillCategory(skill.category);
  };

  const saveSkillEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !editingSkillId) return;
    setBusy(true); setNotice('');
    const { error } = await supabase.from('skills').update({
      name: editSkillName.trim(), category: editSkillCategory,
    }).eq('id', editingSkillId);
    setBusy(false);
    if (error) { setNotice(error.message); return; }
    setEditingSkillId('');
    setNotice('Skill details updated.');
    await loadData();
  };

  const updateSkill = async (id: string, patch: Partial<Pick<SkillRow, 'status' | 'published'>>) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('skills').update(patch).eq('id', id);
    setNotice(error ? 'Unable to update this skill.' : 'Skill updated.');
    if (!error) await loadData();
  };

  const deleteSkill = async (id: string) => {
    if (!window.confirm('Delete this skill record? This cannot be undone.')) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('skills').delete().eq('id', id);
    setNotice(error ? 'Unable to delete this skill. It may be linked to a project.' : 'Skill deleted.');
    if (!error) await loadData();
  };

  const updateMessage = async (id: string, status: MessageStatus) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('contact_messages').update({ status, reviewed_at: status === 'new' ? null : new Date().toISOString() }).eq('id', id);
    setNotice(error ? 'Unable to update this message.' : 'Message status updated.');
    if (!error) await loadData();
  };


  const uploadMedia = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !mediaFile || !mediaProjectId) return;
    const isVideo = mediaFile.type.startsWith('video/');
    const allowed = ['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'];
    if (!allowed.includes(mediaFile.type)) { setNotice('Use JPG, PNG, WebP, GIF, MP4 or WebM files.'); return; }
    if (mediaFile.size > 25 * 1024 * 1024) { setNotice('The maximum file size is 25 MB.'); return; }
    setBusy(true); setNotice('');
    const extension = mediaFile.name.split('.').pop()?.toLowerCase() || (isVideo ? 'mp4' : 'jpg');
    const path = `${mediaProjectId}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('portfolio-media').upload(path, mediaFile, { contentType: mediaFile.type, upsert: false });
    if (uploadError) { setBusy(false); setNotice(uploadError.message); return; }
    const { error: rowError } = await supabase.from('project_media').insert({ project_id: mediaProjectId, storage_path: path, media_type: isVideo ? 'video' : 'image', alt_text: mediaAlt.trim() || mediaFile.name });
    if (rowError) {
      await supabase.storage.from('portfolio-media').remove([path]);
      setBusy(false); setNotice(rowError.message); return;
    }
    setMediaFile(null); setMediaAlt(''); setBusy(false); setNotice('Media uploaded and linked to the project.');
    await loadData();
  };

  const deleteMedia = async (item: MediaRow) => {
    if (!window.confirm('Delete this project media file?')) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: fileError } = await supabase.storage.from('portfolio-media').remove([item.storage_path]);
    if (fileError) { setNotice('Unable to delete the stored file; the media record was kept.'); return; }
    const { error: rowError } = await supabase.from('project_media').delete().eq('id', item.id);
    setNotice(rowError ? 'File deleted, but its media record could not be removed.' : 'Media deleted.');
    await loadData();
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
<a href="#projects">Projects</a><a href="#media">Media</a><a href="#skills">Skills</a><a href="#inbox">Messages</a>
      </nav>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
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
        <article className={styles.panel}>
          <div className={styles.panelHead}><h2>New skill</h2><span>UNPUBLISHED</span></div>
          <form onSubmit={addSkill} className={styles.form}>
            <label>Skill name<input value={skillName} onChange={e=>setSkillName(e.target.value)} required maxLength={80}/></label>
            <label>Category<select value={skillCategory} onChange={e=>setSkillCategory(e.target.value)}><option>Development</option><option>AI & Machine Learning</option><option>Networking & Security</option><option>DevOps & Cloud</option><option>Databases</option><option>Design</option></select></label>
            
            <button disabled={busy}>Add skill <VscArrowRight /></button>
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

      <section className={styles.panel} id="media">
        <div className={styles.panelHead}><h2>Project media</h2><span>{media.length} FILES</span></div>
        
        <form onSubmit={uploadMedia} className={styles.form}>
          <label>Attach to project<select value={mediaProjectId} onChange={e=>setMediaProjectId(e.target.value)} required><option value="">Choose a project</option>{projects.map(project=><option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
          <label>Choose media file<input key={`media-file-${mediaFile?.name ?? 'empty'}`} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={e=>setMediaFile(e.target.files?.[0] ?? null)} required /></label>
          <label>Alternative text / caption<input value={mediaAlt} onChange={e=>setMediaAlt(e.target.value)} maxLength={180} placeholder="Describe what this screenshot shows" /></label>
          <button disabled={busy || !mediaFile || !mediaProjectId}>{busy ? 'Uploading…' : 'Upload media'} <VscArrowRight /></button>
        </form>
        {media.length===0?<p className={styles.empty}>No project media uploaded yet.</p>:<div className={styles.rows}>{media.map(item=><div className={styles.manageRow} key={item.id}><div className={styles.manageInfo}><strong>{projects.find(project=>project.id===item.project_id)?.title ?? 'Project'}</strong><small>{item.media_type.toUpperCase()} · {item.alt_text}</small></div><div className={styles.manageActions}><button onClick={()=>void deleteMedia(item)}>Delete media</button></div></div>)}</div>}
      </section>
      <section className={styles.panel} id="skills">
        <div className={styles.panelHead}><h2>Manage skills</h2><span>{skills.length} RECORDS</span></div>
        {editingSkillId && <form onSubmit={saveSkillEdit} className={styles.form}>
          <div className={styles.panelHead}><h3>Edit skill</h3><button type="button" onClick={()=>setEditingSkillId('')}>Cancel</button></div>
          <label>Skill name<input value={editSkillName} onChange={e=>setEditSkillName(e.target.value)} required maxLength={80}/></label>
          <label>Category<select value={editSkillCategory} onChange={e=>setEditSkillCategory(e.target.value)}><option>Development</option><option>AI & Machine Learning</option><option>Networking & Security</option><option>DevOps & Cloud</option><option>Databases</option><option>Design</option><option>Languages</option><option>Tools</option></select></label>
          <button disabled={busy}>Save skill changes <VscArrowRight /></button>
        </form>}
        {skills.length===0?<p className={styles.empty}>No skills added yet.</p>:<div className={styles.rows}>{skills.map(skill=><div className={styles.manageRow} key={skill.id}><div className={styles.manageInfo}><strong>{skill.name}</strong><small>{skill.category}</small></div><div className={styles.manageActions}><button onClick={()=>beginSkillEdit(skill)}>Edit</button><select aria-label={`Evidence status for ${skill.name}`} value={skill.status} onChange={e=>void updateSkill(skill.id,{status:e.target.value})}><option value="demonstrated">Demonstrated</option><option value="developing">Developing</option><option value="planned">Planned</option></select><button onClick={()=>void updateSkill(skill.id,{published:!skill.published})}>{skill.published?'Hide':'Publish'}</button><button onClick={()=>void deleteSkill(skill.id)}>Delete</button></div></div>)}</div>}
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
