import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { BlockStudentTarget } from '../components/BlockStudentModal';
import type {
  BlockedUserRecord,
  HelpDeskMessage,
  ItemClaim,
  ItemSighting,
  LostFoundItem,
  MessageTopicCategory,
  MessageUrgencySlot,
  UserAccount,
} from '../types';
import { detectSensitivePrivacyInfo } from '../utils/aiMockHelper';
import { BLOCKED_ACCOUNT_WARNING, findBlockedRecord } from '../utils/storage';

interface HelpDeskMessagesPageProps {
  currentUser: UserAccount;
  isCurrentUserBlocked: boolean;
  items: LostFoundItem[];
  claims: ItemClaim[];
  sightings: ItemSighting[];
  messages: HelpDeskMessage[];
  users: UserAccount[];
  blockedUsers: BlockedUserRecord[];
  onSendMessage: (payload: {
    topic: MessageTopicCategory;
    relatedItemId: string;
    relatedItemTitle: string;
    urgencySlot: MessageUrgencySlot;
    body: string;
  }) => { ok: boolean; error?: string };
  onReplyMessage: (
    messageId: string,
    replyBody: string
  ) => { ok: boolean; error?: string };
  onRequestBlockStudent: (target: BlockStudentTarget) => void;
  onViewItemDetails: (itemId: string) => void;
}

const TOPIC_OPTIONS: MessageTopicCategory[] = [
  'Lost Item Query',
  'Found Item Handover',
  'General / Verification Query',
];

const URGENCY_SLOT_OPTIONS: MessageUrgencySlot[] = [
  'Morning 9 AM - 12 PM',
  'Afternoon 12 PM - 4 PM',
  'Urgent ID/Exam Issue',
];

export function HelpDeskMessagesPage({
  currentUser,
  isCurrentUserBlocked,
  items,
  claims,
  sightings,
  messages,
  users,
  blockedUsers,
  onSendMessage,
  onReplyMessage,
  onRequestBlockStudent,
  onViewItemDetails,
}: HelpDeskMessagesPageProps) {
  // Student 3-step form state
  const [selectedTopic, setSelectedTopic] = useState<MessageTopicCategory | ''>('');
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<MessageUrgencySlot | ''>('');
  const [messageBody, setMessageBody] = useState('');
  const [formError, setFormError] = useState('');

  // Authority reply drafts per message ID
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});
  const [authorityTab, setAuthorityTab] = useState<'all' | 'open' | 'replied'>('all');

  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  // Student's related items (reported, claimed, or spotted)
  const relatedStudentItems = useMemo(() => {
    const relatedIds = new Set<string>();
    for (const item of items) {
      if (item.reporter_id === currentUser.id) relatedIds.add(item.id);
    }
    for (const claim of claims) {
      if (claim.claimant_id === currentUser.id) relatedIds.add(claim.item_id);
    }
    for (const s of sightings) {
      if (s.spotter_id === currentUser.id) relatedIds.add(s.lost_item_id);
    }
    return items.filter((item) => relatedIds.has(item.id));
  }, [items, claims, sightings, currentUser.id]);

  const allThreeStepsCompleted =
    Boolean(selectedTopic) && Boolean(selectedItemId) && Boolean(selectedSlot);

  const privacyScan = detectSensitivePrivacyInfo(messageBody);

  const formatDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const handleStudentSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (isCurrentUserBlocked) {
      setFormError(BLOCKED_ACCOUNT_WARNING);
      return;
    }
    if (!selectedTopic || !selectedItemId || !selectedSlot) {
      setFormError('Please complete all 3 steps before sending your message.');
      return;
    }
    if (messageBody.trim().length < 8) {
      setFormError('Please write a message of at least 8 characters.');
      return;
    }

    const relatedItem =
      selectedItemId === 'general' ? null : itemMap.get(selectedItemId) || null;
    const relatedItemTitle = relatedItem
      ? `${relatedItem.title} (${relatedItem.type})`
      : 'None / General';

    const res = onSendMessage({
      topic: selectedTopic,
      relatedItemId: selectedItemId,
      relatedItemTitle,
      urgencySlot: selectedSlot,
      body: messageBody.trim(),
    });

    if (!res.ok) {
      setFormError(res.error || 'Could not send message.');
      return;
    }

    setMessageBody('');
    setSelectedTopic('');
    setSelectedItemId('');
    setSelectedSlot('');
  };

  const handleAuthorityReplySubmit = (e: FormEvent, msgId: string) => {
    e.preventDefault();
    const draft = (replyDrafts[msgId] || '').trim();
    if (draft.length < 4) {
      setReplyErrors((prev) => ({
        ...prev,
        [msgId]: 'Please enter a reply of at least 4 characters.',
      }));
      return;
    }
    const res = onReplyMessage(msgId, draft);
    if (!res.ok) {
      setReplyErrors((prev) => ({
        ...prev,
        [msgId]: res.error || 'Could not send reply.',
      }));
      return;
    }
    setReplyDrafts((prev) => ({ ...prev, [msgId]: '' }));
    setReplyErrors((prev) => ({ ...prev, [msgId]: '' }));
  };

  if (currentUser.role === 'student') {
    const myThreads = messages
      .filter((m) => m.student_id === currentUser.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section className="pastel-hero-gradient rounded-3xl p-6 sm:p-8 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow">
          <p className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2]">
            Direct Campus Help-Desk Support · {currentUser.college}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            Help-Desk Messages
          </h1>
          <p className="mt-1.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            Complete the 3-step triage selector below to unlock the message box
            and reach your Campus Help-Desk Authority safely.
          </p>
        </section>

        {isCurrentUserBlocked ? (
          <section
            role="alert"
            className="rounded-3xl p-6 bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/30 pastel-soft-shadow flex items-start gap-3"
          >
            <ShieldAlert
              className="w-6 h-6 text-[#7D1E3F] dark:text-[#F8B6CB] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#7D1E3F] dark:text-[#F8B6CB]">
                Help-Desk Messaging Restricted
              </h2>
              <p className="text-sm text-[#7D1E3F] dark:text-[#F8B6CB]">
                {BLOCKED_ACCOUNT_WARNING}
              </p>
            </div>
          </section>
        ) : (
          <section className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-6 sm:p-7 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10">
              <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
                Message Help-Desk Authority (3 Steps)
              </h2>
              <span className="text-xs font-semibold text-[#6E677B] dark:text-[#B6AFC2] font-mono-tabular">
                {[selectedTopic, selectedItemId, selectedSlot].filter(Boolean).length}
                /3 steps selected
              </span>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/25 text-xs sm:text-sm text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {/* Step 1: Topic Category */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#E9DDFB] dark:bg-[#352C50] inline-flex items-center justify-center text-[11px] font-mono-tabular">
                  1
                </span>
                <span>Step 1: Choose Topic Category</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TOPIC_OPTIONS.map((topic) => {
                  const isActive = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setSelectedTopic(topic);
                      }}
                      className={`p-3.5 rounded-2xl text-left text-xs font-semibold border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] border-[#393444]/35 dark:border-[#E9DDFB]/40'
                          : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/10 dark:border-[#F4EFE6]/10 hover:text-[#393444]'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Related Item */}
            <div className="space-y-2.5">
              <label
                htmlFor="helpdesk-related-item"
                className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] flex items-center gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-[#DDF3E4] dark:bg-[#1B3227] inline-flex items-center justify-center text-[11px] font-mono-tabular">
                  2
                </span>
                <span>Step 2: Select Related Item</span>
              </label>
              <select
                id="helpdesk-related-item"
                value={selectedItemId}
                onChange={(e) => {
                  setFormError('');
                  setSelectedItemId(e.target.value);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
              >
                <option value="">-- Choose an item or General --</option>
                <option value="general">None / General</option>
                {relatedStudentItems.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.title} ({it.type} · {it.location} · {it.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Step 3: Urgency / Preferred Desk Visit Slot */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#393444] dark:text-[#F4EFE6] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFE3D5] dark:bg-[#5E3223] inline-flex items-center justify-center text-[11px] font-mono-tabular">
                  3
                </span>
                <span>Step 3: Urgency / Preferred Desk Visit Slot</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {URGENCY_SLOT_OPTIONS.map((slot) => {
                  const isActive = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setFormError('');
                        setSelectedSlot(slot);
                      }}
                      className={`p-3.5 rounded-2xl text-left text-xs font-semibold border transition-colors cursor-pointer ${
                        isActive
                          ? slot === 'Urgent ID/Exam Issue'
                            ? 'bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2] border-[#8B421A]/35'
                            : 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6] border-[#1F5E38]/35'
                          : 'bg-[#FFF9EF] dark:bg-[#252132] text-[#6E677B] dark:text-[#B6AFC2] border-[#393444]/10 dark:border-[#F4EFE6]/10 hover:text-[#393444]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Unlocked Message Box only when all 3 steps are chosen */}
            {!allThreeStepsCompleted ? (
              <div className="p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-dashed border-[#393444]/20 dark:border-[#F4EFE6]/20 flex items-center gap-3 text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Complete Steps 1, 2, and 3 above to unlock the Help-Desk
                  message box.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleStudentSubmit}
                className="p-5 rounded-2xl bg-[#FFF9EF] dark:bg-[#252132] border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 space-y-3.5"
                noValidate
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#174A2B] dark:text-[#9BE3B6] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>All 3 steps complete — Message box unlocked</span>
                  </span>
                  <span>
                    {selectedTopic} · {selectedSlot}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="helpdesk-message-body"
                    className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                  >
                    Message for Campus Help-Desk Authority
                  </label>
                  <textarea
                    id="helpdesk-message-body"
                    rows={3}
                    value={messageBody}
                    onChange={(e) => {
                      setFormError('');
                      setMessageBody(e.target.value);
                    }}
                    placeholder="Write your query or handover question clearly without sharing personal phone numbers or emails..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6]"
                  />

                  {privacyScan.hasWarning && (
                    <div
                      role="alert"
                      className="mt-2 p-3 rounded-xl bg-[#FFE3D5] dark:bg-[#462A20] border border-[#8B421A]/20 text-xs text-[#7A3514] dark:text-[#FFD6C2] flex items-center gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{privacyScan.warningMessage}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:opacity-90 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Send Message to Help-Desk</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* Student's Message Threads + Authority Replies */}
        <section className="space-y-4" aria-label="Your Help-Desk Message Threads">
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            Your Help-Desk Message Threads ({myThreads.length})
          </h2>

          {myThreads.length === 0 ? (
            <div className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-8 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow text-center text-sm text-[#6E677B] dark:text-[#B6AFC2]">
              No messages sent yet. Use the 3-step selector above whenever you
              need assistance from the Help-Desk Authority.
            </div>
          ) : (
            myThreads.map((msg) => (
              <article
                key={msg.id}
                className="bg-white/95 dark:bg-[#1E1B28] rounded-3xl p-5 border border-[#393444]/10 dark:border-[#F4EFE6]/10 pastel-soft-shadow space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#E9DDFB]">
                      {msg.topic}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg font-semibold bg-[#FFE3D5]/80 dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                      {msg.urgency_slot}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      msg.status === 'Replied'
                        ? 'bg-[#DDF3E4] dark:bg-[#1B3227] text-[#174A2B] dark:text-[#9BE3B6]'
                        : 'bg-[#FEF3C7] dark:bg-[#3B3014] text-[#854D0E] dark:text-[#FCD34D]'
                    }`}
                  >
                    {msg.status === 'Replied' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{msg.status}</span>
                  </span>
                </div>

                <div className="text-xs text-[#6E677B] dark:text-[#B6AFC2] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Related Item:{' '}
                    <strong className="text-[#393444] dark:text-[#F4EFE6]">
                      {msg.related_item_title}
                    </strong>
                  </span>
                  <span className="font-mono-tabular">
                    {formatDateTime(msg.created_at)}
                  </span>
                </div>

                <p className="text-sm text-[#393444] dark:text-[#F4EFE6] bg-[#FFF9EF] dark:bg-[#252132] p-3.5 rounded-2xl border border-[#393444]/10 dark:border-[#F4EFE6]/10 leading-relaxed">
                  {msg.body}
                </p>

                {/* Authority Replies directly underneath */}
                {msg.replies.length > 0 && (
                  <div className="space-y-2 pt-1 pl-3 sm:pl-5">
                    {msg.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="p-3.5 rounded-2xl bg-[#DDF3E4]/75 dark:bg-[#1B3227] border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6]">
                          <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Campus Help-Desk Authority Reply</span>
                          </span>
                          <span className="font-mono-tabular text-[11px]">
                            {formatDateTime(reply.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[#174A2B] dark:text-[#E7F9EE] leading-relaxed">
                          {reply.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    );
  }

  // AUTHORITY VIEW
  const sortedMessages = [...messages].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  const openCount = sortedMessages.filter((m) => m.status === 'Open').length;
  const repliedCount = sortedMessages.filter((m) => m.status === 'Replied').length;
  const visibleMessages =
    authorityTab === 'all'
      ? sortedMessages
      : sortedMessages.filter((m) =>
          authorityTab === 'open' ? m.status === 'Open' : m.status === 'Replied'
        );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <section className="authority-hero-gradient rounded-3xl p-6 sm:p-8 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#174A2B] dark:text-[#9BE3B6] bg-white/85 dark:bg-[#1E2F26] px-3 py-1 rounded-lg border border-[#1F5E38]/20">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Help-Desk Student Inbox · {currentUser.college}</span>
          </div>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#393444] dark:text-[#F4EFE6]">
            Help-Desk Messages
          </h1>
          <p className="mt-1.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 max-w-2xl">
            Read structured student queries, send official Help-Desk replies, or
            report &amp; block abusive accounts.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#7A3514] dark:text-[#FFD6C2]">
              {openCount}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">Open</p>
          </div>
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#174A2B] dark:text-[#9BE3B6]">
              {repliedCount}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">Replied</p>
          </div>
          <div className="bg-white/90 dark:bg-[#22342A] rounded-2xl px-4 py-3 border border-[#1F5E38]/15 text-center">
            <p className="font-mono-tabular text-xl font-bold text-[#393444] dark:text-[#F4EFE6]">
              {sortedMessages.length}
            </p>
            <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">Total</p>
          </div>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Filter Help-Desk message threads"
        className="inline-flex flex-wrap p-1 rounded-2xl bg-[#F8FCF9] dark:bg-[#19241E] border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow"
      >
        {(
          [
            { id: 'all', label: `All Threads (${sortedMessages.length})` },
            { id: 'open', label: `Awaiting Reply (${openCount})` },
            { id: 'replied', label: `Replied (${repliedCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={authorityTab === tab.id}
            onClick={() => setAuthorityTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              authorityTab === tab.id
                ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#9BE3B6]'
                : 'text-[#6E677B] dark:text-[#B6AFC2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleMessages.length === 0 ? (
        <section className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-10 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/20 pastel-soft-shadow text-center">
          <h2 className="font-display text-lg font-bold text-[#393444] dark:text-[#F4EFE6]">
            No student Help-Desk messages in this view
          </h2>
          <p className="mt-1 text-sm text-[#6E677B] dark:text-[#B6AFC2]">
            Incoming 3-step inquiries from students will appear here for reply
            and moderation.
          </p>
        </section>
      ) : (
        <section className="space-y-4">
          {visibleMessages.map((msg) => {
            const student = userMap.get(msg.student_id);
            const studentName = student?.name || 'Registered Student';
            const studentIdentifier = student?.identifier || msg.student_id;
            const studentEmail = student?.email || '';
            const blockedRecord = student
              ? findBlockedRecord(student, blockedUsers)
              : findBlockedRecord(
                  {
                    id: msg.student_id,
                    email: '',
                    identifier: msg.student_id,
                    role: 'student',
                  },
                  blockedUsers
                );

            const relatedItem =
              msg.related_item_id !== 'general'
                ? itemMap.get(msg.related_item_id)
                : undefined;

            return (
              <article
                key={msg.id}
                className="bg-[#F8FCF9] dark:bg-[#19241E] rounded-3xl p-5 sm:p-6 border border-[#1F5E38]/20 dark:border-[#9BE3B6]/20 pastel-soft-shadow space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#393444]/10 dark:border-[#F4EFE6]/10">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#393444] dark:text-[#F4EFE6]">
                        {studentName}
                      </span>
                      <span className="text-xs font-mono-tabular text-[#6E677B] dark:text-[#B6AFC2]">
                        ({studentIdentifier})
                      </span>
                      {blockedRecord && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB]">
                          Blocked Student
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-md font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#E9DDFB]">
                        {msg.topic}
                      </span>
                      <span className="px-2 py-0.5 rounded-md font-semibold bg-[#FFE3D5] dark:bg-[#5E3223] text-[#7A3514] dark:text-[#FFD6C2]">
                        {msg.urgency_slot}
                      </span>
                      <span className="text-[#6E677B] dark:text-[#B6AFC2]">
                        Item: <strong>{msg.related_item_title}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {relatedItem && (
                      <button
                        type="button"
                        onClick={() => onViewItemDetails(relatedItem.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#223028] text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 cursor-pointer"
                      >
                        Inspect Item
                      </button>
                    )}

                    {!blockedRecord && (
                      <button
                        type="button"
                        onClick={() =>
                          onRequestBlockStudent({
                            userId: msg.student_id,
                            name: studentName,
                            identifier: studentIdentifier,
                            email: studentEmail,
                            contextLabel: 'Moderation from Help-Desk Message',
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F9E1EB] dark:bg-[#492836] text-[#7D1E3F] dark:text-[#F8B6CB] border border-[#8A2346]/20 cursor-pointer"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Report &amp; Block Student</span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#393444] dark:text-[#F4EFE6] bg-white dark:bg-[#223028] p-4 rounded-2xl border border-[#1F5E38]/15 leading-relaxed">
                  {msg.body}
                </p>

                {msg.replies.length > 0 && (
                  <div className="space-y-2">
                    {msg.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="p-3.5 rounded-2xl bg-[#DDF3E4]/80 dark:bg-[#1B3227] border border-[#1F5E38]/25 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[#174A2B] dark:text-[#9BE3B6] font-semibold">
                          <span>Help-Desk Official Reply</span>
                          <span className="font-mono-tabular">
                            {formatDateTime(reply.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[#174A2B] dark:text-[#E7F9EE]">
                          {reply.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => handleAuthorityReplySubmit(e, msg.id)}
                  className="pt-2 space-y-2"
                  noValidate
                >
                  {replyErrors[msg.id] && (
                    <p className="text-xs text-[#7D1E3F] dark:text-[#F8B6CB]">
                      {replyErrors[msg.id]}
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={replyDrafts[msg.id] || ''}
                      onChange={(e) => {
                        setReplyErrors((prev) => ({ ...prev, [msg.id]: '' }));
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [msg.id]: e.target.value,
                        }));
                      }}
                      placeholder="Write official Help-Desk reply to this student..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#223028] border border-[#1F5E38]/20 text-sm text-[#393444] dark:text-[#F4EFE6]"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#1F5E38] text-white hover:bg-[#174A2B] shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Send Reply</span>
                    </button>
                  </div>
                </form>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
