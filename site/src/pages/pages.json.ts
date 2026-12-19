import { getCollection } from 'astro:content';

// Lista över bokens sidor (sökvägar relativt boken). Språkväxlaren i den andra
// boken hämtar den vid körning för att hitta motsvarande sida.
export async function GET() {
  const docs = await getCollection('docs');
  const paths = docs
    .map((e: any) => {
      const id = e.id.replace(/\.mdx?$/, '').replace(/\/index$/, '').replace(/^index$/, '');
      return id ? `/${id}/` : '/';
    })
    .sort();
  return new Response(JSON.stringify(paths), { headers: { 'Content-Type': 'application/json' } });
}
