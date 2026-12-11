// src/context/AppContext.tsx
import React, { createContext, useContext, useReducer, useEffect, useState, ReactNode } from 'react';
import { AppState, UserProfile, UserSettings } from '@/types';
import { getAllUsers, createUser, updateUser, deleteUser as deleteUserFromStorage, clearAllData, initWebStorage } from '@/db/storage';
import { generateId } from '@/utils/id';

type Action =
  | { type: 'SET_USERS'; payload: UserProfile[] }
  | { type: 'SET_CURRENT_USER'; payload: UserProfile | null }
  | { type: 'ADD_USER'; payload: UserProfile }
  | { type: 'UPDATE_USER'; payload: UserProfile }
  | { type: 'REMOVE_USER'; payload: string }
  | { type: 'SET_ONBOARDING'; payload: boolean }
  | { type: 'SET_SETUP_COMPLETE'; payload: boolean }
  | { type: 'HYDRATE'; payload: AppState };

const initialState: AppState = {
  currentUser: null,
  users: [],
  isOnboarding: true,
  hasCompletedSetup: false,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USERS':
      return { ...state, users: action.payload };
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    case 'ADD_USER':
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_USER': {
      const idx = state.users.findIndex(u => u.id === action.payload.id);
      if (idx === -1) return state;
      const newUsers = [...state.users];
      newUsers[idx] = action.payload;
      return {
        ...state,
        users: newUsers,
        currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser,
      };
    }
    case 'REMOVE_USER':
      return {
        ...state,
        users: state.users.filter(u => u.id !== action.payload),
        currentUser: state.currentUser?.id === action.payload ? null : state.currentUser,
      };
    case 'SET_ONBOARDING':
      return { ...state, isOnboarding: action.payload };
    case 'SET_SETUP_COMPLETE':
      return { ...state, hasCompletedSetup: action.payload };
    case 'HYDRATE':
      return action.payload;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  hydrated: boolean;
  dispatch: React.Dispatch<Action>;
  selectUser: (user: UserProfile) => Promise<void>;
  addNewUser: (data: Omit<UserProfile, 'id' | 'createdAt' | 'lastActiveAt' | 'settings'> & { settings?: Partial<UserSettings> }) => Promise<UserProfile>;
  updateCurrentUser: (updates: Partial<UserProfile>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  resetAllData: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  completeSetup: () => Promise<void>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from database on mount
  useEffect(() => {
    let mounted = true;
    
    async function hydrate() {
      try {
        // Initialize web storage with defaults if needed
        await initWebStorage();
        
        const users = await getAllUsers();
        if (!mounted) return;
        
        dispatch({ type: 'SET_USERS', payload: users });
        
        // Check if setup is complete
        const setupComplete = users.length > 0;
        dispatch({ type: 'SET_SETUP_COMPLETE', payload: setupComplete });
        dispatch({ type: 'SET_ONBOARDING', payload: !setupComplete });
        
        // Auto-select last active user
        if (users.length > 0) {
          const lastActive = users.sort((a, b) => 
            new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
          )[0];
          dispatch({ type: 'SET_CURRENT_USER', payload: lastActive });
        }
        if (mounted) setHydrated(true);
      } catch (error) {
        console.error('Failed to hydrate app state:', error);
        if (mounted) setHydrated(true);
      }
    }
    
    hydrate();
    
    return () => { mounted = false; };
  }, []);

  const selectUser = async (user: UserProfile) => {
    dispatch({ type: 'SET_CURRENT_USER', payload: user });
    await updateUser({ ...user, lastActiveAt: new Date() });
  };

  const addNewUser = async (data: Omit<UserProfile, 'id' | 'createdAt' | 'lastActiveAt' | 'stats' | 'settings'> & { settings?: Partial<UserSettings> }) => {
    const defaultSettings: UserSettings = {
      soundEnabled: true,
      musicEnabled: true,
      hapticsEnabled: true,
      language: 'en',
      difficulty: 'easy',
      dailyGoalMinutes: 15,
      ...data.settings,
    };
    
    const now = new Date();
    const newUser: UserProfile = {
      id: generateId(),
      name: data.name,
      avatar: data.avatar,
      age: data.age,
      grade: data.grade,
      createdAt: now,
      lastActiveAt: now,
      settings: defaultSettings,
      stats: {
        totalStars: 0,
        streak: 0,
        totalTime: 0,
        activitiesCompleted: 0,
        lastActive: now.getTime(),
      },
    };
    
    await createUser(newUser);
    dispatch({ type: 'ADD_USER', payload: newUser });
    dispatch({ type: 'SET_CURRENT_USER', payload: newUser });
    dispatch({ type: 'SET_ONBOARDING', payload: false });
    dispatch({ type: 'SET_SETUP_COMPLETE', payload: true });
    
    return newUser;
  };

  const updateCurrentUser = async (updates: Partial<UserProfile>) => {
    if (!state.currentUser) return;
    
    const updated = { ...state.currentUser, ...updates, lastActiveAt: new Date() };
    await updateUser(updated);
    dispatch({ type: 'UPDATE_USER', payload: updated });
  };

  const deleteUser = async (id: string) => {
    await deleteUserFromStorage(id);
    dispatch({ type: 'REMOVE_USER', payload: id });
  };

  const resetAllData = async () => {
    await clearAllData();
    dispatch({ type: 'HYDRATE', payload: initialState });
  };

  const completeOnboarding = async () => {
    dispatch({ type: 'SET_ONBOARDING', payload: false });
  };

  const completeSetup = async () => {
    dispatch({ type: 'SET_SETUP_COMPLETE', payload: true });
  };

  return (
    <AppContext.Provider value={{
      state,
      hydrated,
      dispatch,
      selectUser,
      addNewUser,
      updateCurrentUser,
      deleteUser,
      resetAllData,
      completeOnboarding,
      completeSetup,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}