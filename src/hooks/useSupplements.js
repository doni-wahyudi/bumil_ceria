import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getSupplementSettings,
  saveSupplementSettings,
  getSupplementTakenIds,
  toggleSupplementTaken,
  getSupplementLogs,
  getSupplementChangeEventName,
} from '../utils/storage';
import { formatLocalYMD } from '../utils/pregnancyCalc';
import { buildReminderList } from '../data/supplementData';

const EMPTY_SETTINGS = { enabled: {}, times: {}, custom: [] };

/**
 * Shared supplement reminder state. Every instance listens to the same change event, so the
 * Home card, the Suplemen page, and the global reminder toast stay in sync without a context.
 */
export function useSupplements(trimesterNumber = 1) {
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [takenIds, setTakenIds] = useState([]);
  const [history, setHistory] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [todayStr, setTodayStr] = useState(() => formatLocalYMD(new Date()));

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const today = formatLocalYMD(new Date());
      const [nextSettings, nextTaken, logs] = await Promise.all([
        getSupplementSettings(),
        getSupplementTakenIds(today),
        getSupplementLogs(),
      ]);
      if (cancelled) return;
      setTodayStr(today);
      setSettings(nextSettings);
      setTakenIds(nextTaken);
      setHistory(logs);
      setLoaded(true);
    }
    load();

    const eventName = getSupplementChangeEventName();
    const onChange = () => {
      load();
    };
    window.addEventListener(eventName, onChange);
    // Roll over to the new local day without requiring a reload
    const interval = setInterval(() => {
      if (formatLocalYMD(new Date()) !== todayStr) load();
    }, 60000);
    return () => {
      cancelled = true;
      window.removeEventListener(eventName, onChange);
      clearInterval(interval);
    };
  }, [todayStr]);

  const reminders = useMemo(
    () => buildReminderList(settings, trimesterNumber),
    [settings, trimesterNumber],
  );
  const activeReminders = useMemo(() => reminders.filter((r) => r.enabled), [reminders]);
  const doneCount = activeReminders.filter((r) => takenIds.includes(r.id)).length;

  const toggleTaken = useCallback(async (id) => {
    const day = formatLocalYMD(new Date());
    const ids = await toggleSupplementTaken(day, id);
    setTakenIds(ids);
  }, []);

  const updateSettings = useCallback(
    async (mutate) => {
      const next = mutate({
        enabled: { ...settings.enabled },
        times: { ...settings.times },
        custom: [...settings.custom],
      });
      setSettings(next);
      await saveSupplementSettings(next);
    },
    [settings],
  );

  const setEnabled = useCallback(
    (id, value) => updateSettings((s) => ({ ...s, enabled: { ...s.enabled, [id]: value } })),
    [updateSettings],
  );

  const setTime = useCallback(
    (id, time) => updateSettings((s) => ({ ...s, times: { ...s.times, [id]: time } })),
    [updateSettings],
  );

  const addCustom = useCallback(
    ({ name, dose, time }) => {
      const id = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      return updateSettings((s) => ({
        ...s,
        custom: [...s.custom, { id, name, dose, time }],
        enabled: { ...s.enabled, [id]: true },
        times: { ...s.times, [id]: time },
      }));
    },
    [updateSettings],
  );

  const removeCustom = useCallback(
    (id) =>
      updateSettings((s) => {
        const enabled = { ...s.enabled };
        const times = { ...s.times };
        delete enabled[id];
        delete times[id];
        return { ...s, custom: s.custom.filter((c) => c.id !== id), enabled, times };
      }),
    [updateSettings],
  );

  return {
    loaded,
    todayStr,
    settings,
    reminders,
    activeReminders,
    takenIds,
    history,
    doneCount,
    totalCount: activeReminders.length,
    toggleTaken,
    setEnabled,
    setTime,
    addCustom,
    removeCustom,
  };
}
