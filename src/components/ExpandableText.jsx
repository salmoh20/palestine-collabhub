import { useState } from 'react'

function ExpandableText({ label, text, maxChars = 220, seeMoreLabel, seeLessLabel }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = text && text.length > maxChars
  const shown = expanded || !isLong ? text : text.slice(0, maxChars).trimEnd() + '…'

  return (
    <div>
      {label && (
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">{label}</p>
      )}
      <p className="text-sm text-gray-700 leading-relaxed break-words whitespace-pre-line">{shown}</p>
      {isLong && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-xs font-semibold text-ps-green hover:text-ps-green-dark"
        >
          {expanded ? seeLessLabel : seeMoreLabel}
        </button>
      )}
    </div>
  )
}

export default ExpandableText
