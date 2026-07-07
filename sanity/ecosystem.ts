import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'ecosystem',
  title: 'Ecosystem',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'e.g. Stellar / Soroban, Starknet, Solana, Ethereum/EVM, n/a (non-chain project)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'name' },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'icon',
      title: 'Chain / ecosystem logo',
      type: 'image',
      description: 'Small badge icon shown next to the project title.',
    }),
    defineField({
      name: 'color',
      title: 'Accent color',
      type: 'string',
      description: 'Optional hex value for badge styling, e.g. "#7B61FF" for Stellar.',
    }),
  ],
  preview: {
    select: { title: 'name', media: 'icon' },
  },
})
