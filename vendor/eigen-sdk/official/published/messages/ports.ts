// Published by the messages module (plan/phase-module-repos.md R5): the types of the ports it gives
// (messages.chat, messages.live, messages.call-contexts, messages.call-log) and the domain types the
// core and other modules read through them. Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/messages/ (published.spec). The core's $lib/ports/messages
// re-exports it (one source).
/**
 * Ports Messages provides (plan/phase-module-releases.md §11): types only. Messages' domain types
 * the core reads through them live here (modules/messages re-exports them), so the core's co-workers,
 * shell and Calls compile against one definition without importing the module.
 *
 * The ports:
 * - `messages.chat`: reads as a person or co-worker under Messages' own access rules (canUse), the
 *   member directory, the sidebar's unread seed and the bell's mentions.
 * - `messages.live`: this process's live parts, the stream hub's frames and the typing board.
 * - `messages.call-contexts`: who may be in a DM/channel call (plan/video-calls.md §2).
 * - `messages.call-log`: the call line a finished DM/channel call leaves.
 */

export type ConversationKind = 'channel' | 'dm'

export type Conversation = {
  id: string
  kind: ConversationKind
  /** Channels only. */
  name: string | null
  topic: string
  private: boolean
  archived: boolean
  dmKey: string | null
  createdBy: string
  createdAt: Date
}

export type CallOutcome = 'ended' | 'missed' | 'declined'

/**
 * A call line's structured data (plan/video-calls.md §2): rendered as
 * "Call, 4 min" / "Missed call" — never a free-text body parsed later.
 * `durationSeconds` is set exactly when the call was answered (`ended`).
 */
export type CallSummary = { callId: string; outcome: CallOutcome; durationSeconds: number | null }

export type Message = {
  id: string
  conversationId: string
  authorId: string
  body: string
  parentId: string | null
  /** The message this one quotes ("Reply"); always in the same conversation. */
  replyToId: string | null
  createdAt: Date
  editedAt: Date | null
  deletedAt: Date | null
  /** A call line (empty body); null for every ordinary message. */
  call: CallSummary | null
  /**
   * Who actually wrote it when that was AI (wish 49a4c24a): the brain acting for the author
   * (assistant) or an AI co-worker posting as itself. Recorded from the principal at post
   * time, never from the content; null/absent = typed by the author themselves.
   */
  sentBy?: SentBy | null
  /** The summary of a voice message's transcript (its body); an edit of the body drops it. */
  voiceSummary?: string | null
}

/** The AI that wrote a message (the principal at post time): its kind and agent id. */
export type SentBy = { kind: 'assistant' | 'coworker'; agentId: string | null }

export type Person = {
  id: string
  name: string
  email: string
  /** The profile picture route (P-5), or null/absent before the person adds one. */
  image?: string | null
  /** A person or an AI co-worker (plan/phase-ai-coworkers.md); the live directory always sets it. */
  kind?: 'human' | 'coworker'
}

export type AccessLevel = 'view' | 'edit'

export type ReactionDto = { emoji: string; userIds: string[]; names: string[] }
export type AttachmentDto = {
  fileId: string
  name: string
  mime: string
  size: number
  image: boolean
  /** A Drive file shared as a link (Contribute 80e2808a): shown as a card; who may open it is the Drive's. */
  link: boolean
}
/** A voice message's recording (served by /api/messages/messages/[id]/voice/[fileId]). */
export type VoiceClipDto = { fileId: string; mime: string; size: number; durationMs: number }

export type MessageDto = {
  id: string
  conversationId: string
  authorId: string
  authorName: string
  /** The author's profile picture route (P-5), null without one. */
  authorImage: string | null
  /** A person or an AI co-worker (plan/phase-ai-coworkers.md §6: co-workers' messages carry an AI mark). A former member reads as a person. */
  authorKind: 'human' | 'coworker'
  body: string
  createdAt: string
  editedAt: string | null
  deleted: boolean
  /** The thread's parent (replies only). */
  parentId: string | null
  /** Top-level messages: live replies in its thread and the latest one's time. */
  replyCount: number
  lastReplyAt: string | null
  /** Who replied in the thread, most recent first (at most three — the summary's avatars). */
  replierIds: string[]
  reactions: ReactionDto[]
  /** Ordinary files (voice recordings are in `voice`, not here). */
  attachments: AttachmentDto[]
  /** The dictated recording(s) of a voice message, whose transcript is the body; empty otherwise. */
  voice: VoiceClipDto[]
  /** The summary of a voice message's transcript, written shortly after posting; null when there is none (short or older ones). */
  voiceSummary: string | null
  /** A call line ("Call, 4 min" / "Missed call"); null for ordinary messages and deleted ones. */
  call: CallSummary | null
  /** The quoted original ("Reply"); null when this message quotes nothing. */
  replyTo: ReplyQuote | null
  /** Written by AI (wish 49a4c24a: the chat shows "Sent by AI"); null when the author typed it. */
  sentBy: SentBy | null
}

export type ConversationSummary = {
  id: string
  kind: 'channel' | 'dm'
  /** Channel name, or the other participants' names for a DM. */
  title: string
  topic: string
  private: boolean
  unread: number
  /** DM participants (empty for channels). */
  memberIds: string[]
  /** A group chat its members named (the title is that name, not the people). */
  named: boolean
}

export type MessagePage = { messages: MessageDto[]; hasMore: boolean }

/** One frame of /api/messages/stream (and of the hub a co-worker hears as). */
export type StreamFrame =
  | {
      id: number
      event: 'message'
      data: {
        action: 'created' | 'edited' | 'deleted' | 'reacted'
        message: MessageDto
        /** Replies: the thread's first message with its fresh reply count. */
        parent: MessageDto | null
        unread: number
      }
    }
  | { id: number; event: 'conversation'; data: { conversation: ConversationSummary } }
  | { id: number; event: 'read'; data: { conversationId: string; unread: number } }

/** A person's mention for the notification bell (notifications.inbox). */
export type Mention = {
  messageId: string
  conversationId: string
  parentId: string | null
  /** `#channel` as the person sees it. */
  where: string
  author: { id: string; name: string }
  body: string
  at: string
}

/** The sidebar's Messages counter: each conversation's unread and the event id it was read at. */
export type MessagesUnreadSeed = { cursor: number; byConversation: Record<string, number> }

export type Typist = { userId: string; threadRootId: string | null }
/** Everyone writing in one conversation (empty: nobody any more). */
export type TypingFrame = { conversationId: string; typists: Typist[] }
export type TypingEntry = { conversationId: string } & Typist

/** "<name> is typing…": this process's board (start returns the stop). */
export type TypingBoardPort = {
  start(entry: TypingEntry): () => void
  /** Whether this writer is writing anywhere right now. */
  busy(userId: string): boolean
  subscribe(fn: (f: TypingFrame) => void): () => void
}

export type CoworkerPresenceStatus = 'available' | 'busy' | 'capped' | 'paused'

export type CoworkerPresencePort = {
  /** Each co-worker's status by user id (absent: removed, shown as paused). */
  statuses(): Promise<Map<string, CoworkerPresenceStatus>>
  /** Called when a status may have changed (switched on/off, a turn started or ended); returns unsubscribe. */
  subscribe(onChange: () => void): () => void
}

/** `messages.chat`: Messages' reads under its own access rules. */
export type MessagesChat = {
  isId(v: string): boolean
  getConversation(id: string): Promise<Conversation | null>
  getMessage(id: string): Promise<Message | null>
  memberIds(conversationId: string): Promise<string[]>
  listPeople(): Promise<Person[]>
  /** The person's company role (null: not a member). */
  role(userId: string): Promise<'owner' | 'admin' | 'member' | null>
  /** Every channel (archived ones too). */
  listChannels(): Promise<Conversation[]>
  /** The DMs this person is in. */
  listDmsFor(userId: string): Promise<Conversation[]>
  /** Whether the person may see (view) or post to (edit) the conversation. */
  canUse(userId: string, c: Conversation, level?: AccessLevel): Promise<boolean>
  /** The ids of the conversations among these the person may see (view) or post to (edit): canUse for each, in a few reads. */
  usableAmong(userId: string, cs: readonly Conversation[], level?: AccessLevel): Promise<Set<string>>
  /** A page of the conversation as the reader sees it (throws when they may not). */
  listMessages(readerId: string, conversationId: string, opts?: { beforeId?: string | null; limit?: number }): Promise<MessagePage>
  /** A thread as the reader sees it (throws when they may not). */
  listThread(readerId: string, parentId: string): Promise<{ parent: MessageDto; replies: MessageDto[] }>
  /** The sidebar counter's seed for this person. */
  unreadSeed(userId: string): Promise<MessagesUnreadSeed>
  /** The person's mentions for the bell. */
  mentionsOf(userId: string): Promise<Mention[]>
}

/** What a listener needs of the messages hub: a person's (or co-worker's) frames. */
export type MessageFrames = {
  subscribe(userId: string, send: (frame: StreamFrame) => void): () => void
}

/** `messages.live`: this process's hub (LISTEN ee_messages) and typing board. */
export type MessagesLive = {
  hub(): Promise<MessageFrames>
  typing(): TypingBoardPort
}

/** A call's conversation as Calls sees it. */
export type CallContext = {
  /** "#general", or the DM's people ("Ann Example, Ben Example"). */
  title: string
  /** Everyone who may be in this conversation's call (the actor included). */
  memberIds: string[]
}

/** `messages.call-contexts`: who may be in a DM/channel call (plan/video-calls.md §2). */
export type MessagesCallContexts = {
  /** The conversation as `actorId` may start a call in it (they may post there), or null — not found and forbidden look the same. */
  open(actorId: string, kind: ConversationKind, contextId: string): Promise<CallContext | null>
  /** Whether the person may be in this conversation's call right now. */
  isMember(userId: string, kind: ConversationKind, contextId: string): Promise<boolean>
}

/** How a DM/channel call ended, for the conversation's history. */
export type CallEnded = {
  callId: string
  contextKind: ConversationKind
  contextId: string
  /** Who started the call (the history line's author). */
  startedBy: string
  outcome: CallOutcome
  /** From the first answer to the end, whole seconds; set exactly when answered (`ended`). */
  durationSeconds: number | null
  endedAt: Date
}

/** `messages.call-log`: a finished DM/channel call becomes one call line, once per call. Meetings are not told. */
export type MessagesCallLog = {
  callEnded(ended: CallEnded): Promise<void>
}
export type MessagesCalls = { contexts: MessagesCallContexts; log: MessagesCallLog }

// ── Quoted replies (the stored quote in every message DTO; the rule is modules/messages/quote.ts) ──

export type QuoteAttachment = { kind: 'voice' | 'image' | 'file'; label: string; count: number }

/** A quoted original as every client gets it (null fields once the original is deleted). */
export type ReplyQuote = {
  id: string
  /** The original's thread parent (a quote of a thread reply opens that thread). */
  parentId: string | null
  deleted: boolean
  authorId: string | null
  authorName: string | null
  snippet: string
  attachment: QuoteAttachment | null
  /** The original is a call line. */
  call: boolean
}
