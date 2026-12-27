import { useEffect, useState } from "react";
import {
  decodeHtmlEntities,
  formatRelativeShort,
  parseDaymapDate,
  stripHtml,
} from "../dates";
import { Icon } from "../icons";
import { formatNumber, t } from "../i18n";
import type { Dashboard, DaymapMessage } from "../types";
import { useNarrowScreen } from "../useNarrowScreen";
import { MessageDetail } from "./Messages";

export function Notices({
  dashboard,
  demo,
  obtaining,
}: {
  dashboard: Dashboard;
  demo: boolean;
  obtaining: boolean;
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const narrow = useNarrowScreen();

  // On a phone the list and the notice are separate screens, so nothing is
  // opened until the user taps a notice.
  useEffect(() => {
    if (narrow) {
      if (selectedId !== null && !dashboard.notices.some((notice) => notice.id === selectedId)) {
        setSelectedId(null);
      }
      return;
    }
    if (selectedId !== null && dashboard.notices.some((notice) => notice.id === selectedId)) {
      return;
    }
    setSelectedId(dashboard.notices[0]?.id ?? null);
  }, [dashboard.notices, selectedId, narrow]);

  const selectedNotice =
    dashboard.notices.find((notice) => notice.id === selectedId) ?? null;

  return (
    <div className={`notices-layout ${selectedNotice ? "show-detail" : ""}`}>
      <section className="notice-list-panel">
        <div className="notice-list-heading">
          <span>{t("School notices")}</span>
          <span>{formatNumber(dashboard.notices.length)}</span>
        </div>
        <div className="notice-list-scroll">
          {dashboard.notices.length === 0 ? (
            <div className="empty-state small message-empty">
              <Icon name="notices" size={31} />
              <strong>{obtaining ? t("Obtaining notices…") : t("No notices yet")}</strong>
              <span>
                {obtaining
                  ? t("Daymap is still loading school notices.")
                  : t("Bulletins and announcements from your school will appear here.")}
              </span>
            </div>
          ) : (
            dashboard.notices.map((notice) => (
              <NoticeCard
                key={notice.id}
                notice={notice}
                selected={notice.id === selectedId}
                onClick={() => setSelectedId(notice.id)}
              />
            ))
          )}
        </div>
      </section>

      <section className="message-detail-panel">
        {selectedNotice && (
          <button
            type="button"
            className="mobile-back"
            onClick={() => setSelectedId(null)}
          >
            <Icon name="left" size={15} />
            <span>{t("All notices")}</span>
          </button>
        )}
        {selectedNotice ? (
          <MessageDetail
            message={selectedNotice}
            schoolCode={dashboard.user.schoolCode}
            demo={demo}
            user={dashboard.user}
            notice
          />
        ) : (
          <div className="empty-state">
            <Icon name="notices" size={38} />
            <strong>{t("School notices")}</strong>
            <span>{t("Bulletins and announcements from your school appear here.")}</span>
          </div>
        )}
      </section>
    </div>
  );
}

function NoticeCard({
  notice,
  selected,
  onClick,
}: {
  notice: DaymapMessage;
  selected: boolean;
  onClick: () => void;
}) {
  const subject = decodeHtmlEntities(notice.subject);

  return (
    <button
      type="button"
      className={`notice-card ${selected ? "selected" : ""}`}
      onClick={onClick}
    >
      <span className="notice-card-top">
        <span>{notice.senderName || t("School")}</span>
        <span>{formatRelativeShort(parseDaymapDate(notice.sentOn))}</span>
      </span>
      <strong title={subject}>{subject}</strong>
      <span
        className="notice-preview"
        title={stripHtml(notice.text, 1_000) || undefined}
      >
        {stripHtml(notice.text, 160) || t("No preview available.")}
      </span>
      {notice.hasAttachments && (
        <span className="notice-attachment">
          <Icon name="paperclip" size={11} />
          {t("Attachments")}
        </span>
      )}
    </button>
  );
}
