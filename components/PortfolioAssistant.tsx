'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { VscArrowRight, VscComment, VscRobot, VscSend, VscSparkle } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/PortfolioAssistant.module.css';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const suggestions = [
  'What projects has Pratik built?',
  'What technologies is he working with?',
  'Is Pratik available for internships?',
];

export default function PortfolioAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! I’m Pratik’s portfolio assistant. Ask me about his projects, technical focus, education or internship availability.' },
  ]);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [greeting, setGreeting] = useState('Hi! I’m Pratik’s portfolio assistant. Ask me about his projects, skills, education or internship availability.');
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    void supabase.from('site_settings').select('value').eq('key', 'portfolio_assistant').maybeSingle()
      .then(({ data }) => {
        const value = data?.value as { enabled?: boolean; greeting?: string } | null;
        if (typeof value?.enabled === 'boolean') setEnabled(value.enabled);
        if (typeof value?.greeting === 'string' && value.greeting.trim()) setGreeting(value.greeting);
      });
  }, []);

  useEffect(() => { if (messages.length === 0 && greeting) setMessages([{ role: 'assistant', content: greeting }]); }, [greeting, messages.length]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, sending]);

  const send = async (event?: FormEvent<HTMLFormElement>, preset?: string) => {
    event?.preventDefault();
    const content = (preset ?? question).trim();
    if (!content || sending || content.length > 1000) return;
    const next = [...messages, { role: 'user' as const, content }];
    setMessages(next);
    setQuestion('');
    setSending(true);
    setError('');
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('The assistant is not configured yet. Please use the contact link instead.');
      setSending(false);
      return;
    }
    const { data, error: invokeError } = await supabase.functions.invoke('portfolio-assistant', {
      body: { messages: next.filter(item => item.role !== 'assistant' || item !== messages[0]).slice(-8) },
    });
    setSending(false);
    if (invokeError || !data?.reply) {
      setError(data?.error || 'The assistant is temporarily unavailable. Please try again or contact Pratik directly.');
      return;
    }
    setMessages(current => [...current, { role: 'assistant', content: String(data.reply).slice(0, 5000) }]);
  };

  if (!enabled) return null;

  return (
    <div className={styles.assistant}>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>ASK THE PORTFOLIO</span>
        <h2>Meet the AI assistant.</h2>
        <p>Get quick, grounded answers about Pratik’s work, projects, skills and opportunities.</p>
        <div className={styles.assistantMeta}><span><i /> Portfolio knowledge</span><span>Available 24/7</span></div>
      </div>
      <div className={styles.chat}>
        <div className={styles.chatHead}><span className={styles.botIcon}><VscRobot /></span><div><strong>Pratik’s AI assistant</strong><small><i /> Online · Portfolio guide</small></div><VscSparkle className={styles.sparkle} /></div>
        <div className={styles.transcript} aria-live="polite">
          {messages.map((message, index) => <div className={message.role === 'user' ? styles.userMessage : styles.assistantMessage} key={index}>
            {message.role === 'assistant' && <VscRobot />}
            <p>{message.content}</p>
          </div>)}
          {sending && <div className={styles.assistantMessage}><VscRobot /><p className={styles.typing}>Thinking…</p></div>}
          <div ref={bottomRef} />
        </div>
        {messages.length === 1 && <div className={styles.suggestions}>{suggestions.map(item => <button type="button" key={item} onClick={() => void send(undefined, item)}><VscComment /> {item} <VscArrowRight /></button>)}</div>}
        {error && <p className={styles.error} role="status">{error}</p>}
        <form className={styles.composer} onSubmit={send}>
          <input value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask something about Pratik…" maxLength={1000} aria-label="Ask the portfolio assistant" />
          <button type="submit" disabled={sending || !question.trim()} aria-label="Send message"><VscSend /></button>
        </form>
        <p className={styles.disclaimer}>Answers are based on published portfolio information. For confirmed details, contact Pratik directly.</p>
      </div>
    </div>
  );
}
