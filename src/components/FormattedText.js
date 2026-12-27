function FormattedText({ text, allowBlocks = false }) {
  const codePattern = allowBlocks
    ? /(```[\s\S]*?```|`[^`]+`)/g
    : /(`[^`]+`)/g;

  return text.split(codePattern).map((part, index) => {
    if (allowBlocks && part.startsWith("```")) {
      const code = part
        .replace(/^```[\w+-]*\r?\n?/, "")
        .replace(/\r?\n?```$/, "");
      return (
        <pre key={index}>
          <code>{code}</code>
        </pre>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    return <span key={index}>{part}</span>;
  });
}

export default FormattedText;