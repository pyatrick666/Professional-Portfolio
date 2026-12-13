'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscArrowRight, VscSignOut, VscRefresh, VscBriefcase, VscSymbolClass, VscMail, VscShield, VscBell } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

type ProjectRow = { id: string; title: string; slug: string; status: string; summary: string; description: string; repository_url: string | null; demo_url: string | null; featured: boolean };
type SkillRow = { id: string; name: string; category: string; status: string; published: boolean };
type MessageStatus = 'new' | 'reviewing' | 'replied' | 'archived';
type MessageRow = { id: string; name: string; email: string; phone: string | null; organization: string | null; opportunity: string | null; message: string; status: MessageStatus; created_at: string };
type MediaRow = { id: string; project_id: string; storage_path: string; media_type: 'image' | 'video' | 'diagram'; alt_text: string };
type AboutSetting = { name: string; role: string; location: string; githubUrl: string; contactUrl: string; intro: string[]; education: { period: string; qualification: string; institution: string; note?: string }[]; skills: { category: string; items: string[] }[]; focus: string };
type ContactSetting = { title: string; subtitle: string; email: string; opportunityTitle: string; opportunityDescription: string; socials: { social: string; link: string; href: string }[]; formLabels: Record<string,string>; opportunityOptions: {value:string;label:string}[]; submitLabel: string; privacyNote: string; successMessage: string };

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
  const [aboutName, setAboutName] = useState('Pratik Poudel');
  const [aboutRole, setAboutRole] = useState('BSc (Hons) Information Technology — Computer Systems Engineering');
  const [aboutLocation, setAboutLocation] = useState('Siddharthanagar, Bhairahawa, Nepal');
  const [aboutGithubUrl, setAboutGithubUrl] = useState('https://github.com/pyatrick666');
  const [aboutContactUrl, setAboutContactUrl] = useState('/contact');
  const [aboutIntro, setAboutIntro] = useState('');
  const [aboutEducation, setAboutEducation] = useState('');
  const [aboutSkills, setAboutSkills] = useState('');
  const [aboutFocus, setAboutFocus] = useState('');
  const [contactTitle, setContactTitle] = useState('Contact Me');
  const [contactSubtitle, setContactSubtitle] = useState('');
  const [contactEmail, setContactEmail] = useState('pyatrick666@gmail.com');
  const [contactOpportunityTitle, setContactOpportunityTitle] = useState('Have an opportunity?');
  const [contactOpportunityDescription, setContactOpportunityDescription] = useState('');
  const [contactSocials, setContactSocials] = useState('');
  const [contactFormLabels, setContactFormLabels] = useState('');
  const [contactOpportunityOptions, setContactOpportunityOptions] = useState('');
  const [contactSubmitLabel, setContactSubmitLabel] = useState('Send message securely');
  const [contactPrivacyNote, setContactPrivacyNote] = useState('');
  const [contactSuccessMessage, setContactSuccessMessage] = useState('');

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
    const [projectResult, skillResult, messageResult, mediaResult, aboutResult, contactResult] = await Promise.all([
      supabase.from('projects').select('id,title,slug,status,summary,description,repository_url,demo_url,featured').order('created_at', { ascending: false }).limit(12),
      supabase.from('skills').select('id,name,category,status,published').order('category').order('name').limit(100),
      supabase.from('contact_messages').select('id,name,email,phone,organization,opportunity,message,status,created_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('project_media').select('id,project_id,storage_path,media_type,alt_text').order('created_at', { ascending: false }).limit(100),
      supabase.from('site_settings').select('value').eq('key', 'about_page').maybeSingle(),
      supabase.from('site_settings').select('value').eq('key', 'contact_page').maybeSingle(),
    ]);
    if (projectResult.error || skillResult.error || messageResult.error || mediaResult.error || aboutResult.error || contactResult.error) setNotice('Some workspace data could not be loaded. Check the database policies and try again.');
    setProjects(projectResult.data ?? []);
    setSkills(skillResult.data ?? []);
    setMessages(messageResult.data ?? []);
    setMedia(mediaResult.data ?? []);
    if (aboutResult.data?.value) {
      const about = aboutResult.data.value as Partial<AboutSetting>;
      setAboutName(about.name ?? 'Pratik Poudel');
      setAboutRole(about.role ?? 'BSc (Hons) Information Technology — Computer Systems Engineering');
      setAboutLocation(about.location ?? 'Siddharthanagar, Bhairahawa, Nepal');
      setAboutGithubUrl(about.githubUrl ?? 'https://github.com/pyatrick666');
      setAboutContactUrl(about.contactUrl ?? '/contact');
      setAboutIntro((about.intro ?? []).join('\n\n'));
      setAboutEducation((about.education ?? []).map(item => [item.period, item.qualification, item.institution, item.note ?? ''].join(' | ')).join('\n'));
      setAboutSkills((about.skills ?? []).map(group => `${group.category} | ${group.items.join(', ')}`).join('\n'));
      setAboutFocus(about.focus ?? '');
    }
    if (contactResult.data?.value) {
      const contact = contactResult.data.value as Partial<ContactSetting>;
      setContactTitle(contact.title ?? 'Contact Me');
      setContactSubtitle(contact.subtitle ?? 'Feel free to reach out to me through any of the social platforms below. I’m always open to new opportunities, team projects and professional connections.');
      setContactEmail(contact.email ?? 'pyatrick666@gmail.com');
      setContactOpportunityTitle(contact.opportunityTitle ?? 'Have an opportunity?');
      setContactOpportunityDescription(contact.opportunityDescription ?? 'Hiring, offering an internship, building a team, or planning a project? Send a short introduction and I’ll get back to you.');
      setContactSocials((contact.socials ?? []).map(item => [item.social, item.link, item.href].join(' | ')).join('\n'));
      const labels = contact.formLabels ?? {};
      setContactFormLabels(Object.entries(labels).map(([key, value]) => [key, value].join(' | ')).join('\n'));
      setContactOpportunityOptions((contact.opportunityOptions ?? []).map(item => [item.value, item.label].join(' | ')).join('\n'));
      setContactSubmitLabel(contact.submitLabel ?? 'Send message securely');
      setContactPrivacyNote(contact.privacyNote ?? 'Your message is stored privately and can only be reviewed by the portfolio administrator.');
      setContactSuccessMessage(contact.successMessage ?? 'Message received. Thank you for reaching out — I’ll get back to you.');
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
    const education = aboutEducation.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [period = '', qualification = '', institution = '', note = ''] = line.split('|').map(part => part.trim());
      return { period, qualification, institution, note };
    });
    const skills = aboutSkills.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [category = '', items = ''] = line.split('|');
      return { category: category.trim(), items: items.split(',').map(item => item.trim()).filter(Boolean) };
    });
    const value: AboutSetting = {
      name: aboutName.trim(), role: aboutRole.trim(), location: aboutLocation.trim(),
      githubUrl: aboutGithubUrl.trim(), contactUrl: aboutContactUrl.trim(),
      intro: aboutIntro.split('\n\n').map(item => item.trim()).filter(Boolean),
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


  const saveContact = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const socials = contactSocials.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [social = '', link = '', href = ''] = line.split('|').map(part => part.trim());
      return { social, link, href };
    }).filter(item => item.social && item.link && item.href);
    const formLabels = Object.fromEntries(contactFormLabels.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [key = '', label = ''] = line.split('|').map(part => part.trim());
      return [key, label];
    }).filter(([key, label]) => key && label));
    const opportunityOptions = contactOpportunityOptions.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
      const [value = '', label = ''] = line.split('|').map(part => part.trim());
      return { value, label };
    }).filter(item => item.value && item.label);
    const value: ContactSetting = {
      title: contactTitle.trim(),
      subtitle: contactSubtitle.trim(),
      email: contactEmail.trim(),
      opportunityTitle: contactOpportunityTitle.trim(),
      opportunityDescription: contactOpportunityDescription.trim(),
      socials, formLabels, opportunityOptions,
      submitLabel: contactSubmitLabel.trim(), privacyNote: contactPrivacyNote.trim(), successMessage: contactSuccessMessage.trim(),
    };
    setBusy(true); setNotice('');
    const { error } = await supabase.from('site_settings').upsert({ key: 'contact_page', value, is_public: true, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    setBusy(false);
    setNotice(error ? `Unable to save Contact page: ${error.message}` : 'Contact page content saved and published.');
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
          <div className={styles.panelHead}><h2>About page content</h2><span>PUBLIC PAGE</span></div>
          <p className={styles.hint}>Every visible profile, introduction, education, skills and focus field on /about is saved here.</p>
          <form onSubmit={saveAbout} className={styles.form}>
            <label>Display name<input value={aboutName} onChange={e=>setAboutName(e.target.value)} required maxLength={100}/></label>
            <label>Professional / education title<input value={aboutRole} onChange={e=>setAboutRole(e.target.value)} required maxLength={180}/></label>
            <label>Location<input value={aboutLocation} onChange={e=>setAboutLocation(e.target.value)} required maxLength={160}/></label>
            <label>GitHub profile URL<input type="url" value={aboutGithubUrl} onChange={e=>setAboutGithubUrl(e.target.value)} required/></label>
            <label>Contact page link<input value={aboutContactUrl} onChange={e=>setAboutContactUrl(e.target.value)} required/></label>
            <label>About paragraphs<textarea value={aboutIntro} onChange={e=>setAboutIntro(e.target.value)} rows={6} required placeholder="Separate paragraphs with a blank line"/></label>
            <label>Education entries<textarea value={aboutEducation} onChange={e=>setAboutEducation(e.target.value)} rows={5} placeholder="Period | Qualification | Institution | Note (one entry per line)"/></label>
            <label>Skills groups<textarea value={aboutSkills} onChange={e=>setAboutSkills(e.target.value)} rows={6} placeholder="Category | Skill one, Skill two (one group per line)"/></label>
            <label>Current focus<textarea value={aboutFocus} onChange={e=>setAboutFocus(e.target.value)} rows={3}/></label>
            <button disabled={busy}>Save About page <VscArrowRight /></button>
          </form>
        </article>
        <article className={styles.panel}>
          <div className={styles.panelHead}><h2>Contact page content</h2><span>PUBLIC PAGE</span></div>
          <p className={styles.hint}>Edit the page heading, introduction, contact email, opportunity form copy and every social link shown on /contact.</p>
          <form onSubmit={saveContact} className={styles.form}>
            <label>Page title<input value={contactTitle} onChange={e=>setContactTitle(e.target.value)} required maxLength={100}/></label>
            <label>Page introduction<textarea value={contactSubtitle} onChange={e=>setContactSubtitle(e.target.value)} rows={4} required/></label>
            <label>Contact email<input type="email" value={contactEmail} onChange={e=>setContactEmail(e.target.value)} required/></label>
            <label>Opportunity form heading<input value={contactOpportunityTitle} onChange={e=>setContactOpportunityTitle(e.target.value)} required maxLength={120}/></label>
            <label>Opportunity form description<textarea value={contactOpportunityDescription} onChange={e=>setContactOpportunityDescription(e.target.value)} rows={3} required/></label>
            <label>Social links<textarea value={contactSocials} onChange={e=>setContactSocials(e.target.value)} rows={9} required placeholder="platform | displayed name | full URL (one per line)"/></label>
            <p className={styles.hint}>Example: github | pyatrick666 | https://github.com/pyatrick666</p>
            <label>Form labels and placeholders<textarea value={contactFormLabels} onChange={e=>setContactFormLabels(e.target.value)} rows={10} required placeholder="fieldKey | displayed text (one per line)"/></label>
            <p className={styles.hint}>Keys: name, email, phone, organization, opportunity, message, namePlaceholder, emailPlaceholder, phonePlaceholder, organizationPlaceholder, messagePlaceholder.</p>
            <label>Opportunity choices<textarea value={contactOpportunityOptions} onChange={e=>setContactOpportunityOptions(e.target.value)} rows={5} required placeholder="stored value | displayed option (one per line)"/></label>
            <label>Submit button text<input value={contactSubmitLabel} onChange={e=>setContactSubmitLabel(e.target.value)} required/></label>
            <label>Privacy note<textarea value={contactPrivacyNote} onChange={e=>setContactPrivacyNote(e.target.value)} rows={2} required/></label>
            <label>Success message<textarea value={contactSuccessMessage} onChange={e=>setContactSuccessMessage(e.target.value)} rows={2} required/></label>
            <button disabled={busy}>Save Contact page <VscArrowRight /></button>
          </form>
        </article>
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
        {messages.length===0?<p className={styles.empty}>No enquiries received yet.</p>:filteredMessages.length===0?<p className={styles.empty}>No enquiries match this search.</p>:<div className={styles.messageList}>{filteredMessages.map(message=><article className={styles.message} key={message.id}><div className={styles.messageTop}><div><strong>{message.name}</strong><a href={`mailto:${message.email}?subject=${encodeURIComponent('Re: your portfolio enquiry')}`}>{message.email}</a>{message.phone && <small>Phone: {message.phone}</small>}{message.organization && <small>Organization: {message.organization}</small>}</div><span className={styles.status}>{message.status}</span></div><p className={styles.messageMeta}>{message.opportunity ?? 'General enquiry'} · {new Date(message.created_at).toLocaleString()}</p><p className={styles.messageBody}>{message.message}</p><div className={styles.messageActions}><button onClick={()=>void updateMessage(message.id,'new')}>Mark new</button><button onClick={()=>void updateMessage(message.id,'reviewing')}>Mark reviewing</button><button onClick={()=>void updateMessage(message.id,'replied')}>Mark replied</button><button onClick={()=>void updateMessage(message.id,'archived')}>Archive</button></div></article>)}</div>}
      </section>
      <footer className={styles.studioFooter}><span>Protected by Supabase Auth + PostgreSQL RLS</span><Link href="/ecosystem">View public ecosystem <VscArrowRight /></Link></footer>
    </main>
  );
}
