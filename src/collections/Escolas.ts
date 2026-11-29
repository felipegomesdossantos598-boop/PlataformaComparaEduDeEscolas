import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'

export const invalidateCatalog = () => revalidateTag('catalogo', { expire: 0 })
const staff = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

export const Escolas: CollectionConfig = {
  slug: 'escolas',
  labels: { singular: 'Escola', plural: 'Escolas' },
  admin: { useAsTitle: 'nome', group: 'ComparaEdu' },
  access: {
    read: ({ req }) => req.user ? true : { ativa: { equals: true } },
    create: staff, update: staff, delete: staff,
  },
  hooks: {
    afterChange: [({ doc }) => { invalidateCatalog(); return doc }],
    afterDelete: [({ doc }) => { invalidateCatalog(); return doc }],
  },
  fields: [
    { name: 'nome', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'nome' },
    { name: 'descricao', type: 'textarea', required: true },
    { name: 'endereco', type: 'text', required: true },
    { name: 'cidade', type: 'text', required: true },
    { name: 'bairro', type: 'text', required: true },
    { name: 'telefone', type: 'text' },
    { name: 'imagem', type: 'upload', relationTo: 'media' },
    { name: 'ativa', type: 'checkbox', defaultValue: true },
    { name: 'demonstracao', label: 'Instituição fictícia', type: 'checkbox', defaultValue: true },
  ],
}

export const Mensalidades: CollectionConfig = {
  slug: 'mensalidades',
  admin: { useAsTitle: 'etapaEnsino', group: 'ComparaEdu' },
  access: {
    read: () => true,
    create: staff, update: staff, delete: staff,
  },
  hooks: {
    afterChange: [({ doc }) => { invalidateCatalog(); return doc }],
    afterDelete: [({ doc }) => { invalidateCatalog(); return doc }],
  },
  fields: [
    { name: 'escola', type: 'relationship', relationTo: 'escolas', required: true },
    { name: 'etapaEnsino', type: 'select', required: true, options: ['Educação Infantil', 'Ensino Fundamental', 'Ensino Médio'] },
    { name: 'turno', type: 'select', required: true, options: ['Matutino', 'Vespertino', 'Integral'] },
    { name: 'valor', type: 'number', required: true, min: 0 },
    { name: 'anoLetivo', type: 'number', required: true, defaultValue: 2026 },
    { name: 'ultimaAtualizacao', type: 'date', required: true },
  ],
}
