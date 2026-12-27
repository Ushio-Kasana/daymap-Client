import { useEffect, useMemo, useRef, useState } from "react";
import { errorText, fileNameFromPath, invoke, isTauri, listen, openExternal } from "../api";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import {
  decodeHtmlEntities,
  formatFullStamp,
  formatRelativeShort,
  parseDaymapDate,
  stripHtml,
} from "../dates";
import { Icon, type IconName } from "../icons";
import { mergeRecipientIds, parseSentTo } from "../messageRecipients";
import {
  senderColour,
  senderDisplayName,
  withSenderColour,
} from "../localProfile";
import type {
  CacheSettings,
  Dashboard,
  DaymapMessage,
  LocalProfile,
  MessageFolder,
  MessagePerson,
} from "../types";
import { useNarrowScreen } from "../useNarrowScreen";
import { t } from "../i18n";
import type { OverviewOpen } from "./Overview";
import { ColourSwatches } from "./ColourSwatches";
import { FileTypeBadge } from "./FileTypeBadge";
import { SenderLabel } from "./SenderLabel";

const DEFAULT_FOLDERS: MessageFolder[] = [
  { id: "1", title: "Inbox", folderType: 1, itemCount: 0 },
  { id: "2", title: "Sent", folderType: 2, itemCount: 0 },
  { id: "3", title: "Archived", folderType: 1, itemCount: 0 },
  { id: "10", title: "Email and SMS", folderType: 10, itemCount: 0 },
];

interface Attachment {
  id: number;
  name: string;
}

interface MessagesProps {
  dashboard: Dashboard;
  demo: boolean;
  /// A summary card or an Overview row asking for the inbox, or one message.
  focus?: OverviewOpen | null;
  obtaining: boolean;
  onMarkRead: (messageId: number) => void;
  onRefresh: () => void;
  profile: LocalProfile;
  onProfileChange: (profile: LocalProfile) => void;
  /// Changes when the user presses reload, which is when the folders and the
  /// open folder are asked for again instead of coming from the cache.
  reloadToken?: number;
}

export function Messages({
  dashboard,
  demo,
  focus,
  obtaining,
  onMarkRead,
  onRefresh,
  profile,
  onProfileChange,
  reloadToken,
}: MessagesProps) {
  const [folders, setFolders] = useState<MessageFolder[]>(DEFAULT_FOLDERS);
  const [folderId, setFolderId] = useState("1");
  const [folderMessages, setFolderMessages] = useState<DaymapMessage[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const narrow = useNarrowScreen();
  const [query, setQuery] = useState("");
  const [loadingFolder, setLoadingFolder] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);

  // A message tapped on Overview opens straight away, from the inbox, on both
  // the two-screen phone layout and the side-by-side desktop one.
  useEffect(() => {
    if (!focus) return;
    if (focus.kind !== "message" && focus.kind !== "messages") return;
    setFolderId("1");
    setSelectedId(focus.kind === "message" ? focus.id : null);
  }, [focus]);
  const [composeRecipients, setComposeRecipients] = useState<MessagePerson[]>([]);
  const [peopleFor, setPeopleFor] = useState<DaymapMessage | null>(null);
  // The People list is built from cached contacts, so it only exists while
  // contact caching is on. With it off there is nothing to show, so the button
  // is hidden entirely rather than opening an empty panel.
  // Sample data has no cache settings, but the People dialog can still list
  // the message's SentTo names, so it stays available there.
  const [contactsCached, setContactsCached] = useState(demo);

  useEffect(() => {
    if (demo || !isTauri()) return;
    let cancelled = false;
    void invoke<CacheSettings>("load_cache_settings")
      .then((settings) => {
        if (!cancelled) setContactsCached(settings.contacts);
      })
      .catch(() => {
        if (!cancelled) setContactsCached(false);
      });
    return () => {
      cancelled = true;
    };
  }, [demo]);

  // A reload is the only thing that asks for the folder list again; opening
  // Messages later in the same run uses what was saved.
  const appliedFoldersReload = useRef(reloadToken ?? 0);
  const appliedMessagesReload = useRef(reloadToken ?? 0);
  useEffect(() => {
    if (demo) return;
    const force = (reloadToken ?? 0) !== appliedFoldersReload.current;
    appliedFoldersReload.current = reloadToken ?? 0;
    let cancelled = false;
    void invoke<MessageFolder[]>("load_message_folders", { refresh: force })
      .then((loaded) => {
        if (!cancelled && loaded.length > 0) setFolders(loaded);
      })
      .catch(() => {
        // The built-in folders still make the inbox usable if this request fails.
      });
    return () => {
      cancelled = true;
    };
  }, [demo, reloadToken]);

  useEffect(() => {
    setFolderError(null);
    setReadError(null);
    if (folderId === "1") {
      setLoadingFolder(false);
      setFolderMessages([]);
      return;
    }
    if (demo) {
      setFolderMessages([]);
      setSelectedId(null);
      setLoadingFolder(false);
      return;
    }

    let cancelled = false;
    const forceMessages = (reloadToken ?? 0) !== appliedMessagesReload.current;
    appliedMessagesReload.current = reloadToken ?? 0;
    setLoadingFolder(true);
    setFolderMessages([]);
    setSelectedId(null);
    void (async () => {
      try {
        const loaded = await invoke<DaymapMessage[]>("load_folder_messages", {
          folderId,
          refresh: forceMessages,
        });
        if (cancelled) return;
        const sorted = sortMessages(loaded);
        setFolderMessages(sorted);
        setSelectedId(sorted[0]?.id ?? null);
      } catch (cause) {
        if (!cancelled) setFolderError(errorText(cause));
      } finally {
        if (!cancelled) setLoadingFolder(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [folderId, demo, reloadToken]);

  const availableFolders = folders.length > 0 ? folders : DEFAULT_FOLDERS;
  const folderTitle = (folder?: MessageFolder | null): string => {
    const title = folder?.title?.trim();
    return title ? t(title) : t("Folder");
  };
  const displayed = useMemo(
    () => sortMessages(folderId === "1" ? dashboard.messages : folderMessages),
    [dashboard.messages, folderId, folderMessages],
  );
  const selectedMessage = displayed.find((message) => message.id === selectedId) ?? null;
  const currentFolder =
    availableFolders.find((folder) => folder.id === folderId) ?? availableFolders[0];

  // On a phone the list and the message are separate screens, so nothing is
  // opened until the user taps a message.
  useEffect(() => {
    if (folderId !== "1") return;
    if (narrow) {
      if (selectedId !== null && !dashboard.messages.some((message) => message.id === selectedId)) {
        setSelectedId(null);
      }
      return;
    }
    if (selectedId !== null && dashboard.messages.some((message) => message.id === selectedId)) {
      return;
    }
    setSelectedId(dashboard.messages[0]?.id ?? null);
  }, [dashboard.messages, folderId, selectedId, narrow]);

  useEffect(() => {
    if (demo || !selectedMessage || selectedMessage.read) return;
    let cancelled = false;
    void (async () => {
      try {
        await invoke<MessagePerson[]>("load_message_recipients", {
          messageId: selectedMessage.id,
        });
        if (cancelled) return;
        if (folderId === "1") {
          onMarkRead(selectedMessage.id);
        } else {
          setFolderMessages((current) =>
            current.map((message) =>
              message.id === selectedMessage.id ? { ...message, read: true } : message,
            ),
          );
        }
      } catch (cause) {
        if (!cancelled) setReadError(errorText(cause));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, folderId, onMarkRead, selectedMessage]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return displayed;
    return displayed.filter(
      (message) =>
        decodeHtmlEntities(message.subject).toLowerCase().includes(term) ||
        (message.senderName ?? "").toLowerCase().includes(term) ||
        stripHtml(message.text, 500).toLowerCase().includes(term),
    );
  }, [displayed, query]);

  const selectFolder = (next: string) => {
    if (next === folderId) return;
    setFolderId(next);
    setSelectedId(null);
    setReadError(null);
    setFolderError(null);
  };

  const openCompose = (recipients: MessagePerson[] = []) => {
    setComposeRecipients(recipients);
    setComposing(true);
    if (!demo) {
      // Ensure older cache files get their message-thread participant index rebuilt.
      void invoke("sync_mailbox").catch(() => {});
    }
  };

  const closeCompose = () => {
    setComposing(false);
    setComposeRecipients([]);
  };

  let emptyIcon: IconName = "inbox";
  if (folderId === "2") emptyIcon = "sent";
  if (folderId === "3") emptyIcon = "archive";
  if (folderId === "10") emptyIcon = "mail";

  return (
    <div
      className={`messages-layout message-preview-${profile.messagePreview} ${
        selectedMessage ? "show-detail" : ""
      }`}
    >
      <section className="message-list-panel">
        <div className="message-controls">
          <div className="message-search-row">
            <div className="search-field">
              <Icon name="search" size={15} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Search messages")}
                aria-label={t("Search messages")}
              />
              {query && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setQuery("")}
                  aria-label={t("Clear search")}
                >
                  <Icon name="close" size={13} />
                </button>
              )}
            </div>
            <button
              type="button"
              className="compose-button"
              onClick={() => openCompose()}
              disabled={demo}
              title={demo ? t("Sending is disabled in sample mode") : t("New message")}
              aria-label={t("New message")}
            >
              <Icon name="compose" size={17} />
            </button>
          </div>

          <div className="folder-strip" role="tablist" aria-label={t("Message folders")}>
            {availableFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                role="tab"
                aria-selected={folder.id === folderId}
                className={`folder-chip ${folder.id === folderId ? "active" : ""}`}
                onClick={() => selectFolder(folder.id)}
              >
                <Icon name={folderIcon(folder)} size={13} />
                <span>{folderTitle(folder)}</span>
              </button>
            ))}
          </div>

          {(folderError || readError) && (
            <div className="inline-error" role="alert">
              <Icon name="warning" size={13} />
              <span>{folderError ?? readError}</span>
            </div>
          )}
        </div>

        <div className="message-list-scroll">
          {loadingFolder ? (
            <div className="message-list-loading">
              <span className="spinner" />
              <span>{t("Obtaining {folder}…", { folder: folderTitle(currentFolder) })}</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state small message-empty">
              <Icon name={emptyIcon} size={31} />
              <strong>
                {query
                  ? t("No matching messages")
                  : obtaining && folderId === "1"
                    ? t("Obtaining messages…")
                    : t("{folder} is empty", { folder: folderTitle(currentFolder) })}
              </strong>
              <span>
                {query
                  ? t("Try a different subject, sender or phrase.")
                  : obtaining && folderId === "1"
                    ? t("Daymap is still loading your inbox.")
                    : folderId === "2"
                      ? t("Messages you send will appear here.")
                      : folderId === "3"
                        ? t("Archived messages will appear here.")
                        : folderId === "10"
                          ? t("Messages sent by email and SMS will appear here.")
                          : t("Messages in this folder will appear here.")}
              </span>
            </div>
          ) : (
            filtered.map((message) => (
              <button
                key={message.id}
                type="button"
                className={`message-list-row ${message.id === selectedId ? "selected" : ""} ${
                  message.read ? "" : "unread"
                }`}
                onClick={() => setSelectedId(message.id)}
              >
                <span className={`unread-dot ${message.read ? "read" : ""}`} />
                <span className="message-list-copy">
                  <span className="message-list-meta">
                    <SenderLabel
                      name={message.senderName}
                      profile={profile}
                      user={dashboard.user}
                      variant="strong"
                    />
                    <span>{formatRelativeShort(parseDaymapDate(message.sentOn))}</span>
                  </span>
                  <span
                    className="message-list-subject"
                    title={decodeHtmlEntities(message.subject)}
                  >
                    {decodeHtmlEntities(message.subject)}
                  </span>
                  <span
                    className="message-list-preview"
                    title={stripHtml(message.text, 1_000) || undefined}
                  >
                    {stripHtml(message.text, 140) || t("No preview available.")}
                  </span>
                </span>
                <span className="message-row-flags">
                  {message.hasAttachments && <Icon name="paperclip" size={11} />}
                  {message.threadCount > 1 && (
                    <span className="thread-count">{message.threadCount}</span>
                  )}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="message-detail-panel">
        {selectedMessage && (
          <button
            type="button"
            className="mobile-back"
            onClick={() => setSelectedId(null)}
          >
            <Icon name="left" size={15} />
            <span>{t("All messages")}</span>
          </button>
        )}
        {selectedMessage ? (
          <MessageDetail
            message={selectedMessage}
            schoolCode={dashboard.user.schoolCode}
            demo={demo}
            onPeople={
              contactsCached ? () => setPeopleFor(selectedMessage) : undefined
            }
            onRefresh={onRefresh}
            profile={profile}
            onProfileChange={onProfileChange}
            user={dashboard.user}
          />
        ) : (
          <div className="empty-state">
            <Icon name="mail" size={38} />
            <strong>{t("Select a message")}</strong>
            <span>{t("Choose a message to read it here. Attachments open in Daymap.")}</span>
          </div>
        )}
      </section>

      {composing && (
        <ComposeModal
          demo={demo}
          profile={profile}
          initialRecipients={composeRecipients}
          onClose={closeCompose}
          onSent={() => {
            closeCompose();
            onRefresh();
          }}
        />
      )}

      {peopleFor && (
        <PeopleModal
          message={peopleFor}
          demo={demo}
          onClose={() => setPeopleFor(null)}
          onCompose={(recipients) => {
            setPeopleFor(null);
            openCompose(recipients);
          }}
        />
      )}
    </div>
  );
}

interface MessageDetailProps {
  message: DaymapMessage;
  schoolCode?: string | null;
  demo: boolean;
  notice?: boolean;
  onPeople?: () => void;
  onRefresh?: () => void;
  profile?: LocalProfile;
  onProfileChange?: (profile: LocalProfile) => void;
  user?: Dashboard["user"];
}

export function MessageDetail({
  message,
  schoolCode,
  demo,
  notice = false,
  onPeople,
  onRefresh,
  profile,
  onProfileChange,
  user,
}: MessageDetailProps) {
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attaching, setAttaching] = useState(false);
  const [colourOpen, setColourOpen] = useState(false);

  useEffect(() => {
    setReplyText("");
    setSendError(null);
    setColourOpen(false);
  }, [message.id]);

  const sender = senderDisplayName(user, profile, message.senderName);
  const colour = profile ? senderColour(profile, message.senderName) : "";
  const subject = decodeHtmlEntities(message.subject);
  const body = stripHtml(message.text, 200_000) || t("This message has no text.");
  const allowReply = !notice && Boolean(onRefresh);
  const meta = [message.sentTo, formatFullStamp(parseDaymapDate(message.sentOn))]
    .filter(Boolean)
    .join(" · ");

  const openInDaymap = () => {
    const code = (schoolCode ?? "").toLowerCase();
    if (!code) return;
    void openExternal(
      `https://${code}.daymap.net/daymap/coms/message.aspx?id=${message.id}`,
    );
  };

  const attach = async () => {
    if (demo || attaching) return;
    setSendError(null);
    try {
      const picked = await openDialog({
        multiple: true,
        directory: false,
        title: t("Attach files"),
      });
      const paths = Array.isArray(picked) ? picked : picked ? [picked] : [];
      if (paths.length === 0) return;
      setAttaching(true);
      const next = [...attachments];
      for (const path of paths) {
        const id = await invoke<number>("upload_message_attachment", { path });
        next.push({ id, name: fileNameFromPath(path) });
        setAttachments([...next]);
      }
    } catch (cause) {
      setSendError(errorText(cause));
    } finally {
      setAttaching(false);
    }
  };

  const sendReply = async () => {
    const clean = replyText.trim();
    if ((!clean && attachments.length === 0) || !onRefresh || sending) return;
    setSending(true);
    setSendError(null);
    try {
      await invoke("send_reply", {
        text: clean,
        messageId: message.id,
        attachmentIds: attachments.map((file) => file.id),
      });
      setReplyText("");
      setAttachments([]);
      onRefresh();
    } catch (cause) {
      setSendError(errorText(cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="message-detail">
      <div className="message-detail-scroll">
        <div className="message-detail-inner">
          <div className="message-detail-head">
            <div
              className="avatar detail-avatar"
              style={colour ? { background: colour } : undefined}
            >
              {initialsFromName(sender)}
            </div>
            <div className="message-detail-meta">
              <strong>{sender}</strong>
              <span>{meta || "Daymap"}</span>
            </div>
            <div className="message-detail-actions">
              {!notice && profile && onProfileChange && (
                <button
                  type="button"
                  className="secondary-button compact sender-colour-button"
                  onClick={() => setColourOpen((open) => !open)}
                  aria-expanded={colourOpen}
                  title={t("Set a colour for {name}", { name: sender })}
                >
                  <span
                    className={`colour-dot ${colour ? "" : "empty"}`}
                    style={colour ? { background: colour } : undefined}
                  />
                  <span>{t("Colour")}</span>
                </button>
              )}
              {!notice && !message.read && <span className="pill unread-pill">{t("UNREAD")}</span>}
              {!notice && message.sentTo && onPeople && (
                <button
                  type="button"
                  className="secondary-button compact"
                  onClick={onPeople}
                  title={t("See everyone this message was sent to")}
                >
                  <Icon name="people" size={13} />
                  <span>{t("People")}</span>
                </button>
              )}
            </div>
          </div>

          {!notice && profile && onProfileChange && colourOpen && (
            <div className="sender-colour-panel">
              <span>
                {t("Colour for")} <strong>{sender}</strong>
              </span>
              <ColourSwatches
                label={t("Colour for {name}", { name: sender })}
                value={colour}
                onPick={(next) => {
                  if (profile && onProfileChange) {
                    onProfileChange(
                      withSenderColour(profile, message.senderName, next),
                    );
                  }
                }}
              />
            </div>
          )}

          <h2 className="message-detail-subject" title={subject}>
            {subject}
          </h2>

          <div className="message-detail-divider" />

          <div className="message-body">{body}</div>

          {message.hasAttachments && (
            <div className="attachment-note">
              <Icon name="paperclip" size={15} />
              <span>{t("This message has attachments. Open it in Daymap to view them.")}</span>
            </div>
          )}

          <div className="message-detail-footer">
            <button
              type="button"
              className="secondary-button"
              onClick={openInDaymap}
              disabled={!schoolCode}
            >
              <Icon name="external" size={14} />
              <span>{t("Open in Daymap")}</span>
            </button>
          </div>
        </div>
      </div>

      {allowReply && (
        <div className="reply-composer">
          <div className="reply-heading">
            <span>
              <Icon name="reply" size={14} />
              {t("Reply")}
            </span>
            {sending && <span className="spinner" />}
          </div>
          <textarea
            className="reply-textarea"
            value={replyText}
            onChange={(event) => setReplyText(event.target.value)}
            placeholder={t("Write a reply…")}
            aria-label={t("Reply text")}
          />
          <div className="attach-row">
            <button
              type="button"
              className="link-button attach-button"
              onClick={() => void attach()}
              disabled={demo || attaching}
            >
              <Icon name="paperclip" size={13} />
              <span>{attaching ? t("Uploading…") : t("Attach files")}</span>
            </button>
            {attachments.map((file) => (
              <span key={file.id} className="attachment-chip">
                {profile && <FileTypeBadge name={file.name} profile={profile} />}
                {file.name}
                <button
                  type="button"
                  aria-label={t("Remove {name}", { name: file.name })}
                  onClick={() =>
                    setAttachments((current) =>
                      current.filter((item) => item.id !== file.id),
                    )
                  }
                >
                  <Icon name="close" size={10} />
                </button>
              </span>
            ))}
          </div>
          {sendError && (
            <div className="inline-error">
              <Icon name="warning" size={13} />
              <span>{sendError}</span>
            </div>
          )}
          <div className="reply-actions">
            <span>{t("Replying to {name}", { name: sender })}</span>
            <button
              type="button"
              className="small-primary"
              onClick={() => void sendReply()}
              disabled={demo || sending || (!replyText.trim() && attachments.length === 0)}
            >
              {sending ? t("Sending…") : t("Send Reply")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ComposeModal({
  demo,
  profile,
  initialRecipients,
  onClose,
  onSent,
}: {
  demo: boolean;
  profile?: LocalProfile;
  initialRecipients: MessagePerson[];
  onClose: () => void;
  onSent: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MessagePerson[]>([]);
  const [recipients, setRecipients] = useState<MessagePerson[]>(initialRecipients);
  const [text, setText] = useState("");
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [peopleVersion, setPeopleVersion] = useState(0);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attaching, setAttaching] = useState(false);

  useEffect(() => {
    if (demo) return;
    let active = true;
    let stop = () => {};
    void listen<boolean>("people-updated", () => {
      if (active) setPeopleVersion((value) => value + 1);
    }).then((unlisten) => {
      if (active) stop = unlisten;
      else unlisten();
    });
    return () => {
      active = false;
      stop();
    };
  }, [demo]);

  useEffect(() => {
    const term = query.trim();
    setResults([]);
    if (demo || term.length < 3) {
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    setError(null);
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const found = await invoke<MessagePerson[]>("search_contacts", { term });
          if (!cancelled) setResults(found);
        } catch (cause) {
          if (!cancelled) setError(errorText(cause));
        } finally {
          if (!cancelled) setSearching(false);
        }
      })();
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [demo, peopleVersion, query]);

  const add = (person: MessagePerson) => {
    if (recipients.some((recipient) => recipient.id === person.id)) return;
    setRecipients((current) => [...current, person]);
    setQuery("");
    setResults([]);
  };

  const attach = async () => {
    if (demo || attaching) return;
    setError(null);
    try {
      const picked = await openDialog({
        multiple: true,
        directory: false,
        title: t("Attach files"),
      });
      const paths = Array.isArray(picked) ? picked : picked ? [picked] : [];
      if (paths.length === 0) return;
      setAttaching(true);
      const next = [...attachments];
      for (const path of paths) {
        const id = await invoke<number>("upload_message_attachment", { path });
        next.push({ id, name: fileNameFromPath(path) });
        setAttachments([...next]);
      }
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setAttaching(false);
    }
  };

  const canSend =
    !sending &&
    !demo &&
    recipients.length > 0 &&
    (text.trim().length > 0 || attachments.length > 0);

  const send = async () => {
    if (!canSend) return;
    setSending(true);
    setError(null);
    try {
      await invoke("send_new_message", {
        text: text.trim(),
        contactIds: recipients.map((recipient) => recipient.id),
        attachmentIds: attachments.map((file) => file.id),
      });
      onSent();
    } catch (cause) {
      setError(errorText(cause));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-card compose-modal" role="dialog" aria-modal="true" aria-labelledby="compose-title">
        <div className="modal-head">
          <div>
            <h2 id="compose-title">{t("New Message")}</h2>
            <p>{t("Send a message through Daymap.")}</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("Close")}>
            <Icon name="close" size={17} />
          </button>
        </div>

        <div className="modal-body compose-body">
          {demo && (
            <div className="inline-note">
              <Icon name="info" size={14} />
              <span>{t("Sending is disabled in sample mode.")}</span>
            </div>
          )}

          <label className="compose-label">{t("To")}</label>
          {recipients.length > 0 && (
            <div className="contact-chips">
              {recipients.map((recipient) => (
                <span key={recipient.id} className="contact-chip">
                  {recipient.title}
                  <button
                    type="button"
                    onClick={() =>
                      setRecipients((current) =>
                        current.filter((person) => person.id !== recipient.id),
                      )
                    }
                    aria-label={t("Remove {name}", { name: recipient.title })}
                  >
                    <Icon name="close" size={10} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="search-field contact-search">
            <Icon name="search" size={14} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Add contacts by name (minimum 3 characters)")}
              aria-label={t("Search contacts")}
              disabled={demo}
            />
            {searching && <span className="spinner" />}
          </div>

          {results.length > 0 && (
            <div className="contact-results">
              {results
                .filter(
                  (person) =>
                    !recipients.some((recipient) => recipient.id === person.id),
                )
                .slice(0, 8)
                .map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    className="contact-result"
                    onClick={() => add(person)}
                  >
                    <span className="avatar person-avatar">{initialsFromName(person.title)}</span>
                    <span>
                      <strong>{person.title}</strong>
                      <small>{t("{type} · ID {id}", { type: person.typeLabel, id: person.id })}</small>
                    </span>
                    <Icon name="plus" size={15} />
                  </button>
                ))}
            </div>
          )}
          {!searching &&
            query.trim().length >= 3 &&
            !demo &&
            results.every((person) =>
              recipients.some((recipient) => recipient.id === person.id),
            ) && <span className="compose-hint">{t("No matching contacts.")}</span>}

          <label className="compose-label" htmlFor="compose-message">
            {t("Message")}
          </label>
          <textarea
            id="compose-message"
            className="compose-textarea"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t("Write your message…")}
          />

          <div className="attach-row">
            <button
              type="button"
              className="link-button attach-button"
              onClick={() => void attach()}
              disabled={demo || attaching}
            >
              <Icon name="paperclip" size={13} />
              <span>{attaching ? t("Uploading…") : t("Attach files")}</span>
            </button>
            {attachments.map((file) => (
              <span key={file.id} className="attachment-chip">
                {profile && <FileTypeBadge name={file.name} profile={profile} />}
                {file.name}
                <button
                  type="button"
                  aria-label={t("Remove {name}", { name: file.name })}
                  onClick={() =>
                    setAttachments((current) =>
                      current.filter((item) => item.id !== file.id),
                    )
                  }
                >
                  <Icon name="close" size={10} />
                </button>
              </span>
            ))}
          </div>

          {error && (
            <div className="inline-error">
              <Icon name="warning" size={13} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <span>{t("{count} characters", { count: text.length })}</span>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              {t("Cancel")}
            </button>
            <button
              type="button"
              className="small-primary"
              onClick={() => void send()}
              disabled={!canSend}
            >
              {sending ? t("Sending…") : t("Send")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PeopleModal({
  message,
  demo,
  onClose,
  onCompose,
}: {
  message: DaymapMessage;
  demo: boolean;
  onClose: () => void;
  onCompose: (recipients: MessagePerson[]) => void;
}) {
  const [initial] = useState(() => parseSentTo(message.sentTo ?? ""));
  const [people, setPeople] = useState<MessagePerson[]>(initial.people);
  const [audience, setAudience] = useState<string | null>(initial.audience);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(
    initial.people.length === 0 && !initial.audience,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Daymap's message carries the audience as free text; the thread endpoint
    // returns no contact records, so this is the reliable source. The live call
    // is only used to swap in real contact ids when the school does return them.
    const parsed = parseSentTo(message.sentTo ?? "");
    setPeople(parsed.people);
    setAudience(parsed.audience);
    setSelectedIds(new Set());
    setQuery("");
    setError(null);
    setLoading(parsed.people.length === 0 && !parsed.audience);
    if (demo) {
      if (parsed.people.length === 0 && !parsed.audience) {
        setError(t("Recipient details are unavailable in sample mode."));
      }
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const loaded = await invoke<MessagePerson[]>("load_message_recipients", {
          messageId: message.id,
        });
        if (!cancelled) {
          setPeople((current) => mergeRecipientIds(current, loaded));
          setError(null);
        }
      } catch (cause) {
        if (!cancelled && parsed.people.length === 0 && !parsed.audience) {
          setError(errorText(cause));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [demo, message.id, message.sentTo]);

  const sorted = useMemo(
    () =>
      [...people].sort((left, right) =>
        left.title.localeCompare(right.title),
      ),
    [people],
  );
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return sorted;
    return sorted.filter(
      (person) =>
        person.title.toLowerCase().includes(term) ||
        person.typeLabel.toLowerCase().includes(term) ||
        String(person.id).includes(term),
    );
  }, [query, sorted]);
  const allSelected = people.length > 0 && selectedIds.size === people.length;
  const selected = sorted.filter((person) => selectedIds.has(person.id));
  // Recipients with no contact id can be shown but cannot start a message:
  // Daymap needs a real contact id to address it.
  const selectedHasSynthetic = selected.some((person) => person.id < 0);

  const toggle = (id: number) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-card people-modal" role="dialog" aria-modal="true" aria-labelledby="people-title">
        <div className="modal-head">
          <div>
            <h2 id="people-title">{t("People")}</h2>
            <p>{t("Who this message was sent to")}</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("Close")}>
            <Icon name="close" size={17} />
          </button>
        </div>

        <div className="modal-body people-body">
          {audience && (
            <div className="people-audience">
              <span className="avatar person-avatar">
                <Icon name="people" size={14} />
              </span>
              <span className="people-audience-copy">
                <strong>{audience}</strong>
                <small>{t("Audience recorded by Daymap")}</small>
              </span>
            </div>
          )}
          {loading ? (
            <div className="message-list-loading">
              <span className="spinner" />
              <span>{t("Loading people…")}</span>
            </div>
          ) : error ? (
            <div className="inline-error">
              <Icon name="warning" size={14} />
              <span>{error}</span>
            </div>
          ) : people.length === 0 ? (
            audience ? (
              <p className="compose-hint people-audience-note">
                {t("Daymap doesn't provide the individual names for this audience.")}
              </p>
            ) : (
              <div className="empty-state small">
                <Icon name="people" size={30} />
                <strong>{t("No people returned")}</strong>
                <span>{t("Daymap didn't provide the recipient list for this message.")}</span>
              </div>
            )
          ) : (
            <>
              <div className="search-field">
                <Icon name="search" size={14} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("Search people")}
                  aria-label={t("Search people")}
                />
              </div>
              <div className="people-summary">
                <span>
                  {t("{count} recipients", { count: people.length })}
                  {selectedIds.size > 0
                    ? ` · ${t("{count} selected", { count: selectedIds.size })}`
                    : ""}
                </span>
                <button
                  type="button"
                  className="link-button"
                  onClick={() =>
                    setSelectedIds(
                      allSelected ? new Set() : new Set(people.map((person) => person.id)),
                    )
                  }
                >
                  {allSelected ? t("Clear All") : t("Select All")}
                </button>
              </div>
              <div className="people-list">
                {filtered.map((person) => {
                  const checked = selectedIds.has(person.id);
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className={`people-row ${checked ? "selected" : ""}`}
                      onClick={() => toggle(person.id)}
                    >
                      <span className={`check-circle ${checked ? "checked" : ""}`}>
                        {checked && <Icon name="check" size={11} />}
                      </span>
                      <span className="avatar person-avatar">
                        {initialsFromName(person.title)}
                      </span>
                      <span className="people-copy">
                        <strong>{person.title}</strong>
                        <small>
                          {person.typeLabel}
                          {person.id > 0 ? ` · ${t("ID {id}", { id: person.id })}` : ""}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {!loading && !error && people.length > 0 && (
          <div className="modal-footer">
            <span>
              {t("{count} selected", { count: selectedIds.size })}
              {selectedHasSynthetic ? ` · ${t("Some names have no contact id")}` : ""}
            </span>
            <button
              type="button"
              className="small-primary"
              onClick={() => onCompose(selected)}
              disabled={selected.length === 0 || demo || selectedHasSynthetic}
              title={
                selectedHasSynthetic
                  ? t("These names were listed without a contact id, so they can't be messaged from here.")
                  : undefined
              }
            >
              <Icon name="compose" size={13} />
              {t("Message Selected")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function sortMessages(messages: DaymapMessage[]): DaymapMessage[] {
  return [...messages].sort(
    (left, right) =>
      (parseDaymapDate(right.sentOn)?.getTime() ?? 0) -
      (parseDaymapDate(left.sentOn)?.getTime() ?? 0),
  );
}

function folderIcon(folder: MessageFolder): IconName {
  const title = folder.title.toLowerCase();
  if (title.includes("sent")) return "sent";
  if (title.includes("archiv")) return "archive";
  if (title.includes("email") || title.includes("sms")) return "mail";
  return "inbox";
}

function initialsFromName(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => word[0]?.toUpperCase() ?? "").join("") || "DM";
}
