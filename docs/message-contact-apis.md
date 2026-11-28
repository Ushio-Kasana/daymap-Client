# Where contact, student and parent details come from

The client does not call a parent-specific endpoint. Parent and student names arrive from the
same three message/contact responses the mobile site uses, and the client removes parents
before showing or saving anything. This note lists the endpoints and fields so that filtering
is easy to audit.

Every request below goes to the school's own API host, discovered at sign-in from
`https://<school>.daymap.net/daymap/dws/discover.ashx` (the `api` field), with:

- `Authorization: Bearer <access token>`
- `DaymapClientId: <client id>` (`ApiClient` requests only)
- `api-version=3.0` (`ApiClient` requests only; the portal paths do not take it)

## 1. Directory search — `contacts/find`

Used by `messages::search_contacts` (when a term is typed) and `messages::directory_people`
(empty filter, full directory during mailbox sync). This is the same endpoint the Daymap
website uses for recipient search, and the only one that reliably contains staff.

```text
GET {api_base}/contacts/find?filter=<term>&api-version=3.0
```

The response array is read from `Contacts`, `contacts`, `Results`, `results`, `Items` or
`items`. Each entry is normalised by `normalize_person` in `src-tauri/src/messages.rs`:

| Field | Keys read |
| --- | --- |
| id | `ContactID`, `ContactId`, `contactID`, `contactId`, `PersonID`, `PersonId`, `personID`, `personId`, `ID`, `Id`, `id` |
| name | `DisplaynameSurname`, `DisplayNameSurname`, else `Firstname` + `Surname`, else `Displayname`, `DisplayName`, `Name` |
| type | `ContactType`, `PersonType`, `Type`, `ContactTypeName`, `PersonTypeName` |

## 2. Who a message was sent to — the message's `SentTo` text

The portal itself does not keep a contact array for a message's audience. Each message carries
`SentTo` as one string, with names separated by `"; "` (the student portal splits it on that
separator and renders the parts as chips). The client uses this as the authoritative recipient
source for the People dialog and seeds its cache from it.

Some entries are broadcast labels rather than names, for example
`1753 people from School`, `Everyone in your class` or `All parents`. The client shows these as
an audience card at the top of the dialog and never turns them into a selectable recipient.
Daymap resolves that membership on the server and does not return it for a sent message, so
the individual people cannot be listed; there is also no group identifier in `SentTo` to feed
`contacts/group/recipients`. Individual names are listed whenever `SentTo` contains them, and
any structured recipient records the thread endpoint returns replace the text-derived ones. The thread endpoint below is still
read for structured recipients when a school returns them, and those replace the text-derived
names (real contact ids allow starting a new message from the dialog).

## 3. Message thread participants — `/lms/api/coms/message/{id}/thread`

Used by `messages::load_recipients` for the People list and to record who a thread included.
This is where student and parent names come from when the directory result is staff-only:
thread participants can be anyone the message was sent to.

```text
GET {api_base}/lms/api/coms/message/{messageId}/thread
```

The response is a list of messages (`Messages`, `messages`, `Items`, `items`). The recipient
list may sit on the thread object itself or on each message, under `Recipients`, `People`,
`Contacts`, `To`, `RecipientNames`, `MessageRecipients` or their camelCase equivalents (see
`RECIPIENT_KEYS` in `messages.rs`). Entries are normalised like a directory entry. A school
that returns plain names instead of contact objects still gets a People list: names are split
on commas and semicolons and kept under a stable negative id. Those entries are display-only,
because Daymap needs a real contact id to address a new message.

## 4. Mailbox listings — `/lms/api/coms/folders` and `/lms/api/coms/folder/{id}`

Used by `messages::load_folders` and `messages::load_folder_pages`; the dashboard's
`messages/folder` call returns the same message shape.

```text
GET {api_base}/lms/api/coms/folders
GET {api_base}/lms/api/coms/folder/{folderId}?page=<n>&msgsPerPage=100
```

Per-message fields read by `api::normalize_messages`: `MessageID`/`ID`, `Subject`, `Text`,
`SenderName`, `SentOn`, `ThreadCount`, `HasAttachments`, `Read`, `SentTo`, `Priority`.
`SenderName` and `SentTo` are Daymap's own free text, not contact records.

## How a person gets a type label

`person_type_label_from` in `messages.rs` maps the API value to the label used by the UI and
by the parent filter:

| API value | Label |
| --- | --- |
| numeric `ContactType` / `PersonType` / `Type` = 1 | Staff |
| = 2 | Student |
| = 3 | Parent |
| any other numeric code | Contact |
| text containing `student` | Student |
| text containing `parent` | Parent |
| text containing `staff` or `teacher` | Staff |

Daymap can send both `PersonType` (role: 1 Staff, 2 Student, 3 Parent) and `ContactType` (profile
kind: Contact/Emergency) on one entry. `person_type_label_from` checks `PersonType` first, then
`ContactType`, so the role is not replaced by the profile kind. Recipients known only from a
`SentTo` name are labelled `Recipient` until the cached directory or a real thread participant
supplies Student/Staff/Parent.
| anything else | Contact |

## What the client keeps

- `cache::retain_visible` drops every entry where `MessagePerson::is_parent` is true, both
  when contact data is written and when the cache is read back.
- `auth::search_contacts` applies the same filter to the `contacts/find` response, so a parent
  never appears as a recipient suggestion even with contact caching off.
- `auth::load_message_recipients` filters thread participants, so the People list and the
  recipient names recorded in the cache contain staff and students only.
- Mailbox sync seeds `thread_people` from each message's `SentTo` names, then replaces them
  with real contact records when the thread endpoint returns any. This is why the People
  dialog can list recipients even when the thread response has none.
- `offline-cache.json` therefore stores only staff/student entries under `people` and
  `thread_people`; existing parent entries are removed the next time the cache is read or the
  contact switch is changed. `SentTo` names carry no contact type, so they are kept as
  `Contact` entries with a negative id. Broadcast labels (a count of people, `Everyone…`,
  `All…`, whole/entire school) are skipped because they are not people.
- Message subjects, bodies and the `SenderName`/`SentTo` text are not filtered: a parent can
  still be named inside a message's own content.

## Caveat

These keys are what the client reads, not a published Daymap contract. If a school returns
different field names, `person_type_label_from` falls back to `Contact`; unclassified entries
are kept (only explicit `Parent` entries are removed) so a differently coded directory does
not become empty. A parent misclassified as `Contact` would not be filtered.
