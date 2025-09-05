import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface AddressAutocompleteProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'gmpx-api-loader': any;
      'gmpx-place-picker': any;
    }
  }
}

export const AddressAutocomplete = React.forwardRef<
  HTMLElement,
  AddressAutocompleteProps
>(({ value = '', onChange, placeholder, className, ...props }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    // Load the Extended Component Library
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.11/index.min.js';
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      const placePicker = containerRef.current.querySelector('gmpx-place-picker');
      if (placePicker) {
        // Set the value if provided
        if (value) {
          placePicker.value = value;
        }

        // Listen for place selection
        const handlePlaceChange = (event: any) => {
          const place = event.target.value;
          if (place?.formattedAddress && onChange) {
            onChange(place.formattedAddress);
          }
        };

        placePicker.addEventListener('gmpx-placechange', handlePlaceChange);

        return () => {
          placePicker.removeEventListener('gmpx-placechange', handlePlaceChange);
        };
      }
    }
  }, [value, onChange]);

  if (!apiKey) {
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder || 'Enter address (Google Maps API key required)'}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        data-testid="input-address-fallback"
      />
    );
  }

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      <gmpx-api-loader key={apiKey} solution-channel="GMP_GE_placepicker_v2" />
      <gmpx-place-picker 
        placeholder={placeholder || "Enter an address"}
        style={{
          width: '100%',
          height: '40px',
          borderRadius: '6px',
          border: '1px solid hsl(var(--border))',
          backgroundColor: 'hsl(var(--background))',
          padding: '0 12px',
          fontSize: '14px',
          outline: 'none'
        }}
        data-testid="input-address-autocomplete"
      />
    </div>
  );
});

AddressAutocomplete.displayName = 'AddressAutocomplete';