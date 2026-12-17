const SNIPPETS = [
  'const total = items.reduce((sum, x) => sum + x.price, 0);',
  'for (let i = 0; i < arr.length; i++) { console.log(arr[i]); }',
  'function add(a: number, b: number): number { return a + b; }',
  'const names = users.filter((u) => u.active).map((u) => u.name);',
  'if (!token) { return res.status(401).json({ error: "No token" }); }',
  'const [count, setCount] = useState(0);',
  'app.get("/api/health", (req, res) => { res.json({ ok: true }); });',
  'export default function App() { return <div>Hello</div>; }',
  'const sorted = [...list].sort((a, b) => b.score - a.score);',
  'try { await save(data); } catch (err) { console.error(err); }',
  'type User = { id: number; name: string; email: string };',
  'const map = new Map<string, number>(); map.set("a", 1);',
  'while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); }',
  'SELECT id, name FROM users WHERE active = true ORDER BY id;',
  'const res = await fetch(url, { method: "POST", body: json });',
  'useEffect(() => { load(); return () => cleanup(); }, []);',
]

export function generateCodeText(count = 14): string {
  const out: string[] = []
  let prev = -1
  while (out.length < count) {
    const i = Math.floor(Math.random() * SNIPPETS.length)
    if (i !== prev) {
      out.push(SNIPPETS[i])
      prev = i
    }
  }
  return out.join(' ')
}