'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscArrowRight, VscSignOut, VscRefresh, VscBriefcase, VscSymbolClass, VscMail, VscShield, VscBell } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

type ProjectRow = { id: string; title: string; slug: string; status: string; summary: string; description: string; repository_url: string | null; demo_url: string | null; featured: boolean };
type SkillRow = { id: string; name: string; category: string; status: string; published: boolean };
type MessageRow = { id: string; name: string; email: string; opportunity: string | null; message: string; status: string; created_at: string };
type MediaRow = { id: string; project_id: string; storage_path: string; media_type: 'image' | 'video' | 'diagram'; alt_text: string };
type AboutSetting = { intro: string[]; education: { period: string; qualification: string; institution: string; note?: string }[]; skills: { category: string; items: string[] }[]; focus: string };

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
  const [busy, setBusy] = useState(false);
  const [messageQuery, setMessageQuery] = useState('');
  const [messageFilter, setMessageFilter] = useState('all');
  const [aboutIntro, setAboutIntro] = useState('');
  const [aboutEducation, setAboutEducation] = useState('');
  const [aboutSkills, setAboutSkills] = useState('');
  const [aboutFocus, setAboutFocus] = useState('');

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
    const [projectResult, skillResult, messageResult, mediaResult, aboutResult] = await Promise.all([
      supabase.from('projects').select('id,title,slug,status,summary,description,repository_url,demo_url,featured').order('created_at', { ascending: false }).limit(12),
      supabase.from('skills').select('id,name,category,status,published').order('category').order('name').limit(100),
      supabase.from('contact_messages').select('id,name,email,opportunity,message,status,created_at').order('created_at', { ascending: false }).limit(20),
      supabase.from('project_media').select('id,project_id,storage_path,media_type,alt_text').order('created_at', { ascending: false }).limit(100),
      supabase.from('site_settings').select('value').eq('key', 'about_page').maybeSingle(),
    ]);
    if (projectResult.error || skillResult.error || messageResult.error || mediaResult.error || aboutResult.error) setNotice('Some workspace data could not be loaded. Check the database policies and try again.');
    setProjects(projectResult.data ?? []);
    setSkills(skillResult.data ?? []);
    setMessages(messageResult.data ?? []);
    setMedia(mediaResult.data ?? []);
    if (aboutResult.data?.value) {
      const about = aboutResult.data.value as AboutSetting;
      setAboutIntro((about.intro ?? []).join('\\n\\n'));
      setAboutEducation((about.education ?? []).map(item => [item.period, item.qualification, item.institution, item.note ?? ''].join(' | ')).join('\\n'));
      setAboutSkills((about.skills ?? []).map(group => `${group.category} | ${group.items.join(', ')}`).join('\\n'));
      setAboutFocus(about.focus ?? '');
    }
    if (projectResult.data?.[0]) setMediaProjectId(current => current || projectResult.data[0].id);
    setLoading(false);
  }, [router]);

  // Initial authenticated data loading is an external async synchronization.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadData(); }, [loadData]);

  const saveAbout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const education = aboutEducation.split('\\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [period = '', qualification = '', institution = '', note = ''] = line.split('|').map(part => part.trim());
      return { period, qualification, institution, note };
    });
    const skills = aboutSkills.split('\\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [category = '', items = ''] = line.split('|');
      return { category: category.trim(), items: items.split(',').map(item => item.trim()).filter(Boolean) };
    });
    const value: AboutSetting = {
      intro: aboutIntro.split('\\n\\n').map(item => item.trim()).filter(Boolean),
      education,
      skills,
      focus: aboutFocus.trim(),
    };
    setBusy(true); setNotice('');
    const { error } = await supabase.from('site_settings').upsert({ key: 'about_page', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    setBusy(false);
    setNotice(error ? `Unable to save About page: ${error.message}` : 'About page content saved and published.');
    if (!error) await loadData();
  };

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

  const updateMessage = async (id: string, status: string) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.from('contact_messages').update({ status, reviewed_at: new Date().toISOString() }).eq('id', id);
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
    const rows = [['Name','Email','Opportunity','Message','Status','Received'], ...messages.map(item => [item.name,item.email,item.opportunity ?? '',item.message,item.status,item.created_at])];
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
      <header className={styles.studioHeader}><div><p className={styles.eyebrow}>PRATIK / PRIVATE STUDIO</p><h1>Command center</h1><p className={styles.subtle}>Signed in as {email}</p></div><div className={styles.headerActions}><button className={styles.refresh} onClick={()=>{setLoading(true);void loadData();}}><VscRefresh /> Refresh</button><button className={styles.logout} onClick={signOut}><VscSignOut /> Sign out</button></div></header>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      <section className={styles.stats}>
        <article><VscBriefcase /><span>Projects</span><strong>{projects.length}</strong><small>Recent records</small></article>
        <article><VscSymbolClass /><span>Skills</span><strong>{skills.length}</strong><small>Tracked skills</small></article>
        <article><VscMail /><span>Messages</span><strong>{messages.length}</strong><small>Recent enquiries</small></article>
        <article><VscBell /><span>New enquiries</span><strong>{messages.filter(message=>message.status==='new').length}</strong><small>Awaiting your review</small></article>
      </section>
      <section className={styles.adminGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHead}><h2>Create a project draft</h2><span>DRAFT</span></div>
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
          <div className={styles.panelHead}><h2>Add a skill</h2><span>UNPUBLISHED</span></div>
          <form onSubmit={addSkill} className={styles.form}>
            <label>Skill name<input value={skillName} onChange={e=>setSkillName(e.target.value)} required maxLength={80}/></label>
            <label>Category<select value={skillCategory} onChange={e=>setSkillCategory(e.target.value)}><option>Development</option><option>AI & Machine Learning</option><option>Networking & Security</option><option>DevOps & Cloud</option><option>Databases</option><option>Design</option></select></label>
            <p className={styles.hint}>New skills are saved as unpublished and marked developing until you review and publish them.</p>
            <button disabled={busy}>Add skill <VscArrowRight /></button>
          </form>
        </article>
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHead}><h2>Project publishing</h2><span>{projects.length} RECORDS</span></div>
        <p className={styles.hint}>Only publish a project when its description, repository/demo links and evidence are ready.</p>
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

      <section className={styles.panel}>
        <div className={styles.panelHead}><h2>Project media library</h2><span>{media.length} FILES</span></div>
        <p className={styles.hint}>Upload project screenshots, diagrams or short demo clips. Images and videos are limited to 25 MB each.</p>
        <form onSubmit={uploadMedia} className={styles.form}>
          <label>Attach to project<select value={mediaProjectId} onChange={e=>setMediaProjectId(e.target.value)} required><option value="">Choose a project</option>{projects.map(project=><option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
          <label>Choose media file<input key={`media-file-${mediaFile?.name ?? 'empty'}`} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm" onChange={e=>setMediaFile(e.target.files?.[0] ?? null)} required /></label>
          <label>Alternative text / caption<input value={mediaAlt} onChange={e=>setMediaAlt(e.target.value)} maxLength={180} placeholder="Describe what this screenshot shows" /></label>
          <button disabled={busy || !mediaFile || !mediaProjectId}>{busy ? 'Uploading…' : 'Upload media'} <VscArrowRight /></button>
        </form>
        {media.length===0?<p className={styles.empty}>No project media uploaded yet.</p>:<div className={styles.rows}>{media.map(item=><div className={styles.manageRow} key={item.id}><div className={styles.manageInfo}><strong>{projects.find(project=>project.id===item.project_id)?.title ?? 'Project'}</strong><small>{item.media_type.toUpperCase()} · {item.alt_text}</small></div><div className={styles.manageActions}><button onClick={()=>void deleteMedia(item)}>Delete media</button></div></div>)}</div>}
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHead}><h2>Skill library</h2><span>{skills.length} RECORDS</span></div>
        {skills.length===0?<p className={styles.empty}>No skills added yet.</p>:<div className={styles.rows}>{skills.map(skill=><div className={styles.manageRow} key={skill.id}><div className={styles.manageInfo}><strong>{skill.name}</strong><small>{skill.category}</small></div><div className={styles.manageActions}><select aria-label={`Evidence status for ${skill.name}`} value={skill.status} onChange={e=>void updateSkill(skill.id,{status:e.target.value})}><option value="demonstrated">Demonstrated</option><option value="developing">Developing</option><option value="planned">Planned</option></select><button onClick={()=>void updateSkill(skill.id,{published:!skill.published})}>{skill.published?'Hide':'Publish'}</button><button onClick={()=>void deleteSkill(skill.id)}>Delete</button></div></div>)}</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHead}><h2>Contact inbox</h2><div className={styles.panelTools}><span>PRIVATE MESSAGES</span><button type="button" onClick={downloadMessagesCsv} disabled={!messages.length}>Export CSV</button></div></div>
        <div className={styles.inboxFilters}><input value={messageQuery} onChange={event=>setMessageQuery(event.target.value)} placeholder="Search name, email or message…" aria-label="Search enquiries"/><select value={messageFilter} onChange={event=>setMessageFilter(event.target.value)} aria-label="Filter enquiries"><option value="all">All statuses</option><option value="new">New</option><option value="reviewing">Reviewing</option><option value="replied">Replied</option><option value="archived">Archived</option></select></div>
        {messages.length===0?<p className={styles.empty}>No enquiries received yet.</p>:filteredMessages.length===0?<p className={styles.empty}>No enquiries match this search.</p>:<div className={styles.messageList}>{filteredMessages.map(message=><article className={styles.message} key={message.id}><div className={styles.messageTop}><div><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a></div><span className={styles.status}>{message.status}</span></div><p className={styles.messageMeta}>{message.opportunity ?? 'General enquiry'} · {new Date(message.created_at).toLocaleString()}</p><p className={styles.messageBody}>{message.message}</p><div className={styles.messageActions}><button onClick={()=>void updateMessage(message.id,'reviewing')}>Mark reviewing</button><button onClick={()=>void updateMessage(message.id,'replied')}>Mark replied</button><button onClick={()=>void updateMessage(message.id,'archived')}>Archive</button></div></article>)}</div>}
      </section>
      <footer className={styles.studioFooter}><span>Protected by Supabase Auth + PostgreSQL RLS</span><Link href="/ecosystem">View public ecosystem <VscArrowRight /></Link></footer>
    </main>
  );
}
