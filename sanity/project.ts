import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      description: "What the project is about — one to three sentences.",
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'contribution',
      title: 'My Contribution',
      type: 'text',
      rows: 3,
      description:
        'What you specifically did. For sole-built projects, describe ownership. For OSS contributions, describe the actual merged work — not the project as a whole.',
    }),

    defineField({
      name: 'role',
      title: 'Role',
      type: 'reference',
      to: [{ type: 'role' }],
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'category' }],
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'ecosystem',
      title: 'Ecosystem(s)',
      type: 'array',
      description: 'Array on purpose — some projects span more than one chain/ecosystem.',
      of: [{ type: 'reference', to: [{ type: 'ecosystem' }] }],
    }),

    defineField({
      name: 'group',
      title: 'Portfolio Group',
      type: 'string',
      options: {
        list: [
          { title: 'Owned Product', value: 'owned-product' },
          { title: 'Client Work', value: 'client-work' },
          { title: 'Open Source Contribution', value: 'open-source' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'techStack',
      title: 'Tech Stack',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),

    defineField({
      name: 'links',
      title: 'Links',
      type: 'object',
      fields: [
        { name: 'repo', type: 'url', title: 'Repository' },
        { name: 'live', type: 'url', title: 'Live URL' },
        { name: 'demo', type: 'url', title: 'Demo video/image URL' },
      ],
    }),

    // defineField({
    //   name: 'verificationSource',
    //   title: 'Verification Source',
    //   type: 'string',
    //   description: 'Internal note: how the contribution claim was verified. Not necessarily rendered on the public site.',
    //   options: {
    //     list: [
    //       { title: 'Verified — Drips Wave', value: 'drips' },
    //       { title: 'Verified — GitHub PR/commit history', value: 'github' },
    //       { title: 'Verified — OnlyDust (historical, program discontinued)', value: 'onlydust' },
    //       { title: 'Self-reported (not independently verified)', value: 'self-reported' },
    //     ],
    //   },
    // }),

    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Pin to the homepage/hero rail.',
      initialValue: false,
    }),

    defineField({
      name: 'orderRank',
      title: 'Order Rank',
      type: 'string',
      description: 'Managed automatically by the orderable-document-list plugin. Do not edit manually.',
      hidden: true,
    }),
  ],

  orderings: [
    {
      title: 'Display Order',
      name: 'orderRankAsc',
      by: [{ field: 'orderRank', direction: 'asc' }],
    },
    {
      title: 'Group, then Display Order',
      name: 'groupThenOrderRank',
      by: [
        { field: 'group', direction: 'asc' },
        { field: 'orderRank', direction: 'asc' },
      ],
    },
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'group',
      media: 'links.live',
    },
    prepare: ({ title, subtitle }) => ({
      title,
      subtitle: subtitle
        ? { 'owned-product': 'Owned Product', 'client-work': 'Client Work', 'open-source': 'Open Source' }[subtitle]
        : undefined,
    }),
  },
})
