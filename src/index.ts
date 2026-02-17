import React, { useState, useEffect, useCallback, useMemo } from 'react';

// Types
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface Preset {
  label: string;
  range: (date: Date) => DateRange;
}

export interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  presets?: Preset[];
  format?: string;
  todayButton?: boolean;
  showPill?: boolean;
  className?: string;
}

export interface TimelineProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  step?: number;
  showZoom?: boolean;
}

export interface FloatingPillProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  presets?: Preset[];
}

export interface DualInputProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  format?: string;
}

// Utils
/**
 * Formats a date according to the specified format.
 * @param date Date to format
 * @param format Format string (e.g., 'MMM d, yyyy', 'full', 'short')
 * @returns Formatted date string
 */
function formatDate(date: Date, format: string = 'MMM d, yyyy'): string {
  const month = date.toLocaleString('default', { month: 'short' });
  const monthLong = date.toLocaleString('default', { month: 'long' });
  const day = date.getDate();
  const year = date.getFullYear();
  const daySuffix = getDaySuffix(day);
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;

  if (format === 'short') return `${month} ${day}, ${year}`;
  if (format === 'full') return `${monthLong} ${day}${daySuffix}, ${year} ${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
  if (format === 'iso') return `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return `${month} ${day}, ${year}`;
}

function getDaySuffix(day: number): string {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

/**
 * Parses a relative or absolute date string into a Date object.
 * @param input Date string (e.g., 'today', 'yesterday', '7d', '2023-10-01')
 * @param baseDate Base date for relative calculations
 * @returns Parsed Date object
 */
function parseRelativeDate(input: string, baseDate: Date = new Date()): Date {
  const absoluteDate = new Date(input);
  if (!isNaN(absoluteDate.getTime())) {
    return new Date(absoluteDate);
  }

  const lower = input.toLowerCase();
  const date = new Date(baseDate);
  
  if (lower.includes('today')) return new Date(baseDate);
  if (lower.includes('yesterday')) {
    date.setDate(baseDate.getDate() - 1);
    return date;
  }
  
  const match = lower.match(/(\d+)(d|w|m|y)/);
  if (match) {
    const [_, amount, unit] = match;
    const num = parseInt(amount);
    switch (unit) {
      case 'd': date.setDate(baseDate.getDate() + num); break;
      case 'w': date.setDate(baseDate.getDate() + num * 7); break;
      case 'm': date.setMonth(baseDate.getMonth() + num); break;
      case 'y': date.setFullYear(baseDate.getFullYear() + num); break;
    }
  }
  
  return date;
}

/**
 * Compares two dates for equality (ignoring time components).
 * @param date1 First date
 * @param date2 Second date
 * @returns True if dates are the same day
 */
function isSameDate(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
}

// Presets
export const defaultPresets: Preset[] = [
  { 
    label: 'Today', 
    range: (date) => ({ 
      startDate: new Date(date),
      endDate: new Date(date) 
    }) 
  },
  { 
    label: 'Yesterday', 
    range: (date) => {
      const yesterday = new Date(date);
      yesterday.setDate(yesterday.getDate() - 1);
      return { 
        startDate: yesterday, 
        endDate: yesterday 
      };
    } 
  },
  { 
    label: 'Last 7 days', 
    range: (date) => {
      const end = new Date(date);
      const start = new Date(date);
      start.setDate(start.getDate() - 6);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'Last 30 days', 
    range: (date) => {
      const end = new Date(date);
      const start = new Date(date);
      start.setDate(start.getDate() - 29);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'This week', 
    range: (date) => {
      const start = new Date(date);
      const end = new Date(date);
      const day = start.getDay();
      start.setDate(start.getDate() - day);
      end.setDate(end.getDate() + (6 - day));
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'This month', 
    range: (date) => {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'This quarter', 
    range: (date) => {
      const month = date.getMonth();
      const quarter = Math.floor(month / 3);
      const startMonth = quarter * 3;
      const start = new Date(date.getFullYear(), startMonth, 1);
      const end = new Date(date.getFullYear(), startMonth + 3, 0);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'Last week', 
    range: (date) => {
      const start = new Date(date);
      const end = new Date(date);
      const day = start.getDay();
      start.setDate(start.getDate() - day - 7);
      end.setDate(start.getDate() + 6);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'Last month', 
    range: (date) => {
      const start = new Date(date.getFullYear(), date.getMonth() - 1, 1);
      const end = new Date(date.getFullYear(), date.getMonth(), 0);
      return { 
        startDate: start, 
        endDate: end 
      };
    } 
  },
  { 
    label: 'Custom range', 
    range: (date) => ({ 
      startDate: new Date(date), 
      endDate: new Date(date) 
    }) 
  }
];

// Main Components
export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  presets = defaultPresets,
  format = 'MMM d, yyyy',
  todayButton = true,
  showPill = true,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<DateRange>(value || {
    startDate: new Date(),
    endDate: new Date()
  });
  const [activeMonth, setActiveMonth] = useState(new Date());
  
  const handleSelect = useCallback((date: Date) => {
    if (!selectedRange.startDate) {
      setSelectedRange({ startDate: date, endDate: date });
    } else if (!selectedRange.endDate) {
      const newRange = date >= selectedRange.startDate 
        ? { startDate: selectedRange.startDate, endDate: date }
        : { startDate: date, endDate: selectedRange.startDate };
      setSelectedRange(newRange);
    } else {
      setSelectedRange({ startDate: date, endDate: date });
    }
  }, [selectedRange]);
  
  const handlePresetSelect = useCallback((preset: Preset) => {
    const range = preset.range(new Date());
    setSelectedRange(range);
    setIsOpen(false);
  }, []);
  
  const handleApply = useCallback(() => {
    if (onChange) onChange(selectedRange);
    setIsOpen(false);
  }, [selectedRange, onChange]);
  
  const handleClear = useCallback(() => {
    const today = new Date();
    setSelectedRange({ startDate: today, endDate: today });
    if (onChange) onChange({ startDate: today, endDate: today });
  }, [onChange]);
  
  const pillLabel = useMemo(() => {
    const days = Math.floor((selectedRange.endDate.getTime() - selectedRange.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return `${formatDate(selectedRange.startDate, format)} – ${formatDate(selectedRange.endDate, format)} (${days} days)`;
  }, [selectedRange, format]);
  
  const today = new Date();
  const isToday = isSameDate(selectedRange.startDate, today) && 
                 isSameDate(selectedRange.endDate, today);
  
  return (
    <div className={`date-range-picker ${className}`}>
      {showPill && (
        <div className="date-range-pill" onClick={() => setIsOpen(!isOpen)}>
          <span>{pillLabel}</span>
          <span className="arrow">▼</span>
        </div>
      )}
      
      {isOpen && (
        <div className="date-range-modal">
          <div className="presets">
            {presets.map((preset) => (
              <button 
                key={preset.label} 
                className="preset"
                onClick={() => handlePresetSelect(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          
          <div className="calendar">
            {/* Calendar rendering logic would go here */}
            {/* This is a simplified placeholder */}
            <div className="month-view">
              <h2>{activeMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
              <div className="weekdays">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="weekday">{day}</div>
                ))}
              </div>
              <div className="days">
                {/* Render days for current month */}
              </div>
            </div>
            <div className="month-view">
              {/* Second month view for desktop */}
            </div>
          </div>
          
          <div className="footer">
            {todayButton && (
              <button 
                className={`today-button ${isToday ? 'active' : ''}`}
                onClick={handleClear}
              >
                Today
              </button>
            )}
            <button className="apply-button" onClick={handleApply}>
              Apply
            </button>
            <button className="cancel-button" onClick={() => setIsOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const Timeline: React.FC<TimelineProps> = ({
  value,
  onChange,
  minDate = new Date(2020, 0, 1),
  maxDate = new Date(2030, 11, 31),
  step = 1,
  showZoom = true
}) => {
  const [startDate, endDate] = [value.startDate, value.endDate];
  const [zoomLevel, setZoomLevel] = useState<'day' | 'week' | 'month'>('week');
  
  const handleDragStart = (e: React.MouseEvent) => {
    // Drag logic implementation
    // This would involve tracking mouse movement and updating the range
    // For production, consider using a drag library or implementing full drag functionality
  };
  
  const handleZoom = (level: 'day' | 'week' | 'month') => {
    setZoomLevel(level);
  };
  
  return (
    <div className="timeline-container">
      <div className="timeline">
        {/* Timeline rendering logic */}
        <div className="track">
          <div className="handle start" style={{ left: '20%' }}></div>
          <div className="handle end" style={{ left: '80%' }}></div>
          <div className="selection" style={{ left: '20%', width: '60%' }}></div>
        </div>
        <div className="labels">
          <span>{formatDate(startDate)}</span>
          <span>{formatDate(endDate)}</span>
        </div>
      </div>
      
      {showZoom && (
        <div className="zoom-controls">
          <button onClick={() => handleZoom('day')}>Day</button>
          <button onClick={() => handleZoom('week')}>Week</button>
          <button onClick={() => handleZoom('month')}>Month</button>
        </div>
      )}
    </div>
  );
};

export const FloatingPill: React.FC<FloatingPillProps> = ({
  value,
  onChange,
  presets = defaultPresets
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handlePresetSelect = (preset: Preset) => {
    const range = preset.range(new Date());
    onChange(range);
    setIsOpen(false);
  };
  
  const handleCustomSelect = (range: DateRange) => {
    onChange(range);
    setIsOpen(false);
  };
  
  const pillLabel = useMemo(() => {
    const days = Math.floor((value.endDate.getTime() - value.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return `${formatDate(value.startDate)} – ${formatDate(value.endDate)} (${days} days)`;
  }, [value]);
  
  return (
    <div className="floating-pill">
      <div className="pill" onClick={() => setIsOpen(!isOpen)}>
        <span>{pillLabel}</span>
        <span className="arrow">▼</span>
      </div>
      
      {isOpen && (
        <div className="dropdown">
          <div className="presets">
            {presets.map((preset) => (
              <button 
                key={preset.label} 
                className="preset"
                onClick={() => handlePresetSelect(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          
          <div className="custom-calendar">
            <DateRangePicker 
              value={value} 
              onChange={handleCustomSelect} 
              presets={presets}
              showPill={false}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export const DualInput: React.FC<DualInputProps> = ({
  value,
  onChange,
  format = 'MMM d, yyyy'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeInput, setActiveInput] = useState<'start' | 'end'>('start');
  const [error, setError] = useState<string | null>(null);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const parsed = parseRelativeDate(e.target.value);
      if (isNaN(parsed.getTime())) {
        throw new Error('Invalid date');
      }
      
      let newRange: DateRange;
      if (activeInput === 'start') {
        newRange = { 
          startDate: parsed, 
          endDate: value.endDate 
        };
      } else {
        newRange = { 
          startDate: value.startDate, 
          endDate: parsed 
        };
      }
      
      // Ensure valid date range
      if (newRange.endDate < newRange.startDate) {
        newRange = { 
          startDate: newRange.endDate, 
          endDate: newRange.startDate 
        };
      }
      
      onChange(newRange);
      setError(null);
    } catch (error) {
      setError('Invalid date format');
      console.error('Invalid date format', error);
    }
  };
  
  const handleCalendarSelect = (date: Date) => {
    if (activeInput === 'start') {
      onChange({ 
        startDate: date, 
        endDate: value.endDate 
      });
    } else {
      onChange({ 
        startDate: value.startDate, 
        endDate: date 
      });
    }
  };
  
  return (
    <div className="dual-input">
      <div className="input-group">
        <input
          type="text"
          value={formatDate(value.startDate, format)}
          onChange={handleInputChange}
          onClick={() => { setActiveInput('start'); setIsOpen(true); }}
          placeholder="Start date"
        />
        <input
          type="text"
          value={formatDate(value.endDate, format)}
          onChange={handleInputChange}
          onClick={() => { setActiveInput('end'); setIsOpen(true); }}
          placeholder="End date"
        />
        <button className="calendar-button" onClick={() => setIsOpen(!isOpen)}>
          ▼
        </button>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {isOpen && (
        <div className="calendar-dropdown">
          <DateRangePicker
            value={value}
            onChange={handleCalendarSelect}
            showPill={false}
          />
        </div>
      )}
    </div>
  );
};

// Mobile Component
export const MobileDateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  presets = defaultPresets,
  format = 'MMM d, yyyy',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState<DateRange>(value || {
    startDate: new Date(),
    endDate: new Date()
  });
  
  const handleApply = () => {
    if (onChange) onChange(selectedRange);
    setIsOpen(false);
  };
  
  const handleClear = () => {
    const today = new Date();
    setSelectedRange({ startDate: today, endDate: today });
    if (onChange) onChange({ startDate: today, endDate: today });
  };
  
  const pillLabel = useMemo(() => {
    const days = Math.floor((selectedRange.endDate.getTime() - selectedRange.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return `${formatDate(selectedRange.startDate, format)} – ${formatDate(selectedRange.endDate, format)} (${days} days)`;
  }, [selectedRange, format]);
  
  return (
    <div className={`mobile-date-range-picker ${className}`}>
      <button className="open-button" onClick={() => setIsOpen(true)}>
        {pillLabel}
      </button>
      
      {isOpen && (
        <div className="modal">
          <div className="header">
            <h2>{pillLabel}</h2>
            <button className="close" onClick={() => setIsOpen(false)}>Done</button>
          </div>
          
          <div className="presets">
            {presets.map((preset) => (
              <button 
                key={preset.label} 
                className="preset"
                onClick={() => {
                  const range = preset.range(new Date());
                  setSelectedRange(range);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          
          <div className="calendar">
            {/* Mobile calendar implementation */}
            <DateRangePicker
              value={selectedRange}
              onChange={setSelectedRange}
              showPill={false}
            />
          </div>
          
          <div className="footer">
            <button className="apply" onClick={handleApply}>Apply</button>
            <button className="clear" onClick={handleClear}>Clear</button>
          </div>
        </div>
      )}
    </div>
  );
};