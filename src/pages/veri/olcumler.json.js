import { olcumler } from '../../lib/olcumler.js';
export const GET = () => new Response(JSON.stringify(olcumler), { headers: { 'Content-Type': 'application/json' } });
