import React from "react"

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|`[^`\n]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(
        <strong key={key++} className="font-bold text-slate-900 dark:text-zinc-100">
          {renderInline(token.slice(2, -2))}
        </strong>
      )
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={key++} className="italic">
          {renderInline(token.slice(1, -1))}
        </em>
      )
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="px-1 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-[11px] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
      if (linkMatch) {
        const [, label, href] = linkMatch
        nodes.push(
          <a
            key={key++}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-red-600 dark:text-red-400 underline underline-offset-2 hover:opacity-80"
          >
            {label}
          </a>
        )
      } else {
        nodes.push(token)
      }
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

export function MarkdownContent({
  content,
  className = "",
}: {
  content: string
  className?: string
}) {
  if (!content) return null

  const normalized = content.replace(/\r\n?/g, "\n").trim()
  const lines = normalized.split("\n")
  const blocks: React.ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i++
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      blocks.push(<hr key={key++} className="border-slate-200 dark:border-zinc-800 my-2" />)
      i++
      continue
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line)
    if (headingMatch) {
      const level = headingMatch[1].length
      const headingText = headingMatch[2]
      const headingClass =
        level === 1
          ? "text-sm font-black text-slate-900 dark:text-zinc-100 pt-1"
          : level === 2
            ? "text-[13px] font-bold text-slate-900 dark:text-zinc-100 pt-1"
            : "text-xs font-bold text-slate-800 dark:text-zinc-200 pt-0.5"
      blocks.push(
        <div key={key++} className={headingClass}>
          {renderInline(headingText)}
        </div>
      )
      i++
      continue
    }

    // Unordered list (supports "- item", "* item", "• item", and "-آیتم" without space)
    if (/^([-*•])(?:\s+|(?=[^\s-*]))/.test(line)) {
      const items: string[] = []
      while (i < lines.length) {
        const cur = lines[i].trim()
        const m = /^([-*•])(?:\s+|(?=[^\s-*]))(.*)$/.exec(cur)
        if (!m) break
        items.push(m[2].trim())
        i++
      }
      blocks.push(
        <ul key={key++} className="space-y-1.5 pr-1">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0 mt-1.5" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length) {
        const cur = lines[i].trim()
        const m = /^\d+[.)]\s+(.*)$/.exec(cur)
        if (!m) break
        items.push(m[1].trim())
        i++
      }
      blocks.push(
        <ol key={key++} className="list-decimal list-inside space-y-1.5 pr-1">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      )
      continue
    }

    // Blockquote
    if (line.startsWith(">")) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""))
        i++
      }
      blocks.push(
        <blockquote
          key={key++}
          className="border-r-2 border-red-600 pr-3 py-0.5 text-slate-500 dark:text-zinc-400 leading-relaxed"
        >
          {quoteLines.map((ql, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <br />}
              {renderInline(ql)}
            </React.Fragment>
          ))}
        </blockquote>
      )
      continue
    }

    // Paragraph (collect consecutive non-empty, non-block lines)
    const paraLines: string[] = []
    while (i < lines.length) {
      const cur = lines[i].trim()
      if (
        !cur ||
        /^(#{1,4}\s+|[-*•](?:\s+|(?=[^\s-*]))|\d+[.)]\s+|>\s?|(-{3,}|\*{3,}|_{3,})$)/.test(cur)
      ) {
        break
      }
      paraLines.push(cur)
      i++
    }
    blocks.push(
      <p key={key++} className="leading-relaxed">
        {paraLines.map((pl, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <br />}
            {renderInline(pl)}
          </React.Fragment>
        ))}
      </p>
    )
  }

  return <div className={`space-y-2 ${className}`}>{blocks}</div>
}
