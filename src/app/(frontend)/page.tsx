import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import Catalog, { type School } from './catalog'

export const dynamic = 'force-dynamic'

interface MensalidadeDoc {
  serie?: string
  turno?: string
  valor?: number
}

async function getCatalogFromFirestore(): Promise<School[]> {
  try {
    const q = query(collection(db, 'escolas'), orderBy('createdAt', 'asc'))
    const snapshot = await getDocs(q)

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data()
      const mensalidades: MensalidadeDoc[] = Array.isArray(data.mensalidades)
        ? data.mensalidades
        : []

      const fees = mensalidades.map((m, index) => ({
        id: `${docSnap.id}-fee-${index}`,
        escola: docSnap.id,
        serie: m.serie ?? '',
        turno: m.turno ?? '',
        valor: Number(m.valor) || 0,
      }))

      return {
        id: docSnap.id,
        ...data,
        fees,
      } as unknown as School
    })
  } catch (error) {
    console.error('Erro ao carregar catálogo do Firestore:', error)
    return []
  }
}

export default async function HomePage() {
  const schools = await getCatalogFromFirestore()
  return <Catalog schools={schools} />
}
