import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Store {
  id: string;
  name: string;
  brandName: string;
  storeNumber: string;
  address: any;
  status: string;
  posSystem: string;
  subscription: {
    tier: string;
    monthlyAmount: string;
    status: string;
  } | null;
  managerName: string;
  managerEmail: string;
}

interface StoreContextType {
  currentStore: Store | null;
  setCurrentStore: (store: Store | null) => void;
  selectedBrand: string | null;
  setSelectedBrand: (brand: string | null) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

interface StoreProviderProps {
  children: ReactNode;
}

export function StoreProvider({ children }: StoreProviderProps) {
  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  // Load stored values from localStorage on mount
  useEffect(() => {
    const savedStore = localStorage.getItem('nexos-current-store');
    const savedBrand = localStorage.getItem('nexos-selected-brand');
    
    if (savedStore) {
      try {
        setCurrentStore(JSON.parse(savedStore));
      } catch (error) {
        console.error('Failed to parse saved store:', error);
      }
    }
    
    if (savedBrand) {
      setSelectedBrand(savedBrand);
    }
  }, []);

  // Save to localStorage when values change
  useEffect(() => {
    if (currentStore) {
      localStorage.setItem('nexos-current-store', JSON.stringify(currentStore));
      localStorage.setItem('nexos-selected-brand', currentStore.brandName);
      setSelectedBrand(currentStore.brandName);
    } else {
      localStorage.removeItem('nexos-current-store');
    }
  }, [currentStore]);

  useEffect(() => {
    if (selectedBrand) {
      localStorage.setItem('nexos-selected-brand', selectedBrand);
    } else {
      localStorage.removeItem('nexos-selected-brand');
    }
  }, [selectedBrand]);

  return (
    <StoreContext.Provider value={{
      currentStore,
      setCurrentStore,
      selectedBrand,
      setSelectedBrand,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}