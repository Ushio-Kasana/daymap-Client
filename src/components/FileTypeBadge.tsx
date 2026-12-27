import { useEffect, useState } from "react";
import { invoke, isTauri } from "../api";
import { t } from "../i18n";
import {
  fileExtension,
  fileTypeFor,
  normalizeExtension,
  type FileType,
} from "../fileTypes";
import type { LocalProfile } from "../types";

// Daymap sometimes lists a file without its extension. The type is then read
// once from the server and kept for the session, so the badge says ZIP rather
// than FILE after the first look.
const extensionHints = new Map<number, string>();

/// The coloured box itself, with no lookup, so the Appearance preview can draw
/// one for any type.
export function FileTypePill({
  type,
  title,
}: {
  type: FileType;
  title?: string;
}) {
  return (
    <span
      className="file-type-badge"
      style={{
        color: type.colour,
        background: `${type.colour}1f`,
        borderColor: `${type.colour}52`,
      }}
      title={
        title ??
        (type.extension
          ? t("{ext} file", { ext: type.extension.toUpperCase() })
          : t("File type unknown"))
      }
    >
      {type.label}
    </span>
  );
}

/// The badge for a file listed in Tasks, the timetable or a class page.
export function FileTypeBadge({
  name,
  fileId,
  extension,
  profile,
}: {
  name: string;
  fileId?: number | null;
  /// The type the file list sent, when it sent one.
  extension?: string | null;
  profile: Pick<LocalProfile, "fileTypeColours">;
}) {
  const known = fileExtension(name) || normalizeExtension(extension ?? "");
  const [hint, setHint] = useState<string>(() =>
    !known && fileId != null ? extensionHints.get(fileId) ?? "" : "",
  );

  useEffect(() => {
    if (known || fileId == null || !isTauri()) return;
    if (extensionHints.has(fileId)) {
      setHint(extensionHints.get(fileId) ?? "");
      return;
    }
    let cancelled = false;
    void invoke<string>("file_extension_hint", { fileId })
      .then((value) => {
        const extension = fileExtension(`file.${value}`) || extensionHints.get(fileId) || "";
        extensionHints.set(fileId, extension);
        if (!cancelled) setHint(extension);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [known, fileId]);

  return <FileTypePill type={fileTypeFor(profile, name, hint || extension)} />;
}
