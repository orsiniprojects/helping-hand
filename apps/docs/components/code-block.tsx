export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <pre className="code-block" aria-label={label}>
      <code>{code}</code>
    </pre>
  )
}
