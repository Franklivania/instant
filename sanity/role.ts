import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'role',
  title: 'Role',
  type: 'document',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'e.g. Sole Builder, Contributor, Client Delivery',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'label' },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 2,
      description: 'Shown as a badge subtitle/tooltip on the portfolio, e.g. "Built end-to-end, no team."',
    }),
  ],
  preview: {
    select: { title: 'label' },
  },
})
