import { senderColour, senderDisplayName } from "../localProfile";
import type { DaymapUser, LocalProfile } from "../types";

/// A sender's name with the colour tag they were given on this computer. When
/// the message was sent by the signed-in user, their local display name is
/// used instead of the name Daymap returned.
export function SenderLabel({
  name,
  profile,
  user,
  variant = "span",
}: {
  name?: string | null;
  profile: LocalProfile;
  user?: DaymapUser | null;
  variant?: "span" | "strong";
}) {
  const colour = senderColour(profile, name);
  const label = senderDisplayName(user, profile, name);
  const style = colour ? { color: colour } : undefined;
  const content = (
    <>
      {colour && (
        <span
          className="sender-tag"
          style={{ background: colour }}
          aria-hidden="true"
        />
      )}
      {label}
    </>
  );

  return variant === "strong" ? (
    <strong style={style}>{content}</strong>
  ) : (
    <span style={style}>{content}</span>
  );
}
