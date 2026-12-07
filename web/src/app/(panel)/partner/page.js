import Partner from '@/admin/Partner'
import { getSettings } from '@/lib/data'
export default async function Page() { const s = await getSettings(); return <Partner whatsapp={s.contact.whatsapp} /> }
