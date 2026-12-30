"use client";

import { useState } from "react";
import { browserNotificationsSupported, playChime, requestNotificationPermission } from "../../../alerts/notify";
import { useAppearanceStore } from "../../../store/appearance-store";
import { ColorField } from "../../settings/color-field";
import { SettingRow, SettingSection, ToggleRow } from "../../settings/setting-row";

export function AlertsTab() {
  const alerts = useAppearanceStore((state) => state.appearance.alerts);
  const update = useAppearanceStore((state) => state.update);
  const [blocked, setBlocked] = useState(false);

  return (
    <div className="space-y-6">
      <SettingSection title="On the chart">
        <SettingRow label="Alert line colour">
          <ColorField label="Alert line colour" value={alerts.lineColor} onChange={(lineColor) => update("alerts", { lineColor })} />
        </SettingRow>
      </SettingSection>
      <SettingSection title="When an alert fires">
        <ToggleRow label="Play a sound" checked={alerts.sound} onChange={(sound) => update("alerts", { sound })}>
          <button type="button" onClick={playChime} className="text-[0.6875rem] text-fg-subtle hover:text-fg">
            Preview
          </button>
        </ToggleRow>
        <ToggleRow
          label="Browser notification"
          hint={
            blocked
              ? "Your browser blocked notifications. Allow them in its site settings, then try again."
              : "Shows a system notification even when this tab is in the background"
          }
          checked={alerts.browserNotification}
          onChange={async (enabled) => {
            if (!enabled) return update("alerts", { browserNotification: false });
            const granted = browserNotificationsSupported() && (await requestNotificationPermission());
            setBlocked(!granted);
            update("alerts", { browserNotification: granted });
          }}
        />
      </SettingSection>
      <p className="rounded-xl bg-surface-subtle px-3.5 py-3 text-[0.75rem] leading-relaxed text-fg-muted">
        Alerts are checked while Mychart is open in a browser tab. The symbol on your chart is checked on every price update. Other symbols are checked when their prices refresh, and not while their market is closed.
      </p>
    </div>
  );
}
