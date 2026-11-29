import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertCircle, Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  icon?: React.ElementType;
  disabled?: boolean;
}

export type SelectVariant = 'default' | 'filled' | 'underlined' | 'glow' | 'glass';
export type SelectSize = 'sm' | 'md' | 'lg';

interface SelectBlockBaseProps {
  id?: string;
  options: SelectOption[];
  placeholder?: string;
  variant?: SelectVariant;
  inputSize?: SelectSize;
  label?: string;
  srOnlyLabel?: boolean;
  helperText?: string;
  error?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  searchable?: boolean;
  ariaLabel?: string;
}

export interface SingleSelectProps extends SelectBlockBaseProps {
  multiple?: false;
  value?: string;
  onChange?: (value: string) => void;
}

export interface MultiSelectProps extends SelectBlockBaseProps {
  multiple: true;
  value?: string[];
  onChange?: (value: string[]) => void;
}

export type SelectBlockProps = SingleSelectProps | MultiSelectProps;

/**
 * Finds the nearest scrolling/clipping ancestor so the dropdown knows when to flip upward.
 */
function getClippingRect(el: HTMLElement): DOMRect | null {
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    const style = window.getComputedStyle(parent);
    if (/(auto|scroll|hidden|clip)/.test(`${style.overflow}${style.overflowY}`)) {
      return parent.getBoundingClientRect();
    }
    parent = parent.parentElement;
  }
  return null;
}

/**
 * Avara UI floating hover highlight pill tracker for option lists.
 */
function useHoverPill<T extends HTMLElement>() {
  const pillRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<T>(null);

  const hide = useCallback(() => {
    if (pillRef.current) {
      pillRef.current.style.opacity = '0';
    }
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent<T>) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-pill]');
    const pill = pillRef.current;
    const container = containerRef.current;
    if (!target || !pill || !container) {
      hide();
      return;
    }
    const top = target.offsetTop;
    const left = target.offsetLeft;
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.height = `${target.offsetHeight}px`;
    pill.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    pill.style.opacity = '1';
  }, [hide]);

  return {
    pillRef,
    hide,
    containerProps: {
      ref: containerRef,
      onMouseMove,
      onMouseLeave: hide,
    },
  };
}

/**
 * Avara UI Select (@avara-ui/select — https://avaraui.com/docs/nextjs/select)
 * Custom accessible dropdown select with floating hover highlight pill,
 * auto drop-up collision handling, optional search filter, and multi-select tags.
 */
const SelectBlockImpl = forwardRef<HTMLDivElement, SelectBlockProps>(
  (
    {
      id,
      options = [],
      value,
      onChange,
      placeholder = 'Select an option',
      variant = 'default',
      inputSize = 'md',
      label,
      srOnlyLabel = false,
      helperText,
      error,
      icon,
      disabled = false,
      className,
      multiple = false,
      searchable = false,
      ariaLabel,
    },
    ref
  ) => {
    const generatedId = useId();
    const controlId = id ?? `avara-select-${generatedId}`;
    const labelId = `${controlId}-label`;

    const [isOpen, setIsOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const selectRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const { containerProps: optionHover, pillRef: optionPill, hide: hideOptionPill } =
      useHoverPill<HTMLDivElement>();

    useImperativeHandle(ref, () => selectRef.current as HTMLDivElement);

    const hasError = Boolean(error);

    const filteredOptions = useMemo(() => {
      if (!searchQuery.trim()) return options;
      const q = searchQuery.toLowerCase();
      return options.filter((opt) => opt.label.toLowerCase().includes(q));
    }, [options, searchQuery]);

    const groupedOptions = useMemo(() => {
      return filteredOptions.reduce<Record<string, SelectOption[]>>((acc, opt) => {
        const group = opt.group || 'ungrouped';
        if (!acc[group]) acc[group] = [];
        acc[group].push(opt);
        return acc;
      }, {});
    }, [filteredOptions]);

    useEffect(() => {
      if (isOpen && searchable && searchInputRef.current) {
        const t = window.setTimeout(() => searchInputRef.current?.focus(), 40);
        return () => window.clearTimeout(t);
      }
      if (!isOpen) setSearchQuery('');
    }, [isOpen, searchable]);

    useEffect(() => {
      hideOptionPill();
    }, [isOpen, searchQuery, hideOptionPill]);

    useEffect(() => {
      if (!isOpen) return;
      const handleClickOutside = (event: MouseEvent) => {
        if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isOpen]);

    const handleToggle = () => {
      if (disabled) return;
      if (!isOpen && selectRef.current) {
        const trigger = selectRef.current.getBoundingClientRect();
        const clip = getClippingRect(selectRef.current);
        const menuHeight = dropdownRef.current?.offsetHeight || 220;

        const bottomBound = Math.min(
          window.innerHeight,
          clip ? clip.bottom : Number.POSITIVE_INFINITY
        );
        const topBound = Math.max(0, clip ? clip.top : 0);

        const spaceBelow = bottomBound - trigger.bottom - 8;
        const spaceAbove = trigger.top - topBound - 8;

        setDropUp(spaceBelow < menuHeight && spaceAbove > spaceBelow);
      }
      setIsOpen((prev) => !prev);
    };

    const handleSelect = (opt: SelectOption, e: React.MouseEvent) => {
      e.stopPropagation();
      if (opt.disabled) return;

      if (multiple) {
        const currentValues = Array.isArray(value) ? value : [];
        const newValues = currentValues.includes(opt.value)
          ? currentValues.filter((v) => v !== opt.value)
          : [...currentValues, opt.value];
        (onChange as ((v: string[]) => void) | undefined)?.(newValues);
      } else {
        (onChange as ((v: string) => void) | undefined)?.(opt.value);
        setIsOpen(false);
      }
    };

    const handleRemoveTag = (optValue: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (multiple && Array.isArray(value)) {
        (onChange as ((v: string[]) => void) | undefined)?.(
          value.filter((v) => v !== optValue)
        );
      }
    };

    const sizeClasses: Record<
      SelectSize,
      { wrapper: string; text: string; icon: string; option: string; tag: string }
    > = {
      sm: {
        wrapper: 'min-h-9 px-3 py-1.5 pr-9',
        text: 'text-xs',
        icon: 'w-3.5 h-3.5',
        option: 'px-3 py-2 text-xs',
        tag: 'px-1.5 py-0.5 text-[10px]',
      },
      md: {
        wrapper: 'min-h-10 px-3 py-2 pr-9',
        text: 'text-sm',
        icon: 'w-4 h-4',
        option: 'px-3 py-2 text-sm',
        tag: 'px-2 py-0.5 text-xs',
      },
      lg: {
        wrapper: 'min-h-12 px-4 py-3 pr-10',
        text: 'text-base',
        icon: 'w-4 h-4',
        option: 'px-4 py-2.5 text-base',
        tag: 'px-2.5 py-1 text-xs',
      },
    };

    const s = sizeClasses[inputSize];

    const getVariantClasses = () => {
      const base = cn(
        'relative flex items-center justify-between w-full transition-all duration-200 cursor-pointer outline-none text-left',
        s.wrapper
      );

      if (disabled) {
        return {
          wrapper: cn(base, 'opacity-50 cursor-not-allowed border border-[#262A34] bg-[#15171C] rounded-sm'),
          active: '',
        };
      }

      if (hasError) {
        return {
          wrapper: cn(
            base,
            'border border-[#EF4444] bg-[#0E0F12]',
            variant === 'underlined' ? 'border-0 border-b-2 rounded-none px-0' : 'rounded-sm'
          ),
          active: 'ring-2 ring-[#EF4444]/20',
        };
      }

      switch (variant) {
        case 'filled':
          return {
            wrapper: cn(base, 'bg-[#15171C] border border-[#262A34] hover:border-[#343A48] rounded-sm'),
            active: 'border-[#FF5500] ring-2 ring-[#FF5500]/15',
          };
        case 'underlined':
          return {
            wrapper: cn(base, 'border-b-2 border-[#262A34] bg-transparent rounded-none px-0'),
            active: 'border-[#FF5500]',
          };
        case 'glow':
          return {
            wrapper: cn(base, 'bg-[#0E0F12] border border-[#262A34] hover:border-[#343A48] rounded-sm'),
            active: 'border-[#FF5500] shadow-[0_0_0_3px_rgba(255,85,0,0.16)]',
          };
        case 'glass':
          return {
            wrapper: cn(
              base,
              'bg-[#15171C]/80 backdrop-blur-md border border-[#343A48] hover:border-[#FF5500]/60 rounded-sm'
            ),
            active: 'border-[#FF5500] ring-2 ring-[#FF5500]/20',
          };
        case 'default':
        default:
          return {
            wrapper: cn(base, 'bg-[#0E0F12] border border-[#262A34] hover:border-[#343A48] rounded-sm'),
            active: 'border-[#FF5500] ring-2 ring-[#FF5500]/15',
          };
      }
    };

    const variantStyles = getVariantClasses();

    const renderSelectedContent = () => {
      if (multiple && Array.isArray(value)) {
        if (value.length === 0) {
          return <span className={cn('text-[#6E7585] truncate', s.text)}>{placeholder}</span>;
        }
        return (
          <div className="flex flex-wrap gap-1.5">
            {value.map((val) => {
              const found = options.find((o) => o.value === val);
              if (!found) return null;
              return (
                <span
                  key={val}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-xs bg-[#FF5500]/15 text-[#FF5500] border border-[#FF5500]/30 font-semibold',
                    s.tag
                  )}
                >
                  <span>{found.label}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${found.label}`}
                    onClick={(e) => handleRemoveTag(val, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleRemoveTag(val, e as unknown as React.MouseEvent);
                      }
                    }}
                    className="hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </span>
                </span>
              );
            })}
          </div>
        );
      }

      const selectedOpt = options.find((o) => o.value === value);
      if (!selectedOpt) {
        return <span className={cn('text-[#6E7585] truncate', s.text)}>{placeholder}</span>;
      }

      const SelectedIcon = selectedOpt.icon;
      return (
        <span className={cn('inline-flex items-center gap-2 font-semibold text-[#F5F6F8] truncate', s.text)}>
          {SelectedIcon && <SelectedIcon className={cn(s.icon, 'text-[#FF5500] shrink-0')} />}
          <span className="truncate">{selectedOpt.label}</span>
        </span>
      );
    };

    return (
      <div ref={selectRef} className={cn('relative w-full', className)}>
        {label && (
          <label
            id={labelId}
            htmlFor={controlId}
            className={cn(
              srOnlyLabel ? 'sr-only' : 'block text-xs font-semibold text-[#A1A7B5] mb-1.5'
            )}
          >
            {label}
          </label>
        )}

        <button
          id={controlId}
          type="button"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-labelledby={label ? labelId : undefined}
          aria-label={!label ? ariaLabel ?? placeholder : undefined}
          disabled={disabled}
          onClick={handleToggle}
          className={cn(variantStyles.wrapper, isOpen && variantStyles.active)}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {icon && (
              <span
                className={cn(
                  'shrink-0 text-[#6E7585] transition-colors',
                  isOpen && 'text-[#FF5500]'
                )}
              >
                {icon}
              </span>
            )}
            {renderSelectedContent()}
          </div>

          <div className="absolute right-3 flex items-center gap-1.5 shrink-0 pointer-events-none">
            {hasError && <AlertCircle className={cn(s.icon, 'text-[#EF4444]')} />}
            <ChevronDown
              className={cn(
                s.icon,
                'text-[#A1A7B5] transition-transform duration-200',
                isOpen && 'rotate-180 text-[#FF5500]'
              )}
            />
          </div>
        </button>

        {/* Avara UI Select Dropdown Menu */}
        <div
          ref={dropdownRef}
          role="listbox"
          aria-label={label ?? ariaLabel ?? placeholder}
          className={cn(
            'absolute left-0 right-0 z-50 overflow-hidden rounded-sm border border-[#343A48] bg-[#15171C] text-[#F5F6F8] shadow-2xl transition-all duration-150 ease-out',
            dropUp
              ? variant === 'underlined'
                ? 'origin-bottom bottom-full'
                : 'origin-bottom bottom-[calc(100%+6px)]'
              : variant === 'underlined'
              ? 'origin-top top-full'
              : 'origin-top top-[calc(100%+6px)]',
            isOpen
              ? 'opacity-100 scale-y-100 translate-y-0 pointer-events-auto'
              : cn(
                  'opacity-0 scale-y-95 pointer-events-none',
                  dropUp ? 'translate-y-1.5' : '-translate-y-1.5'
                )
          )}
        >
          {searchable && (
            <div className="p-2 border-b border-[#262A34] bg-[#0E0F12]/80">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6E7585] pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Search options..."
                  aria-label="Search select options"
                  className="w-full h-8 pl-8 pr-2.5 bg-[#15171C] border border-[#262A34] focus:border-[#FF5500] rounded-sm text-xs text-[#F5F6F8] placeholder:text-[#6E7585] outline-none transition-colors"
                />
              </div>
            </div>
          )}

          <div
            {...optionHover}
            className="relative max-h-60 overflow-y-auto p-1 flex flex-col gap-0.5"
          >
            {/* Avara UI floating hover highlight pill */}
            <span
              ref={optionPill}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 rounded-sm bg-[#1C1F26] opacity-0 transition-[transform,width,height,opacity] duration-150 ease-out"
            />

            {Object.keys(groupedOptions).length === 0 ? (
              <div className="px-3 py-3 text-xs text-[#6E7585] text-center">No options found</div>
            ) : (
              Object.entries(groupedOptions).map(([group, opts]) => (
                <div key={group} className="flex flex-col gap-0.5">
                  {group !== 'ungrouped' && (
                    <div className="px-3 py-1.5 mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E7585]">
                      {group}
                    </div>
                  )}

                  {opts.map((opt) => {
                    const isSelected =
                      multiple && Array.isArray(value)
                        ? value.includes(opt.value)
                        : value === opt.value;
                    const OptIcon = opt.icon;

                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        data-pill={!opt.disabled ? '' : undefined}
                        onClick={(e) => handleSelect(opt, e)}
                        className={cn(
                          'relative z-10 w-full flex items-center justify-between gap-2 rounded-sm transition-colors font-medium text-left cursor-pointer active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed',
                          s.option,
                          isSelected
                            ? 'bg-[#FF5500]/14 text-[#FF5500] font-semibold'
                            : 'text-[#F5F6F8] hover:text-white'
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {multiple && (
                            <span
                              className={cn(
                                'w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 transition-colors',
                                isSelected
                                  ? 'bg-[#FF5500] border-[#FF5500] text-white'
                                  : 'border-[#343A48] bg-[#0E0F12]'
                              )}
                            >
                              {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                            </span>
                          )}
                          {OptIcon && <OptIcon className={cn(s.icon, 'shrink-0')} />}
                          <span className="truncate">{opt.label}</span>
                        </div>

                        {isSelected && !multiple && (
                          <Check className={cn(s.icon, 'text-[#FF5500] shrink-0')} strokeWidth={3} />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#EF4444] flex items-center gap-1 mt-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        {helperText && !error && (
          <p className="text-xs text-[#6E7585] mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

SelectBlockImpl.displayName = 'SelectBlock';

export const SelectBlock = SelectBlockImpl as React.ForwardRefExoticComponent<
  SelectBlockProps & React.RefAttributes<HTMLDivElement>
>;
