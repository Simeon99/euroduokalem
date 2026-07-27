// Renders one or more Schema.org objects as a JSON-LD <script>. Server
// component — the markup is in the initial HTML so every crawler (including
// non-JS AI crawlers) sees it. Pass a single object or an array.

type JsonLdData = Record<string, unknown>;

export default function JsonLd({ data }: { data: JsonLdData | JsonLdData[] }) {
  const json = JSON.stringify(data);
  return (
    <script
      type="application/ld+json"
      // Structured data is trusted, static content built on the server.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
