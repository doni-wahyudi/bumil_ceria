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
import {
  buildReminderList,
  getLowStockReminders,
  normalizeStockEntry,
} from '../data/supplementData';

const EMPTY_SETTINGS = { enabled: {}, times: {}, custom: [], stock: {}, brands: {} };

/**
 * Shared supplement reminder & stock state. Every instance listens to the same change event,
 * so Home, Suplemen, and the global reminder toast stay in sync without a context.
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
  const lowStockReminders = useMemo(() => getLowStockReminders(reminders), [reminders]);
  const trackedStockReminders = useMemo(
    () => reminders.filter((r) => r.stock?.isTracked),
    [reminders],
  );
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
        stock: { ...(settings.stock || {}) },
        brands: { ...(settings.brands || {}) },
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

  const setBrand = useCallback(
    (id, brandName) =>
      updateSettings((s) => {
        const clean = String(brandName || '').trim();
        const nextBrands = { ...(s.brands || {}) };
        if (clean) nextBrands[id] = clean;
        else delete nextBrands[id];
        return { ...s, brands: nextBrands };
      }),
    [updateSettings],
  );

  const setStock = useCallback(
    (id, stockPatch) =>
      updateSettings((s) => {
        const existing = s.stock?.[id] || {
          count: 0,
          unit: 'tablet',
          perDose: 1,
          remindAt: 5,
        };
        const merged = normalizeStockEntry({
          ...existing,
          ...stockPatch,
          updatedAt: new Date().toISOString(),
        });
        if (!merged) return s;
        return {
          ...s,
          stock: {
            ...s.stock,
            [id]: merged,
          },
        };
      }),
    [updateSettings],
  );

  const adjustStock = useCallback(
    (id, delta) =>
      updateSettings((s) => {
        const existing = s.stock?.[id];
        if (!existing) return s;
        const nextCount = Math.max(0, Math.round((Number(existing.count || 0) + delta) * 10) / 10);
        return {
          ...s,
          stock: {
            ...s.stock,
            [id]: {
              ...existing,
              count: nextCount,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      }),
    [updateSettings],
  );

  const removeStock = useCallback(
    (id) =>
      updateSettings((s) => {
        const nextStock = { ...(s.stock || {}) };
        delete nextStock[id];
        return { ...s, stock: nextStock };
      }),
    [updateSettings],
  );

  const addCustom = useCallback(
    ({ name, brand = '', dose = '', time = '08:00', initialStock, remindAt, unit, perDose = 1, source = 'manual' }) => {
      const cleanName = String(name || '').trim();
      const cleanBrand = String(brand || '').trim();
      if (!cleanName) return Promise.resolve(null);
      const id = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      return updateSettings((s) => {
        const nextStock = { ...(s.stock || {}) };
        const nextBrands = { ...(s.brands || {}) };
        if (cleanBrand) nextBrands[id] = cleanBrand;
        const parsedCount = Number(initialStock);
        const parsedPerDose = Number(perDose);
        if (initialStock !== '' && initialStock !== undefined && initialStock !== null && Number.isFinite(parsedCount) && parsedCount >= 0) {
          const normalized = normalizeStockEntry({
            count: parsedCount,
            unit: unit || 'tablet',
            perDose: Number.isFinite(parsedPerDose) && parsedPerDose >= 0.5 ? parsedPerDose : 1,
            remindAt: remindAt !== '' && remindAt !== undefined && remindAt !== null ? Number(remindAt) : 5,
            updatedAt: new Date().toISOString(),
          });
          if (normalized) nextStock[id] = normalized;
        }
        return {
          ...s,
          custom: [...s.custom, { id, name: cleanName, brand: cleanBrand, dose: String(dose || '').trim(), time, source }],
          enabled: { ...s.enabled, [id]: true },
          times: { ...s.times, [id]: time },
          stock: nextStock,
          brands: nextBrands,
        };
      }).then(() => id);
    },
    [updateSettings],
  );

  const removeCustom = useCallback(
    (id) =>
      updateSettings((s) => {
        const enabled = { ...s.enabled };
        const times = { ...s.times };
        const stock = { ...(s.stock || {}) };
        const brands = { ...(s.brands || {}) };
        delete enabled[id];
        delete times[id];
        delete stock[id];
        delete brands[id];
        return { ...s, custom: s.custom.filter((c) => c.id !== id), enabled, times, stock, brands };
      }),
    [updateSettings],
  );

  return {
    loaded,
    todayStr,
    settings,
    reminders,
    activeReminders,
    lowStockReminders,
    trackedStockReminders,
    takenIds,
    history,
    doneCount,
    totalCount: activeReminders.length,
    toggleTaken,
    setEnabled,
    setTime,
    setBrand,
    setStock,
    adjustStock,
    removeStock,
    addCustom,
    removeCustom,
  };
}
