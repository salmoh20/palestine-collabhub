import { useEffect, useRef, useState } from 'react'

// Custom combobox/listbox dropdown — native <select> option panels can't be
// styled (they render as an OS-native control), so this replaces it with a
// real floating panel that matches the app's design everywhere it opens.
function FilterSelect({ value, onChange, options, placeholder, labelKey = 'name_en' }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const rootRef = useRef(null)

  const selected = options.find((o) => o.id === value)
  const displayLabel = selected ? selected[labelKey] : placeholder

  useEffect(() => {
    function handleClickOutside(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function selectOption(id) {
    onChange({ target: { value: id } })
    setOpen(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false)
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
      } else if (activeIndex >= 0) {
        selectOption(activeIndex === 0 ? '' : options[activeIndex - 1].id)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) {
        setOpen(true)
        setActiveIndex(0)
      } else {
        setActiveIndex((i) => Math.min(i + 1, options.length))
      }
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className={`flex items-center justify-between gap-2 w-full min-w-[13rem] rounded-lg border bg-white ps-4 pe-3 py-2.5 text-sm font-medium shadow-sm transition ${
          open
            ? 'border-ps-green ring-2 ring-ps-green/30'
            : 'border-gray-200 hover:border-ps-green'
        } ${selected ? 'text-gray-800' : 'text-gray-500'}`}
      >
        <span className="truncate">{displayLabel}</span>
        <svg
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1.5 w-full max-h-64 overflow-auto rounded-lg border border-gray-200 bg-white py-1.5 shadow-lg animate-[fadeIn_0.1s_ease-out]"
        >
          <li
            role="option"
            aria-selected={!value}
            onClick={() => selectOption('')}
            className={`px-4 py-2 text-sm cursor-pointer transition ${
              !value ? 'text-ps-green-dark font-semibold bg-ps-green/5' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            {placeholder}
          </li>
          {options.map((o) => (
            <li
              key={o.id}
              role="option"
              aria-selected={o.id === value}
              onClick={() => selectOption(o.id)}
              className={`flex items-center justify-between gap-2 px-4 py-2 text-sm cursor-pointer transition ${
                o.id === value ? 'text-ps-green-dark font-semibold bg-ps-green/5' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span>{o[labelKey]}</span>
              {o.id === value && (
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default FilterSelect
