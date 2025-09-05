import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Store, Check } from 'lucide-react';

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

interface StoreSwitcherProps {
  currentStore?: Store | null;
  onStoreChange?: (store: Store) => void;
  className?: string;
}

export const StoreSwitcher = React.forwardRef<
  HTMLDivElement,
  StoreSwitcherProps
>(({ currentStore, onStoreChange, className }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get all stores for the current brand
  const { data: corpData } = useQuery<{locations: Store[]}>({
    queryKey: ['/api/corporation/dashboard'],
    refetchInterval: 60000, // Refresh every minute
  });

  // Filter stores by current brand, or show all stores if no current store selected
  const storesInBrand = currentStore 
    ? corpData?.locations?.filter(store => store.brandName === currentStore.brandName) || []
    : corpData?.locations || [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Always show the switcher if there are stores available
  if (!corpData?.locations || corpData.locations.length === 0) {
    return null; // Only hide if no stores exist at all
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 text-sm bg-muted hover:bg-muted/80 rounded-md transition-colors"
        data-testid="button-store-switcher"
      >
        <Store className="w-4 h-4 text-muted-foreground" />
        <div className="text-left">
          {currentStore ? (
            <>
              <p className="font-medium text-foreground">{currentStore.name}</p>
              <p className="text-xs text-muted-foreground">#{currentStore.storeNumber}</p>
            </>
          ) : (
            <>
              <p className="font-medium text-foreground">Select Store</p>
              <p className="text-xs text-muted-foreground">Choose a location</p>
            </>
          )}
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 w-64 bg-background border border-border rounded-md shadow-lg z-50">
          <div className="p-2">
            <div className="px-2 py-1 text-xs font-medium text-muted-foreground border-b border-border mb-2">
              {currentStore ? `${currentStore.brandName} Stores (${storesInBrand.length})` : `All Stores (${storesInBrand.length})`}
            </div>
            
            <div className="max-h-60 overflow-y-auto">
              {storesInBrand.map((store) => (
                <button
                  key={store.id}
                  onClick={() => {
                    onStoreChange?.(store);
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2 py-2 text-sm hover:bg-muted rounded transition-colors"
                  data-testid={`store-option-${store.storeNumber}`}
                >
                  <div className="flex items-center space-x-3">
                    <Store className="w-4 h-4 text-muted-foreground" />
                    <div className="text-left">
                      <p className="font-medium text-foreground">{store.name}</p>
                      <p className="text-xs text-muted-foreground">
                        #{store.storeNumber} • {store.status}
                      </p>
                    </div>
                  </div>
                  
                  {currentStore?.id === store.id && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

StoreSwitcher.displayName = 'StoreSwitcher';