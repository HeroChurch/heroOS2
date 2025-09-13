import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

export default function ColorPicker({ color, onChange }) {
  // A simple color wheel can be simulated with an input type="color"
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start text-left font-normal">
          <div className="w-4 h-4 rounded-full mr-2 border" style={{ backgroundColor: color }} />
          <span>{color}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2">
         {/* This will trigger the native color picker UI, which often includes a wheel */}
         <input
            type="color"
            value={color || '#000000'}
            onChange={(e) => onChange(e.target.value)}
            className="p-0 border-none cursor-pointer"
          />
      </PopoverContent>
    </Popover>
  );
}