import React, { useEffect, useState } from "react";
import { useI18n } from "../utils/i18n";

function getTimeLeftToMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export const DealsCountdown: React.FC = () => {
  const { t } = useI18n();
  const [time, setTime] = useState(getTimeLeftToMidnight);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTime(getTimeLeftToMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const boxClass =
    "min-w-[38px] h-[34px] px-1.5 rounded-[7px] bg-sale text-on-sale font-extrabold text-[14px] tabular-nums inline-flex items-center justify-center";

  return (
    <div
      className="flex items-center gap-2 shrink-0"
      aria-live="off"
      aria-label={`${t.dealsEndsIn} ${time.hours}:${time.minutes}:${time.seconds}`}
    >
      <span className="text-[12.5px] font-bold text-muted hidden sm:inline">
        {t.dealsEndsIn}
      </span>
      <div className="flex items-center gap-1" dir="ltr">
        <span className={boxClass} title={t.hours}>
          {time.hours}
        </span>
        <span className="font-bold text-ink" aria-hidden="true">
          :
        </span>
        <span className={boxClass} title={t.minutes}>
          {time.minutes}
        </span>
        <span className="font-bold text-ink" aria-hidden="true">
          :
        </span>
        <span className={boxClass} title={t.seconds}>
          {time.seconds}
        </span>
      </div>
    </div>
  );
};
