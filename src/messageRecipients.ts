import type { MessagePerson } from "./types";

export interface SentToRecipients {
  /// A broadcast label such as "1753 people from School" or "Everyone in your
  /// class". Daymap records it instead of the individual people, who are only
  /// resolved on the server.
  audience: string | null;
  people: MessagePerson[];
}

/// Daymap stores a message's audience as one string with "; " between entries,
/// for example "Rivas, Ari; Tanaka, Marlow". Some entries name individual
/// people; others are broadcast labels. Both are kept, separately.
export function parseSentTo(sentTo: string): SentToRecipients {
  const seen = new Set<string>();
  const people: MessagePerson[] = [];
  let audience: string | null = null;
  for (const raw of sentTo.split(/;\s*/)) {
    const name = raw.trim();
    if (!name) continue;
    if (isAudienceLabel(name)) {
      audience ??= name;
      continue;
    }
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    people.push({
      id: syntheticRecipientId(name),
      title: name,
      typeLabel: "Recipient",
    });
  }
  return { audience, people };
}

/// "1753 people from School", "Everyone in your class", "All parents". These
/// are audience descriptions, not the name of a person or group row to select.
export function isAudienceLabel(name: string): boolean {
  const text = name.trim();
  return (
    /\b\d[\d,]*\s+people\b/i.test(text) ||
    /^everyone\b/i.test(text) ||
    /^all\b/i.test(text) ||
    /^(whole|entire)\s+school\b/i.test(text)
  );
}

/// Swaps the text-derived entries for real contact ids when the school's
/// thread response names the same person.
export function mergeRecipientIds(
  seeded: MessagePerson[],
  loaded: MessagePerson[],
): MessagePerson[] {
  const merged = [...seeded];
  for (const person of loaded) {
    const index = merged.findIndex(
      (existing) =>
        existing.title.trim().toLowerCase() ===
        person.title.trim().toLowerCase(),
    );
    if (index >= 0) merged[index] = person;
    else merged.push(person);
  }
  return merged;
}

function syntheticRecipientId(name: string): number {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) | 0;
  }
  return -Math.max(1, Math.abs(hash));
}
