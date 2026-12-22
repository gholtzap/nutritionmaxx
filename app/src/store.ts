import { create } from 'zustand';
import type { NutrientFruit, NutrientKey, ItemCategory, SortConfig, ViewId, ItemType, PlanEntry, SavedDietAudit, PersonalizationSettings, HealthGoal, ActivityLevel, LifeStage, DietaryPattern, HistamineSensitivity } from './types';
import { DEFAULT_VISIBLE_COLUMNS } from './utils/nutrition-meta';
import { DEFAULT_SCORE_NUTRIENTS } from './utils/score-defaults';
import { loadFruits } from './utils/parse-csv';
import type { DietaryPreference, DietaryPreferences } from './utils/dietary';
import { DEFAULT_PREFERENCES } from './utils/dietary';
import type { UserProfile } from './utils/daily-values';
import { validDailyValue } from './utils/daily-values';
import type { StorePreferenceFields } from './utils/preferences-sync';
import { DEFAULT_PERSONALIZATION } from './utils/personalized-score';
import { validPlanEntries } from './utils/preferences';

interface AppState {
  fruits: NutrientFruit[];
  loading: boolean;
  error: string | null;

  activeView: ViewId;
  searchQuery: string;
  selectedType: ItemType | null;
  selectedCategories: Set<ItemCategory>;
  sort: SortConfig;
  visibleColumns: Set<NutrientKey>;
  selectedFruit: NutrientFruit | null;
  comparisonFruits: NutrientFruit[];
  showDailyValue: boolean;
  showPerServing: boolean;
  sidebarCollapsed: boolean;

  planEntries: PlanEntry[];
  lockedPlanEntries: Set<string>;
  currentDietAuditEntries: PlanEntry[];
  savedDietAudits: SavedDietAudit[];
  budgetTolerance: number;
  setBudgetTolerance: (value: number) => void;
  lockedNutrients: Set<NutrientKey>;
  toggleLockedNutrient: (key: NutrientKey) => void;
  clearLockedNutrients: () => void;

  scoreNutrients: Set<NutrientKey>;
  toggleScoreNutrient: (key: NutrientKey) => void;
  setScoreNutrientGroup: (keys: NutrientKey[], included: boolean) => void;
  resetScoreNutrients: () => void;

  dietaryPreferences: DietaryPreferences;
  toggleDietaryPreference: (key: DietaryPreference) => void;
  clearDietaryPreferences: () => void;

  histamineSensitivity: HistamineSensitivity;
  setHistamineSensitivity: (level: HistamineSensitivity) => void;

  blockedFoods: Set<string>;
  blockFood: (name: string) => void;
  unblockFood: (name: string) => void;
  clearBlockedFoods: () => void;

  userProfile: UserProfile | null;
  customDailyValues: Partial<Record<NutrientKey, number>>;
  setUserProfile: (profile: UserProfile | null) => void;
  setCustomDailyValue: (key: NutrientKey, value: number | null) => void;
  clearCustomDailyValues: () => void;
  clearUserProfile: () => void;

  personalization: PersonalizationSettings;
  setPersonalization: (settings: PersonalizationSettings) => void;
  setHealthGoals: (goals: HealthGoal[]) => void;
  setActivityLevel: (level: ActivityLevel) => void;
  setLifeStage: (stage: LifeStage) => void;
  setDietaryPattern: (pattern: DietaryPattern) => void;
  clearPersonalization: () => void;

  fetchFruits: () => Promise<void>;
  setActiveView: (view: ViewId) => void;
  setSearchQuery: (query: string) => void;
  setSelectedType: (type: ItemType | null) => void;
  setSelectedCategories: (categories: ItemCategory[]) => void;
  toggleCategory: (category: ItemCategory) => void;
  setSort: (sort: SortConfig) => void;
  toggleColumn: (key: NutrientKey) => void;
  setColumnGroup: (keys: NutrientKey[], visible: boolean) => void;
  setSelectedFruit: (fruit: NutrientFruit | null) => void;
  setComparisonFruits: (fruits: NutrientFruit[]) => void;
  toggleComparisonFruit: (fruit: NutrientFruit) => void;
  removeComparisonFruit: (name: string) => void;
  clearComparison: () => void;
  toggleDailyValue: () => void;
  togglePerServing: () => void;
  toggleSidebar: () => void;

  addPlanEntry: (name: string) => void;
  removePlanEntry: (name: string) => void;
  setPlanEntryServings: (name: string, servingsPerWeek: number) => void;
  togglePlanEntryLock: (name: string) => void;
  clearPlan: () => void;
  setPlanEntries: (entries: PlanEntry[]) => void;
  addDietAuditEntry: (name: string) => void;
  removeDietAuditEntry: (name: string) => void;
  setDietAuditEntryServings: (name: string, servingsPerWeek: number) => void;
  clearDietAuditEntries: () => void;
  setDietAuditEntries: (entries: PlanEntry[]) => void;
  saveDietAudit: (audit: Omit<SavedDietAudit, 'id' | 'createdAt'>) => void;
  deleteSavedDietAudit: (id: string) => void;
  loadSavedDietAudit: (id: string) => void;

  _loadPreferences: (prefs: StorePreferenceFields) => void;
}

export const MAX_COMPARISON_FOODS = 6;

export const useStore = create<AppState>((set, get) => ({
  fruits: [],
  loading: false,
  error: null,

  activeView: 'home',
  searchQuery: '',
  selectedType: null,
  selectedCategories: new Set(),
  sort: { key: 'name', direction: 'asc' },
  visibleColumns: new Set(DEFAULT_VISIBLE_COLUMNS),
  selectedFruit: null,
  comparisonFruits: [],
  showDailyValue: true,
  showPerServing: true,
  sidebarCollapsed: false,

  planEntries: (() => {
    try {
      const entries = JSON.parse(localStorage.getItem('planEntries') ?? '[]');
      return validPlanEntries(entries) ? entries : [];
    } catch {
      return [];
    }
  })(),
  lockedPlanEntries: new Set(),
  currentDietAuditEntries: (() => {
    try {
      const stored = localStorage.getItem('currentDietAuditEntries');
      if (stored) return JSON.parse(stored) as PlanEntry[];
    } catch {
      return [];
    }
    return [];
  })(),
  savedDietAudits: (() => {
    try {
      const stored = localStorage.getItem('savedDietAudits');
      if (stored) return JSON.parse(stored) as SavedDietAudit[];
    } catch {
      return [];
    }
    return [];
  })(),

  budgetTolerance: (() => {
    try {
      const stored = localStorage.getItem('budgetTolerance');
      if (stored) {
        const val = parseInt(stored, 10);
        if (val >= 1 && val <= 10) return val;
      }
    } catch {
      return 10;
    }
    return 10;
  })(),

  setBudgetTolerance: (value) => {
    localStorage.setItem('budgetTolerance', String(value));
    set({ budgetTolerance: value });
  },

  lockedNutrients: (() => {
    try {
      const stored = localStorage.getItem('lockedNutrients');
      if (stored) return new Set<NutrientKey>(JSON.parse(stored));
    } catch {
      return new Set<NutrientKey>();
    }
    return new Set<NutrientKey>();
  })(),

  toggleLockedNutrient: (key) =>
    set((state) => {
      const next = new Set(state.lockedNutrients);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      localStorage.setItem('lockedNutrients', JSON.stringify([...next]));
      return { lockedNutrients: next };
    }),

  clearLockedNutrients: () => {
    localStorage.removeItem('lockedNutrients');
    set({ lockedNutrients: new Set<NutrientKey>() });
  },

  scoreNutrients: (() => {
    try {
      const stored = localStorage.getItem('scoreNutrients');
      if (stored) return new Set<NutrientKey>(JSON.parse(stored));
    } catch {
      return new Set<NutrientKey>(DEFAULT_SCORE_NUTRIENTS);
    }
    return new Set<NutrientKey>(DEFAULT_SCORE_NUTRIENTS);
  })(),

  toggleScoreNutrient: (key) =>
    set((state) => {
      const next = new Set(state.scoreNutrients);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      localStorage.setItem('scoreNutrients', JSON.stringify([...next]));
      return { scoreNutrients: next };
    }),

  setScoreNutrientGroup: (keys, included) =>
    set((state) => {
      const next = new Set(state.scoreNutrients);
      for (const k of keys) {
        if (included) {
          next.add(k);
        } else {
          next.delete(k);
        }
      }
      localStorage.setItem('scoreNutrients', JSON.stringify([...next]));
      return { scoreNutrients: next };
    }),

  resetScoreNutrients: () => {
    localStorage.removeItem('scoreNutrients');
    set({ scoreNutrients: new Set<NutrientKey>(DEFAULT_SCORE_NUTRIENTS) });
  },

  dietaryPreferences: (() => {
    try {
      const stored = localStorage.getItem('dietaryPreferences');
      if (stored) return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
    return { ...DEFAULT_PREFERENCES };
  })(),

  toggleDietaryPreference: (key) =>
    set((state) => {
      const next = { ...state.dietaryPreferences, [key]: !state.dietaryPreferences[key] };
      localStorage.setItem('dietaryPreferences', JSON.stringify(next));
      return { dietaryPreferences: next };
    }),

  clearDietaryPreferences: () => {
    localStorage.removeItem('dietaryPreferences');
    set({ dietaryPreferences: { ...DEFAULT_PREFERENCES } });
  },

  histamineSensitivity: (() => {
    try {
      const stored = localStorage.getItem('histamineSensitivity');
      if (stored && ['off', 'mild', 'moderate', 'strict'].includes(stored)) return stored as HistamineSensitivity;
    } catch {
      return 'off' as HistamineSensitivity;
    }
    return 'off' as HistamineSensitivity;
  })(),

  setHistamineSensitivity: (level) => {
    localStorage.setItem('histamineSensitivity', level);
    set({ histamineSensitivity: level });
  },

  blockedFoods: (() => {
    try {
      const stored = localStorage.getItem('blockedFoods');
      if (stored) return new Set<string>(JSON.parse(stored));
    } catch {
      return new Set<string>();
    }
    return new Set<string>();
  })(),

  blockFood: (name) =>
    set((state) => {
      const next = new Set(state.blockedFoods);
      next.add(name);
      localStorage.setItem('blockedFoods', JSON.stringify([...next]));
      return { blockedFoods: next };
    }),

  unblockFood: (name) =>
    set((state) => {
      const next = new Set(state.blockedFoods);
      next.delete(name);
      localStorage.setItem('blockedFoods', JSON.stringify([...next]));
      return { blockedFoods: next };
    }),

  clearBlockedFoods: () => {
    localStorage.removeItem('blockedFoods');
    set({ blockedFoods: new Set<string>() });
  },

  userProfile: (() => {
    try {
      const stored = localStorage.getItem('userProfile');
      if (stored) return JSON.parse(stored) as UserProfile;
    } catch {
      return null;
    }
    return null;
  })(),

  customDailyValues: (() => {
    try {
      const stored = localStorage.getItem('customDailyValues');
      if (stored) {
        const values = JSON.parse(stored) as Partial<Record<NutrientKey, number>>;
        return Object.fromEntries(Object.entries(values).filter(([, value]) => validDailyValue(value)));
      }
    } catch {
      return {};
    }
    return {};
  })(),

  setUserProfile: (profile) => {
    if (profile) {
      localStorage.setItem('userProfile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('userProfile');
    }
    set({ userProfile: profile });
  },

  setCustomDailyValue: (key, value) =>
    set((state) => {
      const next = { ...state.customDailyValues };
      if (value === null) {
        delete next[key];
      } else {
        next[key] = value;
      }
      localStorage.setItem('customDailyValues', JSON.stringify(next));
      return { customDailyValues: next };
    }),

  clearCustomDailyValues: () => {
    localStorage.removeItem('customDailyValues');
    set({ customDailyValues: {} });
  },

  clearUserProfile: () => {
    localStorage.removeItem('userProfile');
    set({ userProfile: null });
  },

  personalization: (() => {
    try {
      const stored = localStorage.getItem('personalization');
      if (stored) return { ...DEFAULT_PERSONALIZATION, ...JSON.parse(stored) };
    } catch {
      return { ...DEFAULT_PERSONALIZATION };
    }
    return { ...DEFAULT_PERSONALIZATION };
  })(),

  setPersonalization: (settings) => {
    localStorage.setItem('personalization', JSON.stringify(settings));
    set({ personalization: settings });
  },

  setHealthGoals: (goals) =>
    set((state) => {
      const next = { ...state.personalization, healthGoals: goals };
      localStorage.setItem('personalization', JSON.stringify(next));
      return { personalization: next };
    }),

  setActivityLevel: (level) =>
    set((state) => {
      const next = { ...state.personalization, activityLevel: level };
      localStorage.setItem('personalization', JSON.stringify(next));
      return { personalization: next };
    }),

  setLifeStage: (stage) =>
    set((state) => {
      const next = { ...state.personalization, lifeStage: stage };
      localStorage.setItem('personalization', JSON.stringify(next));
      return { personalization: next };
    }),

  setDietaryPattern: (pattern) =>
    set((state) => {
      const next = { ...state.personalization, dietaryPattern: pattern };
      localStorage.setItem('personalization', JSON.stringify(next));
      return { personalization: next };
    }),

  clearPersonalization: () => {
    localStorage.removeItem('personalization');
    set({ personalization: { ...DEFAULT_PERSONALIZATION } });
  },

  fetchFruits: async () => {
    if (get().fruits.length > 0 || get().loading) return;
    set({ loading: true, error: null });
    try {
      const fruits = await loadFruits();
      set({ fruits, loading: false });
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Failed to load data',
        loading: false,
      });
    }
  },

  setActiveView: (view) => set({ activeView: view, selectedFruit: null }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setSelectedType: (type) => set({ selectedType: type, selectedCategories: new Set() }),

  setSelectedCategories: (categories) => set({ selectedCategories: new Set(categories) }),

  toggleCategory: (category) =>
    set((state) => {
      const next = new Set(state.selectedCategories);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return { selectedCategories: next };
    }),

  setSort: (sort) => set({ sort }),

  toggleColumn: (key) =>
    set((state) => {
      const next = new Set(state.visibleColumns);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return { visibleColumns: next };
    }),

  setColumnGroup: (keys, visible) =>
    set((state) => {
      const next = new Set(state.visibleColumns);
      for (const k of keys) {
        if (visible) {
          next.add(k);
        } else {
          next.delete(k);
        }
      }
      return { visibleColumns: next };
    }),

  setSelectedFruit: (fruit) => set({ selectedFruit: fruit }),

  setComparisonFruits: (fruits) => set({ comparisonFruits: fruits }),

  toggleComparisonFruit: (fruit) =>
    set((state) => {
      const exists = state.comparisonFruits.some((f) => f.name === fruit.name);
      if (exists) {
        return {
          comparisonFruits: state.comparisonFruits.filter(
            (f) => f.name !== fruit.name
          ),
        };
      }
      if (state.comparisonFruits.length >= MAX_COMPARISON_FOODS) return state;
      return { comparisonFruits: [...state.comparisonFruits, fruit] };
    }),

  removeComparisonFruit: (name) =>
    set((state) => ({
      comparisonFruits: state.comparisonFruits.filter((f) => f.name !== name),
    })),

  clearComparison: () => set({ comparisonFruits: [] }),

  toggleDailyValue: () =>
    set((state) => ({ showDailyValue: !state.showDailyValue })),

  togglePerServing: () =>
    set((state) => ({ showPerServing: !state.showPerServing })),

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  addPlanEntry: (name) =>
    set((state) => {
      if (state.planEntries.some((e) => e.name === name)) return state;
      return { planEntries: [...state.planEntries, { name, servingsPerWeek: 7 }] };
    }),

  removePlanEntry: (name) =>
    set((state) => {
      const nextLocked = new Set(state.lockedPlanEntries);
      nextLocked.delete(name);
      return {
        planEntries: state.planEntries.filter((e) => e.name !== name),
        lockedPlanEntries: nextLocked,
      };
    }),

  setPlanEntryServings: (name, servingsPerWeek) =>
    set((state) => ({
      planEntries: state.planEntries.map((e) =>
        e.name === name ? { ...e, servingsPerWeek } : e
      ),
    })),

  togglePlanEntryLock: (name) =>
    set((state) => {
      const next = new Set(state.lockedPlanEntries);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return { lockedPlanEntries: next };
    }),

  clearPlan: () => set({ planEntries: [], lockedPlanEntries: new Set() }),

  setPlanEntries: (entries) => set({ planEntries: entries }),

  addDietAuditEntry: (name) =>
    set((state) => {
      if (state.currentDietAuditEntries.some((e) => e.name === name)) return state;
      const next = [...state.currentDietAuditEntries, { name, servingsPerWeek: 7 }];
      localStorage.setItem('currentDietAuditEntries', JSON.stringify(next));
      return { currentDietAuditEntries: next };
    }),

  removeDietAuditEntry: (name) =>
    set((state) => {
      const next = state.currentDietAuditEntries.filter((e) => e.name !== name);
      localStorage.setItem('currentDietAuditEntries', JSON.stringify(next));
      return { currentDietAuditEntries: next };
    }),

  setDietAuditEntryServings: (name, servingsPerWeek) =>
    set((state) => {
      const next = state.currentDietAuditEntries.map((e) =>
        e.name === name ? { ...e, servingsPerWeek } : e
      );
      localStorage.setItem('currentDietAuditEntries', JSON.stringify(next));
      return { currentDietAuditEntries: next };
    }),

  clearDietAuditEntries: () => {
    localStorage.removeItem('currentDietAuditEntries');
    set({ currentDietAuditEntries: [] });
  },

  setDietAuditEntries: (entries) => {
    localStorage.setItem('currentDietAuditEntries', JSON.stringify(entries));
    set({ currentDietAuditEntries: entries });
  },

  saveDietAudit: (audit) =>
    set((state) => {
      const saved: SavedDietAudit = {
        ...audit,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };
      const next = [saved, ...state.savedDietAudits].slice(0, 12);
      localStorage.setItem('savedDietAudits', JSON.stringify(next));
      return { savedDietAudits: next };
    }),

  deleteSavedDietAudit: (id) =>
    set((state) => {
      const next = state.savedDietAudits.filter((audit) => audit.id !== id);
      localStorage.setItem('savedDietAudits', JSON.stringify(next));
      return { savedDietAudits: next };
    }),

  loadSavedDietAudit: (id) =>
    set((state) => {
      const audit = state.savedDietAudits.find((item) => item.id === id);
      if (!audit) return state;
      localStorage.setItem('currentDietAuditEntries', JSON.stringify(audit.baselineEntries));
      return {
        currentDietAuditEntries: audit.baselineEntries,
        activeView: 'audit',
        selectedFruit: null,
      };
    }),

  _loadPreferences: (prefs) => {
    localStorage.setItem('dietaryPreferences', JSON.stringify(prefs.dietaryPreferences));
    localStorage.setItem('blockedFoods', JSON.stringify([...prefs.blockedFoods]));
    if (prefs.userProfile) {
      localStorage.setItem('userProfile', JSON.stringify(prefs.userProfile));
    } else {
      localStorage.removeItem('userProfile');
    }
    localStorage.setItem('customDailyValues', JSON.stringify(prefs.customDailyValues));
    localStorage.setItem('budgetTolerance', String(prefs.budgetTolerance));
    localStorage.setItem('lockedNutrients', JSON.stringify([...prefs.lockedNutrients]));
    localStorage.setItem('scoreNutrients', JSON.stringify([...prefs.scoreNutrients]));
    localStorage.setItem('personalization', JSON.stringify(prefs.personalization));
    localStorage.setItem('currentDietAuditEntries', JSON.stringify(prefs.currentDietAuditEntries));
    localStorage.setItem('savedDietAudits', JSON.stringify(prefs.savedDietAudits));
    localStorage.setItem('planEntries', JSON.stringify(prefs.planEntries));
    localStorage.setItem('histamineSensitivity', prefs.histamineSensitivity);

    set({
      dietaryPreferences: prefs.dietaryPreferences,
      blockedFoods: prefs.blockedFoods,
      userProfile: prefs.userProfile,
      customDailyValues: prefs.customDailyValues,
      budgetTolerance: prefs.budgetTolerance,
      lockedNutrients: prefs.lockedNutrients,
      scoreNutrients: prefs.scoreNutrients,
      visibleColumns: prefs.visibleColumns,
      showDailyValue: prefs.showDailyValue,
      showPerServing: prefs.showPerServing,
      personalization: prefs.personalization,
      currentDietAuditEntries: prefs.currentDietAuditEntries,
      savedDietAudits: prefs.savedDietAudits,
      planEntries: prefs.planEntries,
      lockedPlanEntries: prefs.lockedPlanEntries,
      histamineSensitivity: prefs.histamineSensitivity,
      selectedFruit: null,
      comparisonFruits: [],
    });
  },
}));
