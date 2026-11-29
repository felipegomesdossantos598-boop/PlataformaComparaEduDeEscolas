import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'
import Catalog, { type School } from './catalog'

const getCatalog = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const [schools, fees] = await Promise.all([
    payload.find({ collection: 'escolas', overrideAccess: false, depth: 1, limit: 1000, pagination: false, sort: 'createdAt' }),
    payload.find({ collection: 'mensalidades', overrideAccess: false, depth: 0, limit: 1000, pagination: false }),
  ])
  return schools.docs.map(school => ({
    ...school,
    fees: fees.docs.filter(fee => String(typeof fee.escola === 'object' ? fee.escola.id : fee.escola) === String(school.id)),
  })) as unknown as School[]
}, ['comparaedu-catalogo-v1'], { tags: ['catalogo'] })

export default async function HomePage() {
  return <Catalog schools={await getCatalog()} />
}
