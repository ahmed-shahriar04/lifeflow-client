import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

function safeLink(url) {
  const parsed = URL.parse(url);
  if (!parsed || !["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password) return;
  return parsed.href;
}

const components = {
  a({ href, children }) {
    return href
      ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
      : <span>{children}</span>;
  },
  table({ children }) {
    return <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable table"><table>{children}</table></div>;
  },
  pre({ children }) {
    return <pre tabIndex={0}>{children}</pre>;
  },
};

export default function ChatMarkdown({ children }) {
  return (
    <div className="chat-markdown wrap-anywhere">
      <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={["img", "input"]}
        urlTransform={safeLink} components={components}>
        {children}
      </Markdown>
    </div>
  );
}
