import React, { useEffect, useRef, useState } from 'react';
import { Input } from './input';
import { cn } from '@/lib/utils';

interface AddressAutocompleteProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const AddressAutocomplete = React.forwardRef<
  HTMLInputElement,
  AddressAutocompleteProps
>(({ value = '', onChange, placeholder, className, ...props }, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [autocomplete, setAutocomplete] = useState<any>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!apiKey || !inputRef.current) return;

    const initializeAutocomplete = () => {
      // Load Google Maps Places API
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initAutocomplete`;
      script.async = true;
      script.defer = true;

      // Define callback function
      (window as any).initAutocomplete = () => {
        if (inputRef.current && (window as any).google?.maps?.places) {
          const autocompleteInstance = new (window as any).google.maps.places.Autocomplete(
            inputRef.current,
            {
              types: ['address'],
              fields: ['formatted_address', 'address_components', 'geometry']
            }
          );

          autocompleteInstance.addListener('place_changed', () => {
            const place = autocompleteInstance.getPlace();
            if (place?.formatted_address && onChange) {
              onChange(place.formatted_address);
            }
          });

          setAutocomplete(autocompleteInstance);
        }
      };

      document.head.appendChild(script);

      return () => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
        delete (window as any).initAutocomplete;
      };
    };

    // Check if Google Maps is already loaded
    if ((window as any).google?.maps?.places) {
      (window as any).initAutocomplete();
    } else {
      initializeAutocomplete();
    }
  }, [apiKey, onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(e.target.value);
    }
  };

  if (!apiKey) {
    return (
      <Input
        ref={ref}
        value={value}
        onChange={handleInputChange}
        placeholder={placeholder || 'Enter address (API key required)'}
        className={className}
        data-testid="input-address-fallback"
        {...props}
      />
    );
  }

  return (
    <Input
      ref={(node) => {
        inputRef.current = node;
        if (ref) {
          if (typeof ref === 'function') {
            ref(node);
          } else {
            (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
          }
        }
      }}
      value={value}
      onChange={handleInputChange}
      placeholder={placeholder || 'Start typing an address...'}
      className={className}
      data-testid="input-address-autocomplete"
      {...props}
    />
  );
});

AddressAutocomplete.displayName = 'AddressAutocomplete';